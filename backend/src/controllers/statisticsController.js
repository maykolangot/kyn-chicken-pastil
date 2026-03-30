const prisma = require("../config/db");

exports.getStatistics = async (req, res) => {
  try {
    if (req.user.role !== "OWNER") {
      return res.status(403).json({ message: "Forbidden" });
    }

    // ========== Existing metrics ==========
    const totalOrders = await prisma.order.count();

    const totalRevenueAgg = await prisma.order.aggregate({
      _sum: { totalAmount: true },
    });
    const totalRevenue = totalRevenueAgg._sum.totalAmount || 0;

    const averageOrderValue = totalOrders ? totalRevenue / totalOrders : 0;

    const cashiers = await prisma.user.findMany({ where: { role: "CASHIER" } });
    const ordersPerCashier = await Promise.all(
      cashiers.map(async (c) => {
        const count = await prisma.order.count({ where: { cashierId: c.id } });
        return { cashier: c.username, orders: count };
      })
    );

    const topProductsRaw = await prisma.orderItem.groupBy({
      by: ["productId"],
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 5,
    });

    const topProducts = await Promise.all(
      topProductsRaw.map(async (p) => {
        const product = await prisma.product.findUnique({ where: { id: p.productId } });
        return { product: product.name, quantitySold: p._sum.quantity };
      })
    );

    const surveyAgg = await prisma.survey.aggregate({
      _avg: { rating: true },
      _count: { id: true },
    });
    const averageRating = surveyAgg._avg.rating || 0;
    const totalSurveys = surveyAgg._count.id;

    const lowStock = await prisma.ingredient.findMany({
      where: { quantity: { lt: 5 } },
    });

    // ========== Sales trend (last 30 days) ==========
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    thirtyDaysAgo.setUTCHours(0, 0, 0, 0);

    // Fetch all orders from the last 30 days
    const orders = await prisma.order.findMany({
      where: {
        createdAt: { gte: thirtyDaysAgo }
      },
      select: {
        createdAt: true,
        totalAmount: true
      }
    });

    // Group by date (YYYY-MM-DD)
    const salesMap = new Map();
    orders.forEach(order => {
      const date = order.createdAt.toISOString().split('T')[0];
      const currentTotal = salesMap.get(date) || 0;
      salesMap.set(date, currentTotal + order.totalAmount);
    });

    // Convert to sorted array
    const salesHistory = Array.from(salesMap.entries())
      .map(([date, totalSales]) => ({ date, totalSales }))
      .sort((a, b) => a.date.localeCompare(b.date));

    // ========== Sales prediction (next 7 days) ==========
    const predictionDays = 7;
    let predictions = [];

    if (salesHistory.length >= 1) {
      const recentDays = salesHistory.slice(-7);
      const avgSales = recentDays.reduce((sum, day) => sum + day.totalSales, 0) / recentDays.length;

      const lastDate = salesHistory[salesHistory.length - 1].date;
      const startDate = new Date(lastDate);
      for (let i = 1; i <= predictionDays; i++) {
        const futureDate = new Date(startDate);
        futureDate.setDate(startDate.getDate() + i);
        const dateStr = futureDate.toISOString().split('T')[0];
        predictions.push({
          date: dateStr,
          predictedSales: avgSales
        });
      }
    } else {
      const today = new Date();
      for (let i = 1; i <= predictionDays; i++) {
        const futureDate = new Date(today);
        futureDate.setDate(today.getDate() + i);
        const dateStr = futureDate.toISOString().split('T')[0];
        predictions.push({ date: dateStr, predictedSales: 0 });
      }
    }

    // ========== Combine response ==========
    res.json({
      orders: {
        totalOrders,
        totalRevenue,
        averageOrderValue,
        ordersPerCashier,
        topProducts,
      },
      customerFeedback: { averageRating, totalSurveys },
      inventory: { lowStock },
      salesTrend: {
        history: salesHistory,
        prediction: predictions
      }
    });
  } catch (err) {
    console.error("Statistics error:", err);
    res.status(500).json({ error: err.message });
  }
};