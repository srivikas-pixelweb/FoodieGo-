import { NextFunction, Request, Response } from "express";
import { z } from "zod";

const addressSchema = z.object({
  addressLine: z.string().trim().min(1, "Address is required"),
  city: z.string().trim().min(1, "City is required").max(100),
  pincode: z.string().trim().min(1, "Pincode is required").max(10),
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
});

export const validateAddress = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const result = addressSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: result.error.flatten().fieldErrors,
    });
  }

  req.body = {
    ...result.data,
    latitude: result.data.latitude ?? null,
    longitude: result.data.longitude ?? null,
  };
  next();
};

