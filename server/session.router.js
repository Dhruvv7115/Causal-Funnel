const express = require("express");
const Event = require("./event.model.js");

const router = express.Router();

// ── GET /api/sessions ──────────────────────────────────
// Returns all sessions with event count, first seen, last seen
// Each session is aggregated from the events collection
router.get("/", async (req, res) => {
	try {
		const sessions = await Event.aggregate([
			{
				$group: {
					_id: "$session_id",
					event_count: { $sum: 1 },
					first_seen: { $min: "$timestamp" },
					last_seen: { $max: "$timestamp" },
					// Collect unique pages visited in this session
					pages_visited: { $addToSet: "$page_url" },
					// Count clicks specifically
					click_count: {
						$sum: { $cond: [{ $eq: ["$event_type", "click"] }, 1, 0] },
					},
				},
			},
			{
				// Most recent session first
				$sort: { last_seen: -1 },
			},
			{
				$project: {
					_id: 0,
					session_id: "$_id",
					event_count: 1,
					click_count: 1,
					first_seen: 1,
					last_seen: 1,
					pages_visited: 1,
					// Duration in seconds
					duration_seconds: {
						$round: [
							{
								$divide: [{ $subtract: ["$last_seen", "$first_seen"] }, 1000],
							},
							0,
						],
					},
				},
			},
		]);

		res.json({ success: true, count: sessions.length, sessions });
	} catch (err) {
		console.error("Error fetching sessions:", err.message);
		res.status(500).json({ error: "Failed to fetch sessions" });
	}
});

// ── GET /api/sessions/:session_id ──────────────────────
// Returns all events for a specific session, ordered by timestamp
router.get("/:session_id", async (req, res) => {
	const { session_id } = req.params;

	if (!session_id || session_id.trim() === "") {
		return res.status(400).json({ error: "session_id is required" });
	}

	try {
		const events = await Event.find({ session_id })
			.sort({ timestamp: 1 }) // chronological order
			.select("-__v") // exclude mongoose version key
			.lean(); // plain JS objects, faster

		if (events.length === 0) {
			return res.status(404).json({ error: "Session not found" });
		}

		res.json({ success: true, session_id, count: events.length, events });
	} catch (err) {
		console.error("Error fetching session events:", err.message);
		res.status(500).json({ error: "Failed to fetch session events" });
	}
});

module.exports = router;
