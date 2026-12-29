import { PoolClient } from "pg";
import pool from "../../../config/db";
import { CreateOrderInput } from "./order.types";

// CHECK ADDRESS OWNERSHIP
export const checkCustomerAddress = async (
  client: PoolClient,
  addressId: string,
  customerId: string
) => {
  const result = await client.query(
    `SELECT id
     FROM addresses
     WHERE id = $1 AND user_id = $2`,
    [addressId, customerId]
  );

  return result.rows[0];
};

// CHECK RESTAURANT
export const getRestaurant = async (
  client: PoolClient,
  restaurantId: string
) => {
  const result = await client.query(
    `SELECT id, name, status
     FROM restaurants
     WHERE id = $1`,
    [restaurantId]
  );

  return result.rows[0];
};

// GET AVAILABLE FOOD ITEMS
export const getFoodItems = async (
  client: PoolClient,
  restaurantId: string,
  foodIds: string[]
) => {
  const result = await client.query(
    `SELECT id, name, price, is_available
     FROM food_items
     WHERE restaurant_id = $1
     AND id = ANY($2::uuid[])
     AND is_available = true`,
    [restaurantId, foodIds]
  );

  return result.rows;
};

// CREATE ORDER
export const insertOrder = async (
  client: PoolClient,
  customerId: string,
  data: CreateOrderInput,
  totalAmount: number
) => {
  const result = await client.query(
    `INSERT INTO orders
     (customer_id, restaurant_id, address_id, total_amount)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [
      customerId,
      data.restaurant_id,
      data.address_id,
      totalAmount,
    ]
  );

  return result.rows[0];
};

// INSERT ORDER ITEMS
export const insertOrderItems = async (
  client: PoolClient,
  orderId: string,
  items: {
    food_item_id: string;
    food_name: string;
    quantity: number;
    price: number;
  }[]
) => {
  for (const item of items) {
    await client.query(
      `INSERT INTO order_items
       (order_id, food_item_id, food_name, quantity, price)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        orderId,
        item.food_item_id,
        item.food_name,
        item.quantity,
        item.price,
      ]
    );
  }
};

export const removeOrderedCartItems = async (
  client: PoolClient,
  customerId: string,
  restaurantId: string,
  foodIds: string[]
) => {
  await client.query(
    `DELETE FROM cart_items ci
     USING carts c
     WHERE ci.cart_id = c.id
       AND c.customer_id = $1
       AND c.restaurant_id = $2
       AND ci.food_item_id = ANY($3::uuid[])`,
    [customerId, restaurantId, foodIds]
  );

  await client.query(
    `DELETE FROM carts c
     WHERE c.customer_id = $1
       AND c.restaurant_id = $2
       AND NOT EXISTS (
         SELECT 1
         FROM cart_items ci
         WHERE ci.cart_id = c.id
       )`,
    [customerId, restaurantId]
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
};

export interface CustomerOrderRow {
  id: string;
  customer_id: string;
  restaurant_id: string;
  address_id: string;
  total_amount: string;
  status: string;
  created_at: Date;
  restaurant_name: string;
  delivery_status: "assigned" | "accepted" | "picked_up" | "delivered" | null;
}

// GET CUSTOMER ORDERS
export const findCustomerOrders = async (
  customerId: string
): Promise<CustomerOrderRow[]> => {
  const result = await pool.query<CustomerOrderRow>(
    `SELECT
       o.*,
       r.name AS restaurant_name,
       delivery.status AS delivery_status
     FROM orders o
     INNER JOIN restaurants r ON r.id = o.restaurant_id
     LEFT JOIN LATERAL (
       SELECT da.status
       FROM delivery_assignments da
       WHERE da.order_id = o.id
         AND da.status IN ('assigned', 'accepted', 'picked_up', 'delivered')
       ORDER BY da.assigned_at DESC, da.id DESC
       LIMIT 1
     ) delivery ON TRUE
     WHERE o.customer_id = $1
     ORDER BY o.created_at DESC`,
    [customerId]
  );

  return result.rows;
};

export interface CustomerOrderTrackingRow {
  id: string;
  created_at: Date;
  total_amount: string;
  status: string;
  restaurant_name: string;
  delivery_status: "assigned" | "accepted" | "picked_up" | "delivered" | null;
  delivery_partner_name: string | null;
  delivery_partner_phone: string | null;
  items: {
    name: string;
    quantity: number;
    price: number | string;
  }[];
}

export const findCustomerOrderTracking = async (
  orderId: string,
  customerId: string
): Promise<CustomerOrderTrackingRow | null> => {
  const result = await pool.query<CustomerOrderTrackingRow>(
    `SELECT
       o.id,
       o.created_at,
       o.total_amount,
       o.status,
       r.name AS restaurant_name,
       delivery.status AS delivery_status,
       delivery.partner_name AS delivery_partner_name,
       delivery.partner_phone AS delivery_partner_phone,
       COALESCE(order_items.items, '[]'::json) AS items
     FROM orders o
     INNER JOIN restaurants r ON r.id = o.restaurant_id
     LEFT JOIN LATERAL (
       SELECT
         da.status,
         partner.name AS partner_name,
         partner.phone AS partner_phone
       FROM delivery_assignments da
       LEFT JOIN users partner ON partner.id = da.delivery_partner_id
       WHERE da.order_id = o.id
         AND da.status IN ('assigned', 'accepted', 'picked_up', 'delivered')
       ORDER BY da.assigned_at DESC, da.id DESC
       LIMIT 1
     ) delivery ON TRUE
     LEFT JOIN LATERAL (
       SELECT json_agg(
         json_build_object(
           'name', oi.food_name,
           'quantity', oi.quantity,
           'price', oi.price
         )
         ORDER BY oi.id
       ) AS items
       FROM order_items oi
       WHERE oi.order_id = o.id
     ) order_items ON TRUE
     WHERE o.id = $1
       AND o.customer_id = $2`,
    [orderId, customerId]
  );

  return result.rows[0] ?? null;
};

// GET SINGLE ORDER
export const findOrderById = async (
  orderId: string,
  customerId: string
) => {
  const result = await pool.query(
    `SELECT
       o.*,
       oi.id AS order_item_id,
       oi.food_item_id,
       oi.food_name,
       oi.quantity,
       oi.price
     FROM orders o
     LEFT JOIN order_items oi ON oi.order_id = o.id
     WHERE o.id = $1
     AND o.customer_id = $2`,
    [orderId, customerId]
  );

  return result.rows;
};

// CANCEL ORDER
export const cancelCustomerOrder = async (
  orderId: string,
  customerId: string
) => {
  const result = await pool.query(
    `UPDATE orders
     SET status = 'cancelled'
     WHERE id = $1
     AND customer_id = $2
     AND status = 'placed'
     RETURNING *`,
    [orderId, customerId]
  );

  return result.rows[0];
};