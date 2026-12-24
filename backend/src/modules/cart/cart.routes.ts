import { Router } from "express";
import { authenticate, requireCustomer } from "../../middleware/authenticate";
import {
  addCartItem,
  getCart,
  removeCartItem,
  updateCartItem,
} from "./cart.controller";
import {
  validateAddCartItem,
  validateCartFoodId,
  validateCartItemQuantity,
} from "./cart.validation";

const router = Router();

router.use(authenticate, requireCustomer);
router.get("/", getCart);
router.post("/items", validateAddCartItem, addCartItem);
router.patch(
  "/items/:foodId",
  validateCartFoodId,
  validateCartItemQuantity,
  updateCartItem
);
router.delete("/items/:foodId", validateCartFoodId, removeCartItem);

export default router;
