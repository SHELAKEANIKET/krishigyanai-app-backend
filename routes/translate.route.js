import express from "express";
import { getTranslation } from "../controllers/translation.controller.js";

const router = express.Router();

router.post("/translate-text", getTranslation);

export default router;
