import express from "express";
import { addToCart, addToCartIotProduct, getCartByUser, getIotCartItems, removeFromCart } from "../controllers/cart.controller.js";

const router = express.Router();

router.post("/addToCart", addToCart);
router.post("/removeFromCart", removeFromCart);
router.get("/getCartByUser/:userId", getCartByUser);
router.post("/addToCartIotProduct", addToCartIotProduct);
router.get("/getIotCartItems/:userId", getIotCartItems);

export default router;
