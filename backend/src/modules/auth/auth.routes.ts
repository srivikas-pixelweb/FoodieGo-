
import { Router } from "express";
import {
  currentUser,
  login,
  register,
  updateProfile,
} from "./auth.controller";
import {
  validateLogin,
  validateProfile,
  validateRegister,
} from "./auth.validation";
import { authenticate } from "../../middleware/authenticate";

const router = Router();

router.post("/register", validateRegister, register);
router.post("/login", validateLogin, login);
router.get("/me", authenticate, currentUser);
router.put("/profile", authenticate, validateProfile, updateProfile);

export default router;
