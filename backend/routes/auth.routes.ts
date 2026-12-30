import { Router } from "express";
import { me, signin, signout, signup, verify } from "../controllers/auth.controller";
import { requireSession } from "../middleware/session-auth";

const router = Router();

router.post("/signup", signup);
router.post("/signin", signin);
router.post("/verify-otp", verify);
router.post("/signout", signout);
router.get("/me", requireSession, me);

export default router;
