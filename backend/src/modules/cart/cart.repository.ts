import { PoolClient } from "pg";
import pool from "../../config/db";

export interface CartItem {
  foodId: string;
  name: string;
  price: number;
  quantity: number;
  restaurantId: string;
  restaurantName: string;
  imageUrl: string | null;
}

interface CartItemRow extends Omit<CartItem, "price"> {
  price: string | number;
}

export type AddCartItemResult =
  | { kind: "added" }
  | { kind: "unavailable" }
  | { kind: "restaurant-conflict" };

const cartItemQuery = `
  SELECT ci.food_item_id AS "foodId",
         f.name,
         f.price,
         ci.quantity,
         r.id AS "restaurantId",
         r.name AS "restaurantName",
         categories.image_url AS "imageUrl"
  FROM carts c
  JOIN cart_items ci ON ci.cart_id = c.id
  JOIN food_items f
    ON f.id = ci.food_item_id AND f.restaurant_id = c.restaurant_id
  JOIN restaurants r ON r.id = c.restaurant_id
  LEFT JOIN categories ON categories.id = f.category_id
  WHERE c.customer_id = $1
  ORDER BY r.name, f.name
`;

export const getCart = async (customerId: string): Promise<CartItem[]> => {
  const result = await pool.query<CartItemRow>(cartItemQuery, [customerId]);
  return result.rows.map((item) => ({ ...item, price: Number(item.price) }));
};

export const addCartItem = async (
  customerId: string,
  foodId: string,
  quantity: number,
  replaceCart = false
): Promise<AddCartItemResult> => {
  const client = await pool.connect();
  let transactionStarted = false;

  try {
    await client.query("BEGIN");
    transactionStarted = true;

    await client.query(
      `SELECT id FROM users WHERE id = $1 FOR UPDATE`,
      [customerId]
    );

    const foodResult = await client.query<{ restaurant_id: string }>(
      `SELECT f.restaurant_id
       FROM food_items f
       JOIN restaurants r ON r.id = f.restaurant_id
       WHERE f.id = $1
         AND f.is_available = TRUE
         AND r.status = 'approved'
       FOR SHARE OF f, r`,
      [foodId]
    );
    const food = foodResult.rows[0];
    if (!food) {
      await client.query("ROLLBACK");
      transactionStarted = false;
      return { kind: "unavailable" };
    }

    const existingCarts = await client.query<{
      id: string;
      restaurant_id: string;
    }>(
      `SELECT id, restaurant_id
       FROM carts
       WHERE customer_id = $1
       FOR UPDATE`,
      [customerId]
    );

    const hasRestaurantConflict =
      existingCarts.rows.length > 1 ||
      existingCarts.rows.some(
        (cart) => cart.restaurant_id !== food.restaurant_id
      );

    if (hasRestaurantConflict && !replaceCart) {
      await client.query("ROLLBACK");
      transactionStarted = false;
      return { kind: "restaurant-conflict" };
    }

    if (replaceCart) {
      await client.query(
        `DELETE FROM carts
         WHERE customer_id = $1
           AND restaurant_id <> $2`,
        [customerId, food.restaurant_id]
      );
    }

    const matchingCart = existingCarts.rows.find(
      (cart) => cart.restaurant_id === food.restaurant_id
    );
    const cartId =
      matchingCart?.id ??
      (
        await client.query<{ id: string }>(
          `INSERT INTO carts (customer_id, restaurant_id, is_active)
           VALUES ($1, $2, TRUE)
           RETURNING id`,
          [customerId, food.restaurant_id]
        )
      ).rows[0]?.id;

    if (!cartId) {
      throw new Error("Could not create or load the customer cart.");
    }

    await client.query(
      `UPDATE carts
       SET is_active = TRUE
       WHERE id = $1`,
      [cartId]
    );

    await client.query(
      `INSERT INTO cart_items (cart_id, food_item_id, quantity)
       VALUES ($1, $2, $3)
       ON CONFLICT (cart_id, food_item_id)
       DO UPDATE SET quantity = cart_items.quantity + EXCLUDED.quantity`,
      [cartId, foodId, quantity]
    );

    await client.query("COMMIT");
    transactionStarted = false;
    return { kind: "added" };
  } catch (error) {
    if (transactionStarted) await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const updateCartItem = async (
  customerId: string,
  foodId: string,
  quantity: number
) => {
  const client = await pool.connect();
  let transactionStarted = false;

  try {
    await client.query("BEGIN");
    transactionStarted = true;

    await client.query(`SELECT id FROM users WHERE id = $1 FOR UPDATE`, [
      customerId,
    ]);

    const result =
      quantity === 0
        ? await client.query<{ cart_id: string }>(
            `DELETE FROM cart_items ci
             USING carts c
             WHERE ci.cart_id = c.id
               AND c.customer_id = $1
               AND ci.food_item_id = $2
             RETURNING ci.cart_id`,
            [customerId, foodId]
          )
        : await client.query<{ cart_id: string }>(
            `UPDATE cart_items ci
             SET quantity = $3
             FROM carts c
             WHERE ci.cart_id = c.id
               AND c.customer_id = $1
               AND ci.food_item_id = $2
             RETURNING ci.cart_id`,
            [customerId, foodId, quantity]
          );

    if (result.rowCount === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;
      return false;
    }

    if (quantity === 0) {
      await client.query(
        `DELETE FROM carts c
         WHERE c.customer_id = $1
           AND c.id = $2
           AND NOT EXISTS (
             SELECT 1 FROM cart_items ci WHERE ci.cart_id = c.id
           )`,
        [customerId, result.rows[0].cart_id]
      );
      await client.query(
        `WITH remaining AS (
           SELECT id
           FROM carts
           WHERE customer_id = $1
         )
         UPDATE carts
         SET is_active = TRUE
         WHERE customer_id = $1
           AND id = (SELECT id FROM remaining LIMIT 1)
           AND (SELECT COUNT(*) FROM remaining) = 1`,
        [customerId]
      );
    }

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
