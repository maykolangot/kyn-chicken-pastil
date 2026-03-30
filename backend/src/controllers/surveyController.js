const prisma = require("../config/db");

// Submit Survey (PUBLIC)
exports.submitSurvey = async (req, res) => {
  try {
    const { orderId, rating, feedback } = req.body; // <- updated field

    // Check if order exists
    const order = await prisma.order.findUnique({
      where: { id: orderId }
    });

    if (!order) {
      return res.status(404).json({
        message: "Invalid receipt number"
      });
    }

    // Check if survey already submitted
    const existing = await prisma.survey.findUnique({
      where: { orderId } // <- updated field
    });

    if (existing) {
      return res.status(400).json({
        message: "Survey already submitted for this receipt"
      });
    }

    const survey = await prisma.survey.create({
      data: {
        orderId, // <- updated field
        rating,
        feedback
      }
    });

    res.json(survey);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// OWNER: View all surveys
exports.getAllSurveys = async (req, res) => {
  try {
    if (req.user.role !== "OWNER") {
      return res.status(403).json({ message: "Forbidden" });
    }

    const surveys = await prisma.survey.findMany({
      orderBy: { createdAt: "desc" },
      include: { order: true } // <- include order info (like receipt)
    });

    res.json(surveys);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};