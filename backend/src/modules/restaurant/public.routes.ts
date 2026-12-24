import { Router } from "express";
import {
  listApprovedRestaurants,
  listPublicCategories,
  listPublicFoods,
} from "./public.controller";

const router = Router();

router.get("/categories", listPublicCategories);
router.get("/foods", listPublicFoods);
router.get("/", listApprovedRestaurants);

export default router;
