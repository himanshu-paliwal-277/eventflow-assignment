import { Router } from "express";
import {
  adminLogin,
  adminLogout,
  adminMe,
  adminOverview,
  setEventTakenDown,
  setOrganizationActive,
} from "../controllers/admin.controller.js";
import { requireAdmin } from "../middlewares/admin.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { adminLoginSchema } from "../schema/admin.schema.js";

export const adminRouter = Router();

adminRouter.post("/login", validate(adminLoginSchema), adminLogin);
adminRouter.post("/logout", adminLogout);
adminRouter.get("/me", requireAdmin, adminMe);
adminRouter.get("/overview", requireAdmin, adminOverview);
adminRouter.post("/organizations/:id/deactivate", requireAdmin, setOrganizationActive(false));
adminRouter.post("/organizations/:id/activate", requireAdmin, setOrganizationActive(true));
adminRouter.post("/events/:id/takedown", requireAdmin, setEventTakenDown(true));
adminRouter.post("/events/:id/restore", requireAdmin, setEventTakenDown(false));
