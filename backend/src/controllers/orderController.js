const prisma = require("../config/db");

// Create Order
exports.createOrder = async (req, res) => {
  try {
    if (req.user.role !== "CASHIER") {
      return res.status(403).json({ message: "Only cashier can create order" });
    }

    const order = await prisma.order.create({
      data: {
        cashierId: req.user.id,
        status: "PROCESSING",
        taxType: 0
      }
    });

    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Add Item (Cart) – updates quantity if product already exists
exports.addItem = async (req, res) => {
  try {
    const orderId = parseInt(req.params.id);
    const { productId, quantity } = req.body;

    // Validate product exists
    const product = await prisma.product.findUnique({
      where: { id: productId }
    });
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Check if the item already exists in this order
    const existingItem = await prisma.orderItem.findFirst({
      where: {
        orderId,
        productId
      }
    });

    let item;
    if (existingItem) {
      // Update: add the new quantity to the existing one
      item = await prisma.orderItem.update({
        where: { id: existingItem.id },
        data: {
          quantity: existingItem.quantity + quantity
        }
      });
    } else {
      // Create new item
      item = await prisma.orderItem.create({
        data: {
          orderId,
          productId,
          quantity,
          price: product.price
        }
      });
    }

    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// Set Tax
exports.setTax = async (req, res) => {
  try {
    const orderId = parseInt(req.params.id);
    const { taxType } = req.body;

    if (![0, 8, 12].includes(taxType)) {
      return res.status(400).json({ message: "Invalid tax" });
    }

    const updated = await prisma.order.update({
      where: { id: orderId },
      data: { taxType }
    });

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Compute Total
exports.computeTotal = async (req, res) => {
  try {
    const orderId = parseInt(req.params.id);

    const items = await prisma.orderItem.findMany({
      where: { orderId }
    });
    
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true }
    });

    const subtotal = order.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    let taxAmount = subtotal * (order.taxType / 100);
    let total = subtotal + taxAmount;

    const updated = await prisma.order.update({
      where: { id: orderId },
      data: { totalAmount: total }
    });

    res.json({
      subtotal,
      tax: taxAmount,
      total
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update Status
exports.updateStatus = async (req, res) => {
  try {
    const orderId = parseInt(req.params.id);
    const { status } = req.body;

    if (!["PROCESSING", "SERVED"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const updated = await prisma.order.update({
      where: { id: orderId },
      data: { status }
    });

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// View Own Orders
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      where: { cashierId: req.user.id },
      include: {
        items: {
          include: {
            product: true
          }
        }
      }
    });

    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


exports.getAllOrders = async (req, res) => {
  try {
    if (req.user.role !== "OWNER") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const orders = await prisma.order.findMany({
      include: {
        cashier: {
          select: {
            id: true,
            username: true
          }
        },
        items: {
          include: {
            product: true
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};