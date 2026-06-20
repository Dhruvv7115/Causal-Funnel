require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const eventsRouter = require("./event.router.js");
const sessionsRouter = require("./session.router.js");
const heatmapRouter = require("./heatmap.router.js");

const app = express();

// ── Middleware ──────────────────────────────────────────
app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  console.log(req.method, req.url);
  next();
});

// ── Routes ─────────────────────────────────────────────
app.use("/api/events", eventsRouter);
app.use("/api/sessions", sessionsRouter);
app.use("/api/heatmap", heatmapRouter);

// ── Health check ───────────────────────────────────────
app.get("/health", (req, res) => {
	res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ── 404 handler ────────────────────────────────────────
app.use((req, res) => {
	res.status(404).json({ error: "Route not found" });
});

// ── Global error handler ───────────────────────────────
app.use((err, req, res, next) => {
	console.error(err.stack);
	res.status(500).json({ error: "Internal server error" });
});

// ── Connect DB then start server ───────────────────────
const PORT = process.env.PORT || 4000;

mongoose
	.connect(process.env.MONGO_URI)
	.then(() => {
		console.log("✅ MongoDB connected");
		app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
	})
	.catch((err) => {
		console.error("❌ MongoDB connection failed:", err.message);
		process.exit(1);
	});
