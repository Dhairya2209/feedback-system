import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

const app = express();
app.use(express.json());

// Allow CORS for React frontend
app.use(
  cors({
    origin: process.env.FRONTEND_URL, // Vercel domain
    methods: ["GET", "POST"],
  })
);

// -----------------------
//  MongoDB Connection
// -----------------------
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log("MongoDB Error:", err));

// -----------------------
//  Feedback Schema
// -----------------------
const feedbackSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: String,
  message: { type: String, required: true },
  rating: { type: Number, min: 1, max: 5, required: true },
  createdAt: { type: Date, default: Date.now },
});

const Feedback = mongoose.model("Feedback", feedbackSchema);

// -----------------------
//      ROUTES
// -----------------------

// POST /api/feedback → Add feedback
app.post("/api/feedback", async (req, res) => {
  try {
    const { name, email, message, rating } = req.body;
    const fb = await Feedback.create({ name, email, message, rating });
    res.status(201).json({ feedback: fb });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET /api/feedback → Fetch all
app.get("/api/feedback", async (req, res) => {
  const data = await Feedback.find().sort({ createdAt: -1 });
  res.json({ feedbacks: data });
});

// GET /api/stats → Analytics
app.get("/api/stats", async (req, res) => {
  const total = await Feedback.countDocuments();
  const avg = await Feedback.aggregate([{ $group: { _id: null, avg: { $avg: "$rating" } } }]);

  const positive = await Feedback.countDocuments({ rating: { $gte: 4 } });
  const negative = await Feedback.countDocuments({ rating: { $lte: 2 } });

  res.json({
    stats: {
      total,
      avgRating: avg.length ? avg[0].avg.toFixed(2) : 0,
      positiveCount: positive,
      negativeCount: negative,
    },
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
