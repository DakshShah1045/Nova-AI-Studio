const express = require("express");
const cors = require("cors");
const path = require("path");
const dotenv = require("dotenv");

// Force-load env files so local project values override shell/global vars.
dotenv.config({ path: path.join(__dirname, "..", ".env"), override: true });
dotenv.config({ path: path.join(__dirname, ".env"), override: true });

const authRoutes = require("./routes/authRoutes");
const dataRoutes = require("./routes/dataRoutes");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.status(200).json({
    ok: true,
    chatModel: process.env.CHAT_MODEL || "gemini-2.0-flash",
    embeddingModel: process.env.EMBEDDING_MODEL || "gemini-embedding-001",
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY)
  });
});

app.use("/api/auth", authRoutes);
app.use("/api", dataRoutes);

app.use("/widget", express.static(path.join(__dirname, "..", "widget")));
app.get("/widget.js", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "widget", "widget.js"));
});
app.use(express.static(path.join(__dirname, "..", "frontend")));

app.get("/embed", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "frontend", "embed.html"));
});

app.use((err, _req, res, _next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
