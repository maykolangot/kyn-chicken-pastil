const express = require("express");
const router = express.Router();

const {
  createProduct,
  getProducts,
  updateProductPrice,
  updateProductImage
} = require("../controllers/productController");

const auth = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");

// CREATE (with image)
router.post("/", auth, upload.single("image"), createProduct);

// GET
router.get("/", auth, getProducts);

// UPDATE PRICE
router.patch("/:id/price", auth, updateProductPrice);

// UPDATE IMAGE
router.patch("/:id/image", auth, upload.single("image"), updateProductImage);

module.exports = router;