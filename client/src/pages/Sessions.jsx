import { useState, useEffect } from "react";
import { api } from "../api/index.js";

// ── Helpers ────────────────────────────────────────────
function formatDate(iso) {
	return new Date(iso).toLocaleString(undefined, {
		month: "short",
		day: "numeric",
		hour: "2-digit",
		minute: "2-digit",
	});
}

function formatDuration(seconds) {
	if (seconds < 60) return `${seconds}s`;
	const m = Math.floor(seconds / 60);
	const s = seconds % 60;
	return `${m}m ${s}s`;
}

function shortId(id) {
	return id.slice(0, 8) + "…";
}

// ── Badge ──────────────────────────────────────────────
function Badge({ type }) {
	const styles =
		type === "page_view"
			? "bg-yellow-500/15 text-yellow-500"
			: "bg-emerald-500/15 text-emerald-400";
	return (
		<span className={`text-[11px] font-semibold px-2 py-0.5 rounded ${styles}`}>
			{type === "page_view" ? "page view" : "click"}
		</span>
	);
}

// ── Event timeline ─────────────────────────────────────
function EventTimeline({ sessionId }) {
	const [events, setEvents] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);

	useEffect(() => {
		setLoading(true);
		setError(null);
		api
			.getSessionEvents(sessionId)
			.then((data) => setEvents(data.events))
			.catch((err) => setError(err.message))
			.finally(() => setLoading(false));
	}, [sessionId]);

	return (
		<div className="mt-6 bg-surface rounded-xl overflow-hidden text-white shadow-[5px_-5px_10px_1px] shadow-cyan-500">
			{/* Header */}
			<div className="flex items-center justify-between px-5 py-3 shadow-md shadow-cyan-500/10 bg-accent/10">
				<span className="text-sm font-semibold text-white">
					User journey — {loading ? "…" : `${events.length} events`}
				</span>
				<span className="text-xs font-mono text-gray-400">
					{shortId(sessionId)}
				</span>
			</div>

			{/* Body */}
			<div className="px-5 py-4 max-h-105 overflow-y-auto">
				{loading && (
					<p className="text-sm text-gray-400 text-center py-8">
						Loading events…
					</p>
				)}
				{error && (
					<p className="text-sm text-red-400 text-center py-8">{error}</p>
				)}
				{!loading &&
					!error &&
					events.map((event, i) => (
						<div
							key={event._id}
							className="flex gap-3 pb-4 last:pb-0"
						>
							{/* Timeline spine */}
							<div className="flex flex-col items-center w-4 shrink-0">
								{i !== 0 && <div className="w-px flex-1 bg-border mb-1" />}
								{i === 0 && <div className="flex-1" />}
								<div className="w-2.5 h-2.5 rounded-full bg-accent shrink-0" />
							</div>
							{/* Content */}
							<div className="flex-1 pb-0.5">
								<div className="flex items-center gap-2 mb-1">
									<Badge type={event.event_type} />
									<span className="text-[11px] text-gray-500">
										{formatDate(event.timestamp)}
									</span>
								</div>
								<p className="text-xs text-gray-400 break-all">
									{event.page_url}
								</p>
								{event.event_type === "click" && (
									<p className="text-[11px] font-mono text-gray-500 mt-0.5">
										({event.x}, {event.y})
									</p>
								)}
							</div>
						</div>
					))}
			</div>
		</div>
	);
}

// ── Sessions page ──────────────────────────────────────
export default function Sessions() {
	const [sessions, setSessions] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [selectedId, setSelectedId] = useState(null);

	useEffect(() => {
		api
			.getSessions()
			.then((data) => setSessions(data.sessions))
			.catch((err) => setError(err.message))
			.finally(() => setLoading(false));
	}, []);

	if (loading)
		return (
			<p className="text-center text-gray-400 text-sm pt-20">
				Loading sessions…
			</p>
		);
	if (error)
		return (
			<p className="text-center text-red-400 text-sm pt-20">Error: {error}</p>
		);

	return (
		<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
			{/* Header */}
			<div className="flex items-baseline gap-3 mb-6">
				<h1 className="text-2xl font-semibold tracking-tight text-cyan-600">
					Sessions
				</h1>
				<span className="text-sm text-gray-400">{sessions.length} total</span>
			</div>

			{sessions.length === 0 ? (
				<div className="bg-surface border border-border rounded-xl py-16 text-center text-sm text-gray-400">
					No sessions yet — open demo.html and click around to generate data.
				</div>
			) : (
				<div className="bg-surface border border-border rounded-xl overflow-hidden w-full">
					<table className="w-full text-sm">
						<thead>
							<tr className="border-b border-border">
								{[
									"Session ID",
									"Events",
									"Clicks",
									"Pages",
									"First seen",
									"Last seen",
									"Duration",
								].map((h) => (
									<th
										key={h}
										className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400 whitespace-nowrap"
									>
										{h}
									</th>
								))}
							</tr>
						</thead>
						<tbody>
							{sessions.map((session) => {
								const isSelected = selectedId === session.session_id;
								return (
									<tr
										key={session.session_id}
										onClick={() =>
											setSelectedId(isSelected ? null : session.session_id)
										}
										className={`border-b border-border last:border-0 cursor-pointer transition-colors ${
											isSelected ? "bg-cyan-600/10" : "hover:bg-surface2"
										}`}
									>
										<td className="px-4 py-3 font-mono text-xs text-gray-100 whitespace-nowrap">
											{shortId(session.session_id)}
										</td>
										<td className="px-4 py-3 text-gray-300">
											{session.event_count}
										</td>
										<td className="px-4 py-3 text-gray-300">
											{session.click_count}
										</td>
										<td className="px-4 py-3 text-gray-300">
											{session.pages_visited.length}
										</td>
										<td className="px-4 py-3 text-gray-400 whitespace-nowrap">
											{formatDate(session.first_seen)}
										</td>
										<td className="px-4 py-3 text-gray-400 whitespace-nowrap">
											{formatDate(session.last_seen)}
										</td>
										<td className="px-4 py-3 text-gray-400">
											{formatDuration(session.duration_seconds)}
										</td>
									</tr>
								);
							})}
						</tbody>
					</table>
				</div>
			)}

			{selectedId && <EventTimeline sessionId={selectedId} />}
		</div>
	);
}
