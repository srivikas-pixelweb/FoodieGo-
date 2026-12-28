import { z } from "zod";

export const orderIdSchema = z.string().uuid();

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