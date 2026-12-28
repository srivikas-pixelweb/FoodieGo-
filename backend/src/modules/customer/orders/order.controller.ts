import { Request, Response } from "express";

import {
  createOrderService,
  getMyOrdersService,
  getCustomerOrderTrackingService,
  getOrderDetailsService,
  cancelOrderService,
} from "./order.service";

import { createOrderSchema, orderIdSchema } from "./order.validation";

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "An unexpected error occurred";

// CREATE ORDER
export const createOrder = async (
  req: Request,
  res: Response
) => {
  try {
    const validation = createOrderSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten(),
      });
    }

    if (!req.userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const customerId = req.userId;

    const result = await createOrderService(
      customerId,
      validation.data
    );

    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      data: result,
    });

  } catch (error: unknown) {
    return res.status(400).json({
      success: false,
      message: getErrorMessage(error),
    });
  }
};

// GET MY ORDERS
export const getMyOrders = async (
  req: Request,
  res: Response
) => {
  try {
    if (!req.userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const result = await getMyOrdersService(req.userId);

    return res.status(200).json({
      success: true,
      data: result,
    });

  } catch (error: unknown) {
    return res.status(500).json({
      success: false,
      message: getErrorMessage(error),
    });
  }
};

// GET ORDER DETAILS
export const getOrderDetails = async (
  req: Request,
  res: Response
) => {
  try {
    if (!req.userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const orderId = req.params.id;
    if (typeof orderId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid order id",
      });
    }

    const result = await getOrderDetailsService(
      orderId,
      req.userId
    );

    return res.status(200).json({
      success: true,
      data: result,
    });

  } catch (error: unknown) {
    return res.status(404).json({
      success: false,
      message: getErrorMessage(error),
    });
  }
};

export const getOrderTracking = async (
  req: Request,
  res: Response
) => {
  if (!req.userId) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  const validation = orderIdSchema.safeParse(req.params.id);
  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid order id",
    });
  }

  try {
    const result = await getCustomerOrderTrackingService(
      validation.data,
      req.userId
    );

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error: unknown) {
    return res.status(500).json({
      success: false,
      message: getErrorMessage(error),
    });
  }
};

// CANCEL ORDER
export const cancelOrder = async (
  req: Request,
  res: Response
) => {
  try {
    if (!req.userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const orderId = req.params.id;
    if (typeof orderId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid order id",
      });
    }

    const result = await cancelOrderService(
      orderId,
      req.userId
    );

    return res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      data: result,
    });

  } catch (error: unknown) {
    return res.status(400).json({
      success: false,
      message: getErrorMessage(error),
    });
  }
};