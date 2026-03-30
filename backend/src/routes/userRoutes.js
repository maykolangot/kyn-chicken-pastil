const express = require("express");
const router = express.Router();

const { getCashiers, toggleCashier } = require("../controllers/userController");
const auth = require("../middleware/authMiddleware");

// Owner only
router.get("/", auth, getCashiers);
router.patch("/:id/toggle", auth, toggleCashier);

module.exports = router;