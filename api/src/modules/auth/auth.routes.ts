import { Router } from "express";

import { requireAuth } from "../../middleware/requireAuth";
import { validateBody } from "../../middleware/validate";
import { loginSchema, registerSchema } from "../../schemas/auth.schema";
import { login, logout, me, register } from "./auth.controller";

export const authRouter = Router();

authRouter.post("/register", validateBody(registerSchema), register);
authRouter.post("/login", validateBody(loginSchema), login);
authRouter.post("/logout", logout);
authRouter.get("/me", requireAuth, me);
