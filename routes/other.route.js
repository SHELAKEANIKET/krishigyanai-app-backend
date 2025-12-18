import express from "express";
import {
  detectFruits,
  fertilizerCalculator,
  getAgricultureNews,
  getCurrentWeather,
  getFruitList,
  getImageType,
  getLeafList,
  getNearbyAgriShops,
  getNewsList,
  getUnits,
  getWeatherForecast,
  predictFruit,
  predictLeaf,
  sendEmail,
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
router.get("/latest-news", getAgricultureNews);
router.get("/getNearByShops", getNearbyAgriShops);
router.get("/getCurrentWeather/:latitude&:longitude", getCurrentWeather);
router.get("/getWeatherForecast/:latitude&:longitude", getWeatherForecast);
router.post("/send-email", sendEmail);

export default router;
