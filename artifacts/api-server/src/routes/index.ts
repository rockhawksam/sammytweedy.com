import { Router, type IRouter } from "express";
import healthRouter from "./health";
import tourDatesRouter from "./tourDates";
import releasesRouter from "./releases";
import merchRouter from "./merch";
import printsRouter from "./prints";
import pluginsRouter from "./plugins";
import featuredRouter from "./featured";
import shopifyRouter from "./shopify";
import subscribeRouter from "./subscribe";

const router: IRouter = Router();

router.use(healthRouter);
router.use(tourDatesRouter);
router.use(releasesRouter);
router.use(merchRouter);
router.use(printsRouter);
router.use(pluginsRouter);
router.use(featuredRouter);
router.use(shopifyRouter);
router.use(subscribeRouter);

export default router;
