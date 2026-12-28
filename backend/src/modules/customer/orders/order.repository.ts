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

// GET CUSTOMER ORDERS
export const findCustomerOrders = async (customerId: string) => {
  const result = await pool.query(
    `SELECT o.*, r.name AS restaurant_name
     FROM orders o
     INNER JOIN restaurants r ON r.id = o.restaurant_id
     WHERE o.customer_id = $1
     ORDER BY o.created_at DESC`,
    [customerId]
  );

  return result.rows;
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