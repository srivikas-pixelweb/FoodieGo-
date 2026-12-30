import { PoolClient } from "pg";
import pool from "../../config/db";
import { createDeliveryOffersForOrder } from "../delivery/delivery.repository";

export interface ManagerRestaurant {
  id: string;
  name: string;
  address: string;
  status: "pending" | "approved" | "rejected" | "suspended";
  logo_url: string | null;
  cover_image_url: string | null;
  created_at: Date;
}

export interface ManagerFood {
  id: string;
  name: string;
  price: string;
  category_id: string | null;
  category_name: string | null;
  is_available: boolean;
}

export interface ManagerOrder {
  id: string;
  customer_name: string;
  total_amount: string;
  status: string;
  items: string;
}

export interface ManagerReview {
  id: string;
  customer_name: string;
  rating: number;
  comment: string | null;
  created_at: Date;
}

const restaurantSelect = `
  SELECT r.id, r.name, r.address, r.status, r.created_at,
         documents.logo_url, documents.cover_image_url
  FROM restaurants r
  LEFT JOIN LATERAL (
    SELECT
      MAX(document_url) FILTER (WHERE document_type = 'logo') AS logo_url,
      MAX(document_url) FILTER (WHERE document_type = 'cover') AS cover_image_url
    FROM restaurant_documents
    WHERE restaurant_id = r.id
  ) documents ON TRUE
`;

const findRestaurant = async (
  client: PoolClient,
  managerId: string,
  lock = false
) => {
  const result = await client.query<ManagerRestaurant>(
    `${restaurantSelect}
     WHERE r.owner_id = $1
     ORDER BY r.created_at
     LIMIT 1${lock ? " FOR UPDATE OF r" : ""}`,
    [managerId]
  );
  return result.rows[0] ?? null;
};

export const getManagerRestaurant = async (managerId: string) => {
  const result = await pool.query<ManagerRestaurant>(
    `${restaurantSelect}
     WHERE r.owner_id = $1
     ORDER BY r.created_at
     LIMIT 1`,
    [managerId]
  );
  return result.rows[0] ?? null;
};

export const submitManagerRestaurant = async (
  managerId: string,
  details: {
    name: string;
    address: string;
    logoUrl: string;
    coverImageUrl: string;
  }
) => {
  const client = await pool.connect();
  let transactionStarted = false;

  try {
    await client.query("BEGIN");
    transactionStarted = true;
    await client.query(
      "SELECT pg_advisory_xact_lock(hashtext($1)::bigint)",
      [managerId]
    );

    const existing = await findRestaurant(client, managerId, true);
    let restaurantId: string;

    if (existing) {
      if (existing.status === "approved" || existing.status === "suspended") {
        throw new Error("Restaurant details cannot be changed in this status");
      }

      const updated = await client.query<{ id: string }>(
        `UPDATE restaurants
         SET name = $1, address = $2, status = 'pending'
         WHERE id = $3
         RETURNING id`,
        [details.name, details.address, existing.id]
      );
      restaurantId = updated.rows[0].id;
      await client.query(
        `DELETE FROM restaurant_documents
         WHERE restaurant_id = $1 AND document_type IN ('logo', 'cover')`,
        [restaurantId]
      );
    } else {
      const inserted = await client.query<{ id: string }>(
        `INSERT INTO restaurants (owner_id, name, address, status)
         VALUES ($1, $2, $3, 'pending')
         RETURNING id`,
        [managerId, details.name, details.address]
      );
      restaurantId = inserted.rows[0].id;
    }

    await client.query(
      `INSERT INTO restaurant_documents
        (restaurant_id, document_type, document_url, status)
       VALUES
        ($1, 'logo', $2, 'pending'),
        ($1, 'cover', $3, 'pending')`,
      [restaurantId, details.logoUrl, details.coverImageUrl]
    );

    const restaurant = await findRestaurant(client, managerId);
    await client.query("COMMIT");
    transactionStarted = false;
    return restaurant;
  } catch (error) {
    if (transactionStarted) {
      await client.query("ROLLBACK");
    }
    throw error;
  } finally {
    client.release();
  }
};

export const getManagerDashboard = async (restaurantId: string) => {
  const [statsResult, ordersResult, ratingResult, reviewsResult] =
    await Promise.all([
      pool.query<{
        today_orders: string;
        total_orders: string;
        today_sales: string;
      }>(
        `SELECT
           COUNT(*) FILTER (WHERE created_at >= CURRENT_DATE) AS today_orders,
           COUNT(*) AS total_orders,
           COALESCE(
             SUM(total_amount) FILTER (
               WHERE created_at >= CURRENT_DATE
                 AND status NOT IN ('placed', 'rejected', 'cancelled')
             ),
             0
           ) AS today_sales
         FROM orders
         WHERE restaurant_id = $1`,
        [restaurantId]
      ),
      pool.query(
        `SELECT o.id, u.name AS customer_name, o.total_amount, o.status,
                COALESCE(
                  string_agg(
                    oi.quantity::text || 'x ' || oi.food_name,
                    ', ' ORDER BY oi.id
                  ),
                  ''
                ) AS items
         FROM orders o
         JOIN users u ON u.id = o.customer_id
         LEFT JOIN order_items oi ON oi.order_id = o.id
         WHERE o.restaurant_id = $1
         GROUP BY o.id, u.name
         ORDER BY o.created_at DESC
         LIMIT 5`,
        [restaurantId]
      ),
      pool.query<{ average_rating: string | null; review_count: string }>(
        `SELECT
           ROUND(AVG(rating)::numeric, 1) AS average_rating,
           COUNT(*) AS review_count
         FROM reviews
         WHERE restaurant_id = $1`,
        [restaurantId]
      ),
      pool.query<ManagerReview>(
        `SELECT review.id, customer.name AS customer_name,
                review.rating, review.comment, review.created_at
         FROM reviews review
         INNER JOIN users customer ON customer.id = review.customer_id
         WHERE review.restaurant_id = $1
         ORDER BY review.created_at DESC, review.id DESC
         LIMIT 5`,
        [restaurantId]
      ),
    ]);

  const stats = statsResult.rows[0];
  const rating = ratingResult.rows[0];
  return {
    stats: {
      todayOrders: Number(stats.today_orders),
      totalOrders: Number(stats.total_orders),
      todaySales: Number(stats.today_sales),
    },
    recentOrders: ordersResult.rows,
    rating: {
      average: rating.average_rating === null
        ? null
        : Number(rating.average_rating),
      count: Number(rating.review_count),
    },
    recentReviews: reviewsResult.rows,
  };
};

export const getManagerOrders = async (restaurantId: string) => {
  const result = await pool.query<ManagerOrder>(
    `SELECT o.id, u.name AS customer_name, o.total_amount, o.status,
            COALESCE(
              string_agg(
                oi.quantity::text || 'x ' || oi.food_name,
                ', ' ORDER BY oi.id
              ),
              ''
            ) AS items
     FROM orders o
     JOIN users u ON u.id = o.customer_id
     LEFT JOIN order_items oi ON oi.order_id = o.id
     WHERE o.restaurant_id = $1
     GROUP BY o.id, u.name
     ORDER BY o.created_at DESC`,
    [restaurantId]
  );
  return result.rows;
};

export const updateManagerOrderStatus = async (
  restaurantId: string,
  orderId: string,
  managerId: string,
  status: string
) => {
  const client = await pool.connect();
  let transactionStarted = false;
  try {
    await client.query("BEGIN");
    transactionStarted = true;
    const result = await client.query<Pick<ManagerOrder, "id" | "status">>(
      `UPDATE orders
       SET status = $1
       WHERE restaurant_id = $2
         AND id = $3
         AND (
           (orders.status = 'placed' AND $1 IN ('accepted', 'rejected'))
           OR (orders.status = 'accepted' AND $1 = 'preparing')
           OR (orders.status = 'preparing' AND $1 = 'ready')
         )
       RETURNING id, status`,
      [status, restaurantId, orderId]
    );

    const updatedOrder = result.rows[0];
    if (!updatedOrder) {
      await client.query("ROLLBACK");
      transactionStarted = false;
      return null;
    }

    await client.query(
      `INSERT INTO order_status_history (order_id, status, changed_by)
       VALUES ($1, $2, $3)`,
      [updatedOrder.id, updatedOrder.status, managerId]
    );

    if (updatedOrder.status === "accepted" || updatedOrder.status === "ready") {
      await createDeliveryOffersForOrder(
        client,
        updatedOrder.id,
        managerId
      );
    }

    await client.query("COMMIT");
    transactionStarted = false;
    return updatedOrder;
  } catch (error) {
    if (transactionStarted) await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const getManagerFoods = async (restaurantId: string) => {
  const result = await pool.query<ManagerFood>(
    `SELECT f.id, f.name, f.price, f.category_id, c.name AS category_name,
            f.is_available
     FROM food_items f
     LEFT JOIN categories c ON c.id = f.category_id
     WHERE f.restaurant_id = $1
     ORDER BY f.name`,
    [restaurantId]
  );
  return result.rows;
};

export const getRestaurantCategories = async () => {
  const result = await pool.query(
    `SELECT id, name, image_url
     FROM categories
     ORDER BY name`
  );
  return result.rows;
};

export const createRestaurantCategory = async (category: {
  name: string;
  imageUrl: string | null;
}) => {
  const result = await pool.query(
    `INSERT INTO categories (name, image_url)
     VALUES ($1, $2)
     ON CONFLICT (name) DO NOTHING
     RETURNING id, name, image_url`,
    [category.name, category.imageUrl]
  );
  return result.rows[0] ?? null;
};

export const createManagerFood = async (
  restaurantId: string,
  food: { name: string; price: number; categoryId: string | null }
) => {
  const result = await pool.query<ManagerFood>(
    `INSERT INTO food_items (restaurant_id, category_id, name, price)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, price, category_id,
               (SELECT c.name FROM categories c WHERE c.id = food_items.category_id) AS category_name,
               is_available`,
    [restaurantId, food.categoryId, food.name, food.price]
  );
  return result.rows[0];
};

export const updateManagerFood = async (
  restaurantId: string,
  foodId: string,
  food: {
    name: string;
    price: number;
    categoryId: string | null;
    isAvailable: boolean;
  }
) => {
  const result = await pool.query<ManagerFood>(
    `UPDATE food_items
     SET name = $1, price = $2, category_id = $3, is_available = $4
     WHERE restaurant_id = $5 AND id = $6
     RETURNING id, name, price, category_id,
               (SELECT c.name FROM categories c WHERE c.id = food_items.category_id) AS category_name,
               is_available`,
    [
      food.name,
      food.price,
      food.categoryId,
      food.isAvailable,
      restaurantId,
      foodId,
    ]
  );
  return result.rows[0] ?? null;
};

export const deleteManagerFood = async (
  restaurantId: string,
  foodId: string
) => {
  const client = await pool.connect();
  let transactionStarted = false;
  try {
    await client.query("BEGIN");
    transactionStarted = true;

    const food = await client.query(
      `SELECT id FROM food_items
       WHERE restaurant_id = $1 AND id = $2
       FOR UPDATE`,
      [restaurantId, foodId]
    );
    if (food.rowCount === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;
      return false;
    }

    // Past orders keep their own copy of the dish name and price.
    await client.query(
      `UPDATE order_items SET food_item_id = NULL WHERE food_item_id = $1`,
      [foodId]
    );

    const removed = await client.query<{ cart_id: string }>(
      `DELETE FROM cart_items WHERE food_item_id = $1 RETURNING cart_id`,
      [foodId]
    );
    // An empty cart would still block adding food from another restaurant.
    await client.query(
      `DELETE FROM carts c
       WHERE c.id = ANY($1::uuid[])
         AND NOT EXISTS (SELECT 1 FROM cart_items ci WHERE ci.cart_id = c.id)`,
      [removed.rows.map((row) => row.cart_id)]
    );

    await client.query(`DELETE FROM food_items WHERE id = $1`, [foodId]);

    await client.query("COMMIT");
    transactionStarted = false;
    return true;
  } catch (error) {
    if (transactionStarted) await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
