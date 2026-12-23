
import express from "express";
import { authenticate, requireAdmin } from "../../middleware/authenticate";
import adminController from "./admin.controller";

const router = express.Router();

router.use(authenticate, requireAdmin);

router.get("/stats", adminController.getAdminStats);
router.get("/users", adminController.getAllUsers);

export default router;
