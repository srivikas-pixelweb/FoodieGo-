import { Router } from "express";
import {
  authenticate,
  requireDeliveryPartner,
} from "../../middleware/authenticate";
import deliveryController from "./delivery.controller";
import {
  validateAvailability,
  validateDeliveryProfile,
  validateOrderId,
} from "./delivery.validation";

const router = Router();

router.use(authenticate, requireDeliveryPartner);
router.get("/dashboard", deliveryController.getDashboard);
router.get("/available-orders", deliveryController.getAvailableOrders);
router.post(
  "/available-orders/:orderId/accept",
  validateOrderId,
  deliveryController.acceptOrder
);
router.post(
  "/available-orders/:orderId/reject",
  validateOrderId,
  deliveryController.rejectOrder
);
router.get("/profile", deliveryController.getProfile);
router.put("/profile", validateDeliveryProfile, deliveryController.updateProfile);
router.patch(
  "/profile/availability",
  validateAvailability,
  deliveryController.updateAvailability
);

export default router;
