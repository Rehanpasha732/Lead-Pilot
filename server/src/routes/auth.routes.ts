import { Router } from "express";
import { signup, login, me } from "../controllers/auth.controller";
import { validateSignup, validateLogin } from "../validators/auth.validator";
import { authMiddleware } from "../middlewares/auth.middleware";

const router = Router();

router.post("/signup", validateSignup, signup);
router.post("/login", validateLogin, login);
router.get("/me", authMiddleware, me);

export default router;
