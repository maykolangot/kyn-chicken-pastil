const express = require("express");
const router = express.Router();

const {
  submitSurvey,
  getAllSurveys
} = require("../controllers/surveyController");

const auth = require("../middleware/authMiddleware");

// Public
router.post("/", submitSurvey);

// Owner only
router.get("/", auth, getAllSurveys);

module.exports = router;