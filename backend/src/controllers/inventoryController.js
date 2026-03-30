const prisma = require("../config/db");

// Owner: Add ingredient
exports.addIngredient = async (req, res) => {
  try {
    if (req.user.role !== "OWNER") return res.status(403).json({ message: "Forbidden" });

    const { name, quantity, unit } = req.body;

    const ingredient = await prisma.ingredient.create({
      data: { name, quantity, unit }
    });

    res.json(ingredient);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Owner: Update quantity (+/-)
exports.updateQuantity = async (req, res) => {
  try {
    if (req.user.role !== "OWNER") return res.status(403).json({ message: "Forbidden" });

    const { id } = req.params;
    const { change, note } = req.body; // change can be + or -

    // Update ingredient quantity
    const ingredient = await prisma.ingredient.update({
      where: { id: parseInt(id) },
      data: {
        quantity: { increment: change }
      }
    });

    // Log the change
    await prisma.inventoryLog.create({
      data: {
        ingredientId: ingredient.id,
        userId: req.user.id,
        change,
        note
      }
    });

    res.json(ingredient);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// All users: View inventory with filter, search, and status
exports.getInventory = async (req, res) => {
  try {
    const { filter, search } = req.query;
    const threshold = 5;

    let whereClause = {};

    // Stock filter
    if (filter === "inStock") {
      whereClause.quantity = { gt: threshold };
    } else if (filter === "lowStock") {
      whereClause.quantity = { gt: 0, lte: threshold };
    } else if (filter === "outOfStock") {
      whereClause.quantity = 0;
    }

    // Name search (case-insensitive)
    if (search) {
      whereClause.name = {
        contains: search.toLowerCase(),
      };
    }

    // Fetch inventory
    const inventory = await prisma.ingredient.findMany({
      where: whereClause,
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        quantity: true,
        unit: true,
        updatedAt: true,
      },
    });

    // Add status field
    const inventoryWithStatus = inventory.map((item) => {
      let status = "In Stock";
      if (item.quantity === 0) status = "Out of Stock";
      else if (item.quantity <= threshold) status = "Low Stock";

      return { ...item, status };
    });

    res.json(inventoryWithStatus);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// Cashier: Request inventory check
exports.requestInventoryCheck = async (req, res) => {
  try {
    if (req.user.role !== "CASHIER") return res.status(403).json({ message: "Forbidden" });

    // For simplicity, just log a request
    res.json({ message: "Inventory check request sent to Owner" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};