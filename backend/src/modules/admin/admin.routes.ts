
import express from "express";
import adminController from "./admin.controller";

const router = express.Router();

router.get("/stats", adminController.getAdminStats);
router.get("/users", adminController.getAllUsers);

export default router;
