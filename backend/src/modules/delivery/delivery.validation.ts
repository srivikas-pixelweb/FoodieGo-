import { NextFunction, Request, Response } from "express";
import { z } from "zod";

const profileSchema = z.object({
  name: z.string().trim().min(3, "Name must contain at least 3 characters"),
  email: z.string().trim().email("Invalid email address"),
  phone: z.string().trim().min(10, "Enter a valid phone number"),
  vehicleType: z
    .string()
    .trim()
    .max(50)
    .nullable()
    .optional(),
  vehicleNumber: z
    .string()
    .trim()
    .max(50)
    .nullable()
    .optional(),
});

const availabilitySchema = z.object({
  availability: z.enum(["online", "offline"]),
});

const deliveryStatusSchema = z.object({
  status: z.enum(["picked_up", "delivered"]),
});

const uuidSchema = z.string().uuid();

export const validateDeliveryProfile = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const result = profileSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: result.error.flatten().fieldErrors,
    });
  }

  req.body = result.data;
  return next();
};

export const validateAvailability = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const result = availabilitySchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Availability must be online or offline",
      errors: result.error.flatten().fieldErrors,
    });
  }

  req.body = result.data;
  return next();
};

export const validateDeliveryStatus = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const result = deliveryStatusSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Delivery status must be picked_up or delivered",
      errors: result.error.flatten().fieldErrors,
    });
  }

  req.body = result.data;
  return next();
};

export const validateOrderId = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const result = uuidSchema.safeParse(req.params.orderId);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid order id",
    });
  }

  return next();
};

export const validateAssignmentId = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const result = uuidSchema.safeParse(req.params.assignmentId);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid assignment id",
    });
  }

  return next();
};
