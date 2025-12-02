import express from "express";
import { getTranslation } from "../controllers/translation.controller.js";

const router = express.Router();

router.post("/translate", getTranslation); // prev req -> get 

export default router;
