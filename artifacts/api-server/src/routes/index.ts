import { Router, type IRouter } from "express";
import healthRouter from "./health";
import donationsRouter from "./donations";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(donationsRouter);
router.use(adminRouter);

export default router;
