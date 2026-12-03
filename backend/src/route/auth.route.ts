import { Router } from "express";
import {
  logoutController,
  meController,
  refreshController,
  signinController,
  signupController,
} from "../controllers/auth.controllers";
import { requireUser } from "../middlewares/auth.middleware";

export const router = Router();
router.post("/signup", signupController);
router.post("/signin", signinController);
router.post("/refresh", refreshController);
router.get("/me", requireUser, meController);
router.post("/logout", logoutController);

export default router;
