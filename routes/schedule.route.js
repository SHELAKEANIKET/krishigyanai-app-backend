import express from "express";
import { deleteSchedule, getAllSchedules, scheduleDemoForm } from "../controllers/schedule.controller.js";

const router = express.Router();

router.post("/scheduleDemoForm", scheduleDemoForm);
router.get("/getAllSchedules", getAllSchedules);
router.post("/deleteSchedule", deleteSchedule);

export default router;
