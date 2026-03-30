const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");
const surveyRoutes = require("./routes/surveyRoutes");
const inventoryRoutes = require("./routes/inventoryRoutes");
const statisticsRoutes = require("./routes/statisticsRoutes");
const userRoutes = require("./routes/userRoutes");

// Middleware
app.use(cors());


// Routes
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/surveys", surveyRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/statistics", statisticsRoutes);
app.use("/api/users", userRoutes);
app.use("/uploads", express.static("uploads")); // serve images


// Test route
app.get("/", (req, res) => {
  res.send("KNY Chicken Pastil API is running 🍗");
});

// Server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});