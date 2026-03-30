const express = require("express");
const router = express.Router();

const auth = require("../middleware/authMiddleware");

const {
  createOrder,
  addItem,
  setTax,
  computeTotal,
  updateStatus,
  getMyOrders,
  getAllOrders,
} = require("../controllers/orderController");

// Cashier only
router.post("/", auth, createOrder);
router.post("/:id/items", auth, addItem);
router.patch("/:id/tax", auth, setTax);
router.get("/:id/total", auth, computeTotal);
router.patch("/:id/status", auth, updateStatus);
router.get("/my", auth, getMyOrders);


// Admin Owner
router.get("/", auth, getAllOrders);


module.exports = router;