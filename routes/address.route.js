import express from "express";

const router = express.Router();

router.post("/addStateCityData", addStateCityData);
router.get("/getAllStates", getAllStates);
router.get("/getCitiesByState/:state", getCitiesByState);

export default router;
