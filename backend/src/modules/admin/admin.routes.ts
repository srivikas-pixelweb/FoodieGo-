
import express from "express";
import adminController from "./admin.controller";

const router = express.Router();

router.get("/stats", adminController.getAdminStats);
router.get("/users", adminController.getAllUsers);
router.get("/restaurants", adminController.getAllRestaurants);
router.put("/restaurants/:id/status", adminController.updateRestaurantStatus);
router.get("/restaurant-managers", adminController.getAllRestaurantManagers);
router.get("/delivery-partners", adminController.getAllDeliveryPartners);
router.put("/delivery-partners/:id/availability", adminController.updateDeliveryPartnerAvailability);

export default router;
