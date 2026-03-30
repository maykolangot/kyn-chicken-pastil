const prisma = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");


// Cashier Register
exports.registerCashier = async (req, res) => {
  try {
    // Only OWNER can create cashier
    if (req.user.role !== "OWNER") {
      return res.status(403).json({ message: "Only owner can create cashier" });
    }

    const { username, password } = req.body;

    const hashed = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        username,
        password: hashed,
        role: "CASHIER"
      }
    });

    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Login 
exports.login = async (req, res) => {
  const { username, password } = req.body;

  const user = await prisma.user.findUnique({
    where: { username }
  });


  if (!user) return res.status(404).json({ message: "User not found" });

  const match = await bcrypt.compare(password, user.password);

  if (!match) return res.status(401).json({ message: "Invalid password" });

  if (!user.isActive) {
    return res.status(403).json({
      message: "Account is disabled",
    });
  }

  const token = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET
  );

  res.json({ token, role: user.role });
};