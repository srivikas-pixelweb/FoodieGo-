import { Request, Response } from "express";
import {
  addCartItem as addCartItemRecord,
  getCart as getCartRecord,
  updateCartItem as updateCartItemRecord,
} from "./cart.repository";

export const getCart = async (req: Request, res: Response) => {
  if (!req.userId) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  try {
    const items = await getCartRecord(req.userId);
    return res.status(200).json({ success: true, data: items });
  } catch (error) {
    console.error("GET CART ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Could not load cart",
    });
  }
};

export const addCartItem = async (req: Request, res: Response) => {
  if (!req.userId) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  try {
    const added = await addCartItemRecord(
      req.userId,
      req.body.foodId,
      req.body.quantity,
      req.body.replaceCart === true
    );
    if (added.kind === "unavailable") {
      return res.status(404).json({
        success: false,
        message: "Food item is unavailable",
      });
    }
    if (added.kind === "restaurant-conflict") {
      return res.status(409).json({
        success: false,
        code: "CART_RESTAURANT_CONFLICT",
        message: "Your cart contains items from another restaurant.",
      });
    }

    const items = await getCartRecord(req.userId);
    return res.status(200).json({
      success: true,
      message: "Cart updated successfully",
      data: items,
    });
  } catch (error) {
    console.error("ADD CART ITEM ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Could not add item to cart",
    });
  }
};

export const updateCartItem = async (req: Request, res: Response) => {
  if (!req.userId) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  const foodId = req.params.foodId;
  if (typeof foodId !== "string") {
    return res.status(400).json({
      success: false,
      message: "Invalid food item ID",
    });
  }

  try {
    const updated = await updateCartItemRecord(
      req.userId,
      foodId,
      req.body.quantity
    );
    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found",
      });
    }

    const items = await getCartRecord(req.userId);
    return res.status(200).json({
      success: true,
      message: "Cart updated successfully",
      data: items,
    });
  } catch (error) {
    console.error("UPDATE CART ITEM ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Could not update cart item",
    });
  }
};

export const removeCartItem = async (req: Request, res: Response) => {
  if (!req.userId) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  const foodId = req.params.foodId;
  if (typeof foodId !== "string") {
    return res.status(400).json({
      success: false,
      message: "Invalid food item ID",
    });
  }

  try {
    const removed = await updateCartItemRecord(
      req.userId,
      foodId,
      0
    );
    if (!removed) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found",
      });
    }

    const items = await getCartRecord(req.userId);
    return res.status(200).json({
      success: true,
      message: "Cart item removed successfully",
      data: items,
    });
  } catch (error) {
    console.error("REMOVE CART ITEM ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Could not remove cart item",
    });
  }
};
