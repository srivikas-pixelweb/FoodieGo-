import { Request, Response } from "express";
import {
  createManagerFood,
  deleteManagerFood,
  getManagerDashboard,
  getManagerOrders,
  getManagerFoods,
  getManagerRestaurant,
  createRestaurantCategory,
  getRestaurantCategories,
  submitManagerRestaurant,
  updateManagerOrderStatus,
  updateManagerFood,
} from "./manager.repository";

const managerId = (req: Request, res: Response) => {
  if (!req.userId) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return null;
  }
  return req.userId;
};

export const getRestaurant = async (req: Request, res: Response) => {
  const id = managerId(req, res);
  if (!id) return;

  try {
    const restaurant = await getManagerRestaurant(id);
    return res.status(200).json({ success: true, data: restaurant });
  } catch (error) {
    console.error("GET MANAGER RESTAURANT ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Could not load restaurant registration",
    });
  }
};

export const submitRestaurant = async (req: Request, res: Response) => {
  const id = managerId(req, res);
  if (!id) return;

  try {
    const restaurant = await submitManagerRestaurant(id, req.body);
    return res.status(201).json({
      success: true,
      message: "Restaurant submitted for admin review",
      data: restaurant,
    });
  } catch (error) {
    console.error("SUBMIT MANAGER RESTAURANT ERROR:", error);
    if (
      error instanceof Error &&
      error.message === "Restaurant details cannot be changed in this status"
    ) {
      return res.status(409).json({ success: false, message: error.message });
    }
    return res.status(500).json({
      success: false,
      message: "Could not submit restaurant details",
    });
  }
};

export const getDashboard = async (req: Request, res: Response) => {
  const id = managerId(req, res);
  if (!id) return;

  try {
    const restaurant = await getManagerRestaurant(id);
    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant registration is required",
      });
    }
    if (restaurant.status !== "approved") {
      return res.status(403).json({
        success: false,
        message: "Restaurant approval is required",
        status: restaurant.status,
      });
    }
    const dashboard = await getManagerDashboard(restaurant.id);
    return res.status(200).json({
      success: true,
      data: { restaurant, ...dashboard },
    });
  } catch (error) {
    console.error("GET MANAGER DASHBOARD ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Could not load restaurant dashboard",
    });
  }
};

export const listOrders = async (req: Request, res: Response) => {
  const id = managerId(req, res);
  if (!id) return;
  try {
    const restaurant = await getRestaurantForOrders(id, res);
    if (!restaurant) return;
    const orders = await getManagerOrders(restaurant.id);
    return res.status(200).json({
      success: true,
      data: orders,
      restaurantStatus: restaurant.status,
    });
  } catch (error) {
    console.error("GET MANAGER ORDERS ERROR:", error);
    return res.status(500).json({ success: false, message: "Could not load orders" });
  }
};

export const editOrderStatus = async (req: Request, res: Response) => {
  const id = managerId(req, res);
  if (!id) return;
  const orderId = req.params.orderId;
  const status: string = req.body.status;
  if (typeof orderId !== "string") {
    return res.status(400).json({ success: false, message: "Invalid order ID" });
  }

  try {
    const restaurant = await getRestaurantForOrders(id, res);
    if (!restaurant) return;
    if (status === "accepted" && restaurant.status !== "approved") {
      return res.status(403).json({
        success: false,
        message: "Only approved restaurants can accept new orders",
        status: restaurant.status,
      });
    }
    const order = await updateManagerOrderStatus(
      restaurant.id,
      orderId,
      id,
      status
    );
    if (!order) {
      return res.status(409).json({
        success: false,
        message: "Order not found or status transition is not allowed",
      });
    }
    return res.status(200).json({ success: true, data: order });
  } catch (error) {
    console.error("UPDATE MANAGER ORDER STATUS ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Could not update order status",
    });
  }
};

// Orders stay manageable after a restaurant loses approval, so orders it has
// already accepted can still be finished.
const getRestaurantForOrders = async (id: string, res: Response) => {
  const restaurant = await getManagerRestaurant(id);
  if (!restaurant) {
    res.status(404).json({
      success: false,
      message: "Restaurant registration is required",
    });
    return null;
  }
  return restaurant;
};

const getApprovedRestaurantId = async (id: string, res: Response) => {
  const restaurant = await getManagerRestaurant(id);
  if (!restaurant) {
    res.status(404).json({
      success: false,
      message: "Restaurant registration is required",
    });
    return null;
  }
  if (restaurant.status !== "approved") {
    res.status(403).json({
      success: false,
      message: "Restaurant approval is required",
      status: restaurant.status,
    });
    return null;
  }
  return restaurant.id;
};

export const listFoods = async (req: Request, res: Response) => {
  const id = managerId(req, res);
  if (!id) return;
  try {
    const restaurantId = await getApprovedRestaurantId(id, res);
    if (!restaurantId) return;
    const foods = await getManagerFoods(restaurantId);
    return res.status(200).json({ success: true, data: foods });
  } catch (error) {
    console.error("GET MANAGER FOODS ERROR:", error);
    return res.status(500).json({ success: false, message: "Could not load dishes" });
  }
};

export const listCategories = async (_req: Request, res: Response) => {
  try {
    const categories = await getRestaurantCategories();
    return res.status(200).json({ success: true, data: categories });
  } catch (error) {
    console.error("GET RESTAURANT CATEGORIES ERROR:", error);
    return res.status(500).json({ success: false, message: "Could not load categories" });
  }
};

export const addCategory = async (req: Request, res: Response) => {
  const id = managerId(req, res);
  if (!id) return;

  try {
    const restaurantId = await getApprovedRestaurantId(id, res);
    if (!restaurantId) return;
    const category = await createRestaurantCategory(req.body);
    if (!category) {
      return res.status(409).json({
        success: false,
        message: "A category with this name already exists",
      });
    }
    return res.status(201).json({ success: true, data: category });
  } catch (error) {
    console.error("ADD RESTAURANT CATEGORY ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Could not add category",
    });
  }
};

export const addFood = async (req: Request, res: Response) => {
  const id = managerId(req, res);
  if (!id) return;
  try {
    const restaurantId = await getApprovedRestaurantId(id, res);
    if (!restaurantId) return;
    const food = await createManagerFood(restaurantId, req.body);
    return res.status(201).json({ success: true, data: food });
  } catch (error) {
    console.error("ADD MANAGER FOOD ERROR:", error);
    return res.status(500).json({ success: false, message: "Could not add dish" });
  }
};

export const editFood = async (req: Request, res: Response) => {
  const id = managerId(req, res);
  if (!id) return;
  const foodId = req.params.foodId;
  if (typeof foodId !== "string") {
    return res.status(400).json({ success: false, message: "Invalid dish ID" });
  }
  try {
    const restaurantId = await getApprovedRestaurantId(id, res);
    if (!restaurantId) return;
    const food = await updateManagerFood(restaurantId, foodId, req.body);
    if (!food) {
      return res.status(404).json({ success: false, message: "Dish not found" });
    }
    return res.status(200).json({ success: true, data: food });
  } catch (error) {
    console.error("UPDATE MANAGER FOOD ERROR:", error);
    return res.status(500).json({ success: false, message: "Could not update dish" });
  }
};

export const removeFood = async (req: Request, res: Response) => {
  const id = managerId(req, res);
  if (!id) return;
  const foodId = req.params.foodId;
  if (typeof foodId !== "string") {
    return res.status(400).json({ success: false, message: "Invalid dish ID" });
  }
  try {
    const restaurantId = await getApprovedRestaurantId(id, res);
    if (!restaurantId) return;
    const deleted = await deleteManagerFood(restaurantId, foodId);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Dish not found" });
    }
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("DELETE MANAGER FOOD ERROR:", error);
    return res.status(500).json({ success: false, message: "Could not delete dish" });
  }
};
