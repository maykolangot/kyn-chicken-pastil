const prisma = require("../config/db");

exports.createProduct = async (req, res) => {
  try {
    if (req.user.role !== "OWNER") {
      return res.status(403).json({ message: "Only owner can add product" });
    }

    const { name, price } = req.body;

    const image = req.file ? req.file.filename : null;

    const product = await prisma.product.create({
      data: { name, price: Number(price), image }
    });

    res.json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getProducts = async (req, res) => {
  try {
    const products = await prisma.product.findMany();
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// Update Price
exports.updateProductPrice = async (req, res) => {
  try {
    if (req.user.role !== "OWNER") {
      return res.status(403).json({ message: "Only owner can update price" });
    }

    const productId = parseInt(req.params.id);
    const { newPrice } = req.body;

    const product = await prisma.product.findUnique({
      where: { id: productId }
    });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Save history
    await prisma.productPriceHistory.create({
      data: {
        productId,
        oldPrice: product.price,
        newPrice,
        changedBy: req.user.id
      }
    });

    // Update product
    const updated = await prisma.product.update({
      where: { id: productId },
      data: { price: newPrice }
    });

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


exports.updateProductImage = async (req, res) => {
  try {
    if (req.user.role !== "OWNER") {
      return res.status(403).json({ message: "Only owner can update image" });
    }

    const productId = parseInt(req.params.id);

    if (!req.file) {
      return res.status(400).json({ message: "No image uploaded" });
    }

    const updated = await prisma.product.update({
      where: { id: productId },
      data: {
        image: req.file.filename
      }
    });

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};




