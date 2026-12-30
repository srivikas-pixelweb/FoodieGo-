import pool from "../../../config/db";
import {
  checkCustomerAddress,
  getRestaurant,
  getFoodItems,
  insertOrder,
  insertOrderItems,
  removeOrderedCartItems,
  findCustomerOrders,
  findCustomerOrderTracking,
  findOrderById,
  cancelCustomerOrder,
  insertCustomerOrderReview,
} from "./order.repository";

import { CreateOrderInput, CreateOrderReviewInput } from "./order.types";

const getCustomerOverallStatus = (
  restaurantStatus: string,
  deliveryStatus: string | null
) => {
  if (restaurantStatus === "rejected" || restaurantStatus === "cancelled") {
    return restaurantStatus;
  }
  if (deliveryStatus === "delivered") {
    return "delivered";
  }
  if (deliveryStatus === "picked_up") {
    return "out_for_delivery";
  }
  return restaurantStatus;
};

// CREATE ORDER
export const createOrderService = async (
  customerId: string,
  data: CreateOrderInput
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    await client.query(`SELECT id FROM users WHERE id = $1 FOR UPDATE`, [
      customerId,
    ]);

    // 1. Check customer address
    const address = await checkCustomerAddress(
      client,
      data.address_id,
      customerId
    );

    if (!address) {
      throw new Error("Invalid delivery address");
    }

    // 2. Check restaurant
    const restaurant = await getRestaurant(
      client,
      data.restaurant_id
    );

    if (!restaurant) {
      throw new Error("Restaurant not found");
    }
    if (restaurant.status !== "approved") {
      throw new Error("Restaurant is not accepting orders");
    }

    // 3. Get food items from database
    const foodIds = data.items.map(
      (item) => item.food_item_id
    );

    const foods = await getFoodItems(
      client,
      data.restaurant_id,
      foodIds
    );

    if (foods.length !== data.items.length) {
      throw new Error(
        "Some food items are unavailable or invalid"
      );
    }

    // 4. Calculate total amount
    let totalAmount = 0;

    const orderItems = data.items.map((item) => {
      const food = foods.find(
        (f) => f.id === item.food_item_id
      );

      if (!food) {
        throw new Error("Food item not found");
      }

      const price = Number(food.price);

      totalAmount += price * item.quantity;

      return {
        food_item_id: food.id,
        food_name: food.name,
        quantity: item.quantity,
        price,
      };
    });

    // 5. Insert order
    const order = await insertOrder(
      client,
      customerId,
      data,
      address,
      totalAmount
    );

    // 6. Insert order items
    await insertOrderItems(
      client,
      order.id,
      orderItems
    );

    await removeOrderedCartItems(
      client,
      customerId,
      data.restaurant_id,
      foodIds
    );

    await client.query("COMMIT");

    return {
      order,
      items: orderItems,
    };

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;

  } finally {
    client.release();
  }
};

// GET MY ORDERS
export const getMyOrdersService = async (
  customerId: string
) => {
  const orders = await findCustomerOrders(customerId);

  return orders.map(({ delivery_status, ...order }) => ({
    ...order,
    status: getCustomerOverallStatus(order.status, delivery_status),
  }));
};

export const getCustomerOrderTrackingService = async (
  orderId: string,
  customerId: string
) => {
  const order = await findCustomerOrderTracking(orderId, customerId);

  if (!order) {
    return null;
  }

  return {
    orderId: order.id,
    createdAt: order.created_at,
    totalAmount: order.total_amount,
    restaurantName: order.restaurant_name,
    restaurantStatus: order.status,
    overallStatus: getCustomerOverallStatus(
      order.status,
      order.delivery_status
    ),
    deliveryStatus: order.delivery_status,
    deliveryPartner:
      order.delivery_partner_name === null
        ? null
        : {
            name: order.delivery_partner_name,
            phone: order.delivery_partner_phone,
          },
    review:
      order.review_id === null
        ? null
        : {
            restaurantRating: order.review_rating,
            restaurantComment: order.review_comment,
            deliveryRating: order.delivery_rating,
            deliveryComment: order.delivery_comment,
            createdAt: order.review_created_at,
          },
    items: order.items,
  };
};

export const createCustomerOrderReviewService = async (
  orderId: string,
  customerId: string,
  review: CreateOrderReviewInput
) => insertCustomerOrderReview(orderId, customerId, review);

// GET ORDER DETAILS
export const getOrderDetailsService = async (
  orderId: string,
  customerId: string
) => {
  const order = await findOrderById(orderId, customerId);

  if (order.length === 0) {
    throw new Error("Order not found");
  }

  return order;
};

// CANCEL ORDER
export const cancelOrderService = async (
  orderId: string,
  customerId: string
) => {
  const order = await cancelCustomerOrder(
    orderId,
    customerId
  );

  if (!order) {
    throw new Error(
      "Order cannot be cancelled or order not found"
    );
  }

  return order;
};