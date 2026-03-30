const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");

const {
  addIngredient,
  updateQuantity,
  getInventory,
  requestInventoryCheck
} = require("../controllers/inventoryController");

// Owner
router.post("/", auth, addIngredient);
router.patch("/:id", auth, updateQuantity);

// All users
router.get("/", auth, getInventory);

// Cashier request
router.post("/request-check", auth, requestInventoryCheck);

module.exports = router;