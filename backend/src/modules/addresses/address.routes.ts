import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import {
  getCurrentAddress,
  saveCurrentAddress,
} from "./address.controller";
import { validateAddress } from "./address.validation";

const router = Router();

router.use(authenticate);
router.get("/current", getCurrentAddress);
router.put("/current", validateAddress, saveCurrentAddress);

export default router;
