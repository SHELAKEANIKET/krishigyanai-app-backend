import express from "express";
import {
  detectFruits,
  fertilizerCalculator,
  getFruitList,
  getImageType,
  getLeafList,
  getNewsList,
  getUnits,
  predictFruit,
  predictLeaf,
} from "../controllers/other.controller.js";

const router = express.Router();

router.post("/predictLeaf", predictLeaf);
router.post("/predictFruit", predictFruit);
router.get("/getUnits", getUnits);
router.post("/fertilizerCalculator", fertilizerCalculator);
router.post("/detectFruits", detectFruits);
router.post("/getImageType", getImageType);
router.get("/getLeafList", getLeafList);
router.get("/getFruitList", getFruitList);
router.post("/getNewsList", getNewsList);


export default router;
