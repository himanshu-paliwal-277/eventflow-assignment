import { Router } from "express";
import { adminRouter } from "./admin.routes.js";
import { authRouter } from "./auth.routes.js";
import { dashboardRouter } from "./dashboard.routes.js";
import { eventRouter } from "./event.routes.js";
import { healthRouter } from "./health.routes.js";
import { publicRouter } from "./public.routes.js";
import { uploadRouter } from "./upload.routes.js";

export const apiRouter = Router();

apiRouter.use("/health", healthRouter);
apiRouter.use("/auth", authRouter);
apiRouter.use("/admin", adminRouter);
apiRouter.use("/dashboard", dashboardRouter);
apiRouter.use("/events", eventRouter);
apiRouter.use("/public", publicRouter);
apiRouter.use("/uploads", uploadRouter);
