const prisma = require("../config/db");

// Get cashiers (with search)
exports.getCashiers = async (req, res) => {
  const { search } = req.query;

  const cashiers = await prisma.user.findMany({
    where: {
      role: "CASHIER",
      ...(search && {
        username: {
          contains: search.toLowerCase(),
        },
      }),
    },
  });

  res.json(cashiers);
};

// Toggle active status
exports.toggleCashier = async (req, res) => {
  const { id } = req.params;

  const user = await prisma.user.findUnique({
    where: { id: parseInt(id) },
  });

  const updated = await prisma.user.update({
    where: { id: parseInt(id) },
    data: {
      isActive: !user.isActive,
    },
  });

  res.json(updated);
};