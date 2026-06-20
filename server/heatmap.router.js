const express = require("express");
const { query, validationResult } = require("express-validator");
const Event = require("./event.model.js");

const router = express.Router();

// ── GET /api/heatmap?url=<page_url> ───────────────────
// Returns all click (x, y) coordinates for a given page URL
// Used by the dashboard to render the click heatmap
router.get(
	"/",
	[
		query("url")
			.notEmpty()
			.withMessage("url query param is required")
			.isURL({ require_tld: false })
			.withMessage("url must be a valid URL"),
	],
	async (req, res) => {
		const errors = validationResult(req);
		if (!errors.isEmpty()) {
			return res.status(400).json({ errors: errors.array() });
		}

		const { url } = req.query;

		try {
			// Fetch only click events for this page, return only x/y + timestamp
			const clicks = await Event.find(
				{ page_url: url, event_type: "click" },
				{ x: 1, y: 1, timestamp: 1, session_id: 1, _id: 0 },
			)
				.sort({ timestamp: -1 })
				.lean();

			// Also return list of all unique tracked pages
			// so the dashboard can populate the URL dropdown
			const allPages = await Event.distinct("page_url");

			res.json({
				success: true,
				page_url: url,
				click_count: clicks.length,
				clicks,
				all_pages: allPages,
			});
		} catch (err) {
			console.error("Error fetching heatmap data:", err.message);
			res.status(500).json({ error: "Failed to fetch heatmap data" });
		}
	},
);

// ── GET /api/heatmap/pages ─────────────────────────────
// Returns all unique page URLs that have been tracked
// Useful for populating the URL dropdown in the dashboard
router.get("/pages", async (req, res) => {
	try {
		const pages = await Event.distinct("page_url");
		res.json({ success: true, count: pages.length, pages });
	} catch (err) {
		console.error("Error fetching pages:", err.message);
		res.status(500).json({ error: "Failed to fetch pages" });
	}
});

module.exports = router;
