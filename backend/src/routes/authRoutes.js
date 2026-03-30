const express = require("express");
const router = express.Router();

const {
  login,
  registerCashier
} = require("../controllers/authController");

const authMiddleware = require("../middleware/authMiddleware");

// Public
router.post("/login", login);

// Protected (OWNER only)
router.post("/register-cashier", authMiddleware, registerCashier);

module.exports = router;