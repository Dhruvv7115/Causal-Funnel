const express = require("express");
const { body, validationResult } = require("express-validator");
const Event = require("./event.model.js");

const router = express.Router();

// ── Validation rules ───────────────────────────────────
const validateEvent = [
	body("session_id")
		.notEmpty()
		.withMessage("session_id is required")
		.isString()
		.trim(),

	body("event_type")
		.notEmpty()
		.withMessage("event_type is required")
		.isIn(["page_view", "click"])
		.withMessage("event_type must be page_view or click"),

	body("page_url")
		.notEmpty()
		.withMessage("page_url is required")
		.isURL({ require_tld: false }) // allow localhost URLs during dev
		.withMessage("page_url must be a valid URL"),

	body("timestamp")
		.optional()
		.isISO8601()
		.withMessage("timestamp must be a valid ISO 8601 date"),

	body("x")
		.optional({ nullable: true })
		.isNumeric()
		.withMessage("x must be a number"),

	body("y")
		.optional({ nullable: true })
		.isNumeric()
		.withMessage("y must be a number"),
];

// ── POST /api/events ───────────────────────────────────
// Receives a single event from tracker.js and saves to MongoDB
router.post("/", validateEvent, async (req, res) => {
	// Return validation errors
	const errors = validationResult(req);
	if (!errors.isEmpty()) {
		return res.status(400).json({ errors: errors.array() });
	}

	const { session_id, event_type, page_url, timestamp, x, y } = req.body;

	try {
		const event = await Event.create({
			session_id,
			event_type,
			page_url,
			timestamp: timestamp ? new Date(timestamp) : new Date(),
			// Only store x/y for click events
			x: event_type === "click" ? x : null,
			y: event_type === "click" ? y : null,
		});

		res.status(201).json({ success: true, event_id: event._id });
	} catch (err) {
		console.error("Error saving event:", err.message);
		res.status(500).json({ error: "Failed to save event" });
	}
});

module.exports = router;
