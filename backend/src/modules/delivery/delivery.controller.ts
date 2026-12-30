import { Request, Response } from "express";
import deliveryService, { DeliveryServiceError } from "./delivery.service";

const isUniqueViolation = (error: unknown) =>
  typeof error === "object" &&
  error !== null &&
  "code" in error &&
  error.code === "23505";

const getDashboard = async (req: Request, res: Response): Promise<void> => {
  if (!req.userId) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return;
  }

  try {
    const dashboard = await deliveryService.getDashboard(req.userId);

    if (!dashboard) {
      res.status(404).json({
        success: false,
        message: "Delivery partner profile not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: dashboard,
    });
  } catch (error) {
    console.error("GET DELIVERY DASHBOARD ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Could not load delivery dashboard",
    });
  }
};

const getAvailableOrders = async (
  req: Request,
  res: Response
): Promise<void> => {
  if (!req.userId) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return;
  }

  try {
    const data = await deliveryService.getAvailableOrders(req.userId);

    if (!data) {
      res.status(404).json({
        success: false,
        message: "Delivery partner profile not found",
      });
      return;
    }

    res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("GET AVAILABLE DELIVERY ORDERS ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Could not load available orders",
    });
  }
};

const acceptOrder = async (req: Request, res: Response): Promise<void> => {
  if (!req.userId) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return;
  }

  const { assignmentId } = req.params;
  if (typeof assignmentId !== "string") {
    res.status(400).json({
      success: false,
      message: "Invalid assignment id",
    });
    return;
  }

  try {
    const result = await deliveryService.acceptOrder(
      req.userId,
      assignmentId
    );

    if (!result) {
      res.status(404).json({
        success: false,
        message: "Delivery partner profile not found",
      });
      return;
    }

    res.status(201).json({
      success: true,
      message: "Order accepted successfully",
      data: result,
    });
  } catch (error) {
    if (error instanceof DeliveryServiceError) {
      res.status(409).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("ACCEPT DELIVERY ORDER ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Could not accept this order",
    });
  }
};

const rejectOrder = async (req: Request, res: Response): Promise<void> => {
  if (!req.userId) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return;
  }

  const { orderId } = req.params;
  if (typeof orderId !== "string") {
    res.status(400).json({
      success: false,
      message: "Invalid order id",
    });
    return;
  }

  try {
    const result = await deliveryService.rejectOrder(req.userId, orderId);

    if (!result) {
      res.status(404).json({
        success: false,
        message: "Delivery partner profile not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Order request rejected",
    });
  } catch (error) {
    if (error instanceof DeliveryServiceError) {
      res.status(409).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("REJECT DELIVERY ORDER ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Could not reject this order",
    });
  }
};

const updateDeliveryStatus = async (
  req: Request,
  res: Response
): Promise<void> => {
  if (!req.userId) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return;
  }

  const { orderId } = req.params;
  if (typeof orderId !== "string") {
    res.status(400).json({
      success: false,
      message: "Invalid order id",
    });
    return;
  }

  try {
    const result = await deliveryService.updateDeliveryStatus(
      req.userId,
      orderId,
      req.body.status
    );

    if (!result) {
      res.status(404).json({
        success: false,
        message: "Delivery partner profile not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Delivery status updated successfully",
      data: { assignmentStatus: result.status },
    });
  } catch (error) {
    if (error instanceof DeliveryServiceError) {
      res.status(409).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("UPDATE DELIVERY STATUS ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Could not update delivery status",
    });
  }
};

const getProfile = async (req: Request, res: Response): Promise<void> => {
  if (!req.userId) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return;
  }

  try {
    const profile = await deliveryService.getProfile(req.userId);

    if (!profile) {
      res.status(404).json({
        success: false,
        message: "Delivery partner profile not found",
      });
      return;
    }

    res.status(200).json({ success: true, data: profile });
  } catch (error) {
    console.error("GET DELIVERY PROFILE ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Could not load delivery partner profile",
    });
  }
};

const updateProfile = async (req: Request, res: Response): Promise<void> => {
  if (!req.userId) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return;
  }

  try {
    const profile = await deliveryService.updateProfile(req.userId, req.body);

    if (!profile) {
      res.status(404).json({
        success: false,
        message: "Delivery partner profile not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Delivery partner profile updated successfully",
      data: profile,
    });
  } catch (error) {
    if (isUniqueViolation(error)) {
      res.status(409).json({
        success: false,
        message: "Email or vehicle number is already in use",
      });
      return;
    }

    console.error("UPDATE DELIVERY PROFILE ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Could not update delivery partner profile",
    });
  }
};

const updateAvailability = async (
  req: Request,
  res: Response
): Promise<void> => {
  if (!req.userId) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return;
  }

  try {
    const availability = await deliveryService.updateAvailability(
      req.userId,
      req.body.availability
    );

    if (!availability) {
      res.status(404).json({
        success: false,
        message: "Delivery partner profile not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: { availabilityStatus: availability },
    });
  } catch (error) {
    console.error("UPDATE DELIVERY AVAILABILITY ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Could not update delivery availability",
    });
  }
};

export default {
  getDashboard,
  getAvailableOrders,
  acceptOrder,
  rejectOrder,
  updateDeliveryStatus,
  getProfile,
  updateProfile,
  updateAvailability,
};
