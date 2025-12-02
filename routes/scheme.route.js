import express from "express";
import { getAllSchemes } from "../controllers/scheme.controller.js";

const router = express.Router();

router.get("/getAllSchemes", getAllSchemes);

export default router;
