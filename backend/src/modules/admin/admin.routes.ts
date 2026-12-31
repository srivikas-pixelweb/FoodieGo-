
import express from "express";
import { authenticate, requireAdmin } from "../../middleware/authenticate";
import adminController from "./admin.controller";

const router = express.Router();

router.use(authenticate, requireAdmin);

router.get("/stats", adminController.getAdminStats);
router.get("/orders/completed-by-day", adminController.getCompletedOrdersByDay);
router.get("/users", adminController.getAllUsers);
router.get("/restaurants", adminController.getAllRestaurants);
router.put("/restaurants/:id/status", adminController.updateRestaurantStatus);
router.get("/restaurant-managers", adminController.getAllRestaurantManagers);
router.get("/delivery-partners", adminController.getAllDeliveryPartners);
router.put("/delivery-partners/:id/availability", adminController.updateDeliveryPartnerAvailability);

export default router;
