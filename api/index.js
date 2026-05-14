// Vercel Serverless Function Entry Point
// This exports the Express app for Vercel to run

const express = require("express");
const cors = require("cors");
const path = require("path");
const dotenv = require("dotenv");

// Force-load env files
dotenv.config({ path: path.join(__dirname, "../../.env"), override: true });
dotenv.config({ path: path.join(__dirname, "../.env"), override: true });

const authRoutes = require("../routes/authRoutes");
const dataRoutes = require("../routes/dataRoutes");

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

// Health check
app.get("/health", (_req, res) => {
  res.status(200).json({
    ok: true,
    chatModel: process.env.CHAT_MODEL || "gemini-2.5-flash",
    embeddingModel: process.env.EMBEDDING_MODEL || "gemini-embedding-001",
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY)
  });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api", dataRoutes);

// Static files
app.use("/widget", express.static(path.join(__dirname, "../../widget")));
app.get("/widget.js", (req, res) => {
  res.sendFile(path.join(__dirname, "../../widget/widget.js"));
});
app.use(express.static(path.join(__dirname, "../../frontend")));

// Embed page
app.get("/embed", (req, res) => {
  res.sendFile(path.join(__dirname, "../../frontend/embed.html"));
});

// Error handling
app.use((err, _req, res, _next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
});

// Export for Vercel
module.exports = app;
