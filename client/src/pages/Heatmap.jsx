import { useState, useEffect, useRef, useCallback } from "react";
import { api } from "../api/index.js";

export default function Heatmap() {
	const [pages, setPages] = useState([]);
	const [selectedUrl, setSelectedUrl] = useState("");
	const [clicks, setClicks] = useState([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);
	const canvasRef = useRef(null);

	// Load available pages on mount
	useEffect(() => {
		api
			.getPages()
			.then((data) => {
				setPages(data.pages);
				if (data.pages.length > 0) setSelectedUrl(data.pages[0]);
			})
			.catch((err) => setError(err.message));
	}, []);

	// Fetch clicks when URL changes
	useEffect(() => {
		if (!selectedUrl) return;
		setLoading(true);
		setError(null);
		api
			.getHeatmap(selectedUrl)
			.then((data) => setClicks(data.clicks))
			.catch((err) => setError(err.message))
			.finally(() => setLoading(false));
	}, [selectedUrl]);

	// Draw heatmap on canvas
	const drawHeatmap = useCallback(() => {
		const canvas = canvasRef.current;
		if (!canvas || clicks.length === 0) return;

		const ctx = canvas.getContext("2d");
		const W = canvas.width;
		const H = canvas.height;

		ctx.clearRect(0, 0, W, H);

		// Draw each click as a radial gradient dot
		// Overlapping dots compound opacity = brighter where more clicks land
		clicks.forEach(({ x, y }) => {
			// Clamp coords to canvas bounds
			const cx = Math.min(Math.max(x, 0), W);
			const cy = Math.min(Math.max(y, 0), H);

			const radius = 20;
			const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
			gradient.addColorStop(0, "rgba(108, 99, 255, 0.35)"); // accent core
			gradient.addColorStop(0.4, "rgba(108, 99, 255, 0.15)");
			gradient.addColorStop(1, "rgba(108, 99, 255, 0)"); // fade out

			ctx.beginPath();
			ctx.arc(cx, cy, radius, 0, Math.PI * 2);
			ctx.fillStyle = gradient;
			ctx.fill();
		});
	}, [clicks]);

	useEffect(() => {
		drawHeatmap();
	}, [drawHeatmap]);

	return (
		<div>
			{/* Header */}
			<div className="flex items-baseline gap-3 mb-6">
				<h1 className="text-2xl font-semibold tracking-tight">Heatmap</h1>
				{clicks.length > 0 && (
					<span className="text-sm text-gray-400">{clicks.length} clicks</span>
				)}
			</div>

			{/* URL selector */}
			<div className="flex items-center gap-3 mb-6">
				<label className="text-sm text-gray-400 whitespace-nowrap">
					Page URL
				</label>
				{pages.length === 0 ? (
					<p className="text-sm text-gray-500">No tracked pages yet.</p>
				) : (
					<select
						value={selectedUrl}
						onChange={(e) => setSelectedUrl(e.target.value)}
						className="bg-surface border border-border text-gray-100 text-sm rounded-lg px-3 py-2 outline-none focus:border-accent transition-colors cursor-pointer min-w-[300px]"
					>
						{pages.map((page) => (
							<option
								key={page}
								value={page}
							>
								{page}
							</option>
						))}
					</select>
				)}
			</div>

			{error && <p className="text-red-400 text-sm mb-4">{error}</p>}

			{/* Canvas area */}
			<div className="bg-surface border border-border rounded-xl overflow-hidden relative">
				{/* Legend */}
				<div className="flex items-center justify-between px-5 py-3 border-b border-border">
					<span className="text-xs text-gray-400">
						Click density — brighter = more clicks in that area
					</span>
					<div className="flex items-center gap-2">
						<div className="w-16 h-2 rounded-full bg-gradient-to-r from-accent/10 to-accent" />
						<span className="text-xs text-gray-500">low → high</span>
					</div>
				</div>

				{/* Canvas */}
				<div
					className="relative"
					style={{ minHeight: "500px" }}
				>
					{loading && (
						<div className="absolute inset-0 flex items-center justify-center bg-surface/80 z-10">
							<p className="text-sm text-gray-400">Loading clicks…</p>
						</div>
					)}

					{!loading && clicks.length === 0 && selectedUrl && (
						<div className="absolute inset-0 flex items-center justify-center">
							<p className="text-sm text-gray-500">
								No clicks recorded for this page yet.
							</p>
						</div>
					)}

					<canvas
						ref={canvasRef}
						width={1280}
						height={720}
						className="w-full h-auto block"
					/>
				</div>

				{/* Stats bar */}
				{clicks.length > 0 && (
					<div className="flex gap-6 px-5 py-3 border-t border-border bg-surface2">
						<div>
							<p className="text-[11px] text-gray-500 uppercase tracking-wider mb-0.5">
								Total clicks
							</p>
							<p className="text-lg font-semibold">{clicks.length}</p>
						</div>
						<div>
							<p className="text-[11px] text-gray-500 uppercase tracking-wider mb-0.5">
								Unique sessions
							</p>
							<p className="text-lg font-semibold">
								{new Set(clicks.map((c) => c.session_id)).size}
							</p>
						</div>
						<div>
							<p className="text-[11px] text-gray-500 uppercase tracking-wider mb-0.5">
								Avg X
							</p>
							<p className="text-lg font-semibold">
								{Math.round(
									clicks.reduce((s, c) => s + c.x, 0) / clicks.length,
								)}
								px
							</p>
						</div>
						<div>
							<p className="text-[11px] text-gray-500 uppercase tracking-wider mb-0.5">
								Avg Y
							</p>
							<p className="text-lg font-semibold">
								{Math.round(
									clicks.reduce((s, c) => s + c.y, 0) / clicks.length,
								)}
								px
							</p>
						</div>
					</div>
				)}
			</div>
		</div>
	);
}
