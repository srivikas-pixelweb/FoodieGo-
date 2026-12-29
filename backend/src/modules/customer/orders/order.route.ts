import { Router } from "express";

import {
  createOrder,
  getMyOrders,
  getOrderTracking,
  getOrderDetails,
  cancelOrder,
  createOrderReview,
} from "./order.controller";

import {
  authenticate,
} from "../../../middleware/authenticate";

import validate from "../../../middleware/validate";

import {
  createOrderReviewSchema,
  createOrderSchema,
} from "./order.validation";

const router = Router();

// All routes require authentication
router.use(authenticate);

// Customer-only authorization
router.use((req, res, next) => {
  if (req.userRole !== "customer") {
    return res.status(403).json({
      success: false,
      message: "Customer access required",
    });
  }

  next();
});

router.post("/", validate(createOrderSchema), createOrder);
router.get("/", getMyOrders);
router.get("/:id/tracking", getOrderTracking);
router.post(
  "/:id/review",
  validate(createOrderReviewSchema),
  createOrderReview
);
router.get("/:id", getOrderDetails);
router.patch("/:id/cancel", cancelOrder);

export default router;