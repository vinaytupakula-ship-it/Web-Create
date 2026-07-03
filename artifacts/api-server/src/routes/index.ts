import { Router, type IRouter } from "express";
import healthRouter from "./health";
import donationsRouter from "./donations";
import adminRouter from "./admin";
import galleryRouter from "./gallery";
import configRouter from "./config";

const router: IRouter = Router();

router.use(healthRouter);
router.use(donationsRouter);
router.use(adminRouter);
router.use(galleryRouter);
router.use(configRouter);

export default router;
