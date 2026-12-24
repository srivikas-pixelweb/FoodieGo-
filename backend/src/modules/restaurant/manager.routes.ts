import { Router } from "express";
import {
  authenticate,
  requireRestaurantManager,
} from "../../middleware/authenticate";
import {
  getDashboard,
  listOrders,
  editOrderStatus,
  addCategory,
  listCategories,
  listFoods,
  getRestaurant,
  addFood,
  editFood,
  removeFood,
  submitRestaurant,
} from "./manager.controller";
import {
  validateManagerFood,
  validateManagerFoodUpdate,
  validateManagerCategory,
  validateManagerOrderId,
  validateManagerOrderStatus,
  validateManagerRestaurant,
} from "./manager.validation";

const router = Router();

router.use(authenticate, requireRestaurantManager);
router.get("/restaurant", getRestaurant);
router.post("/restaurant", validateManagerRestaurant, submitRestaurant);
router.get("/dashboard", getDashboard);
router.get("/orders", listOrders);
router.patch(
  "/orders/:orderId/status",
  validateManagerOrderId,
  validateManagerOrderStatus,
  editOrderStatus
);
router.get("/categories", listCategories);
router.post("/categories", validateManagerCategory, addCategory);
router.get("/foods", listFoods);
router.post("/foods", validateManagerFood, addFood);
router.put("/foods/:foodId", validateManagerFoodUpdate, editFood);
router.delete("/foods/:foodId", removeFood);

export default router;
