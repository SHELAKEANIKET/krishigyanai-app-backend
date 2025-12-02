import express from "express";
import { chatBot, chatHistory, speechToText } from "../controllers/chat.controller.js";

const router = express.Router();

router.post("/chatBot", chatBot);
router.post("/speechToText", speechToText);
router.get("/chatHistory/:user_id", chatHistory);

export default router;
