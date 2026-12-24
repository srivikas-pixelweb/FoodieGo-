import { Request, Response, NextFunction } from "express";
import { z } from "zod";

const managerRestaurantSchema = z.object({
  name: z.string().trim().min(2, "Restaurant name is required").max(150),
  address: z.string().trim().min(5, "Enter the full restaurant address"),
  logoUrl: z.string().trim().url("Enter a valid logo image URL"),
  coverImageUrl: z.string().trim().url("Enter a valid cover image URL"),
});

const foodSchema = z.object({
  name: z.string().trim().min(2, "Dish name is required").max(150),
  price: z.coerce.number().finite().min(0).max(99999999.99),
  categoryId: z.string().uuid().nullable(),
});

const foodUpdateSchema = foodSchema.extend({
  isAvailable: z.boolean(),
});

const orderStatusSchema = z.object({
  status: z.enum([
    "accepted",
    "rejected",
    "preparing",
    "ready",
    "out_for_delivery",
    "delivered",
  ]),
});

const categorySchema = z.object({
  name: z.string().trim().min(1, "Category name is required").max(100),
  imageUrl: z.string().trim().url().nullable(),
});

const validate =
  (schema: typeof foodSchema | typeof foodUpdateSchema) =>
  (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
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

export const validateManagerRestaurant = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const result = managerRestaurantSchema.safeParse(req.body);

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

export const validateManagerFood = validate(foodSchema);
export const validateManagerFoodUpdate = validate(foodUpdateSchema);
export const validateManagerOrderStatus = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const result = orderStatusSchema.safeParse(req.body);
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

export const validateManagerOrderId = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const result = z.string().uuid().safeParse(req.params.orderId);
  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid order ID",
    });
  }
  return next();
};

export const validateManagerCategory = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const result = categorySchema.safeParse(req.body);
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
