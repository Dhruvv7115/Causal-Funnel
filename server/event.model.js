const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
	{
		session_id: {
			type: String,
			required: [true, "session_id is required"],
			trim: true,
		},
		event_type: {
			type: String,
			required: [true, "event_type is required"],
			enum: {
				values: ["page_view", "click"],
				message: "event_type must be page_view or click",
			},
		},
		page_url: {
			type: String,
			required: [true, "page_url is required"],
			trim: true,
		},
		timestamp: {
			type: Date,
			default: Date.now,
		},
		// Only present for click events
		x: {
			type: Number,
			default: null,
		},
		y: {
			type: Number,
			default: null,
		},
	},
	{
		// Adds createdAt and updatedAt automatically
		timestamps: true,
	},
);

// ── Indexes for fast queries ────────────────────────────
// Sessions list groups by session_id
eventSchema.index({ session_id: 1 });
// Heatmap filters by page_url + event_type
eventSchema.index({ page_url: 1, event_type: 1 });
// Session detail sorts by timestamp
eventSchema.index({ session_id: 1, timestamp: 1 });

module.exports = mongoose.model("Event", eventSchema);
