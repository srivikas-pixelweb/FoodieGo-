import { NextFunction, Request, Response } from "express";
import { z } from "zod";

const addCartItemSchema = z.object({
  foodId: z.string().uuid(),
  quantity: z.number().int().positive(),
  replaceCart: z.boolean().optional(),
});

const cartItemQuantitySchema = z.object({
  quantity: z.number().int().nonnegative(),
});

export const validateAddCartItem = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const result = addCartItemSchema.safeParse(req.body);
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

export const validateCartItemQuantity = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const result = cartItemQuantitySchema.safeParse(req.body);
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

export const validateCartFoodId = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const result = z.string().uuid().safeParse(req.params.foodId);
  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid food item ID",
    });
  }

  return next();
};
