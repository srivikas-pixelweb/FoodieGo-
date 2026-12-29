import { z } from "zod";

export const orderIdSchema = z.string().uuid();

export const createOrderReviewSchema = z.object({
  restaurantRating: z.number().int().min(1).max(5),
  restaurantComment: z.string().trim().max(1000).optional(),
  deliveryRating: z.number().int().min(1).max(5),
  deliveryComment: z.string().trim().max(1000).optional(),
});

export const createOrderSchema = z.object({
  restaurant_id: z.string().uuid(),
  address_id: z.string().uuid(),

  items: z.array(
    z.object({
      food_item_id: z.string().uuid(),
      quantity: z.number().int().positive(),
    })
  ).min(1),
}).refine(
  (data) =>
    new Set(data.items.map((item) => item.food_item_id)).size ===
    data.items.length,
  {
    message: "Duplicate food items are not allowed",
    path: ["items"],
  }
);