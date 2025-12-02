import express from "express";
import { getAgricultureNews, getNearbyAgriShops } from "../controllers/agri.controller.js";

const router = express.Router();

router.get("/agri/nearbyshops", getNearbyAgriShops);
router.get("/agri/latest-news", getAgricultureNews);

export default router;
