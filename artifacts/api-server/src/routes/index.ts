import { Router, type IRouter } from "express";
import healthRouter from "./health";
import decompileRouter from "./decompile";

const router: IRouter = Router();

router.use(healthRouter);
router.use(decompileRouter);

export default router;
