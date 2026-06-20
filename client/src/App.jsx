import { Routes, Route, NavLink } from "react-router-dom";
import Sessions from "./pages/Sessions.jsx";
import Heatmap from "./pages/Heatmap.jsx";

export default function App() {
	return (
		<div className="min-h-screen flex flex-col bg-neutral-900">
			{/* Nav */}
			<nav className="sticky top-0 z-50 flex items-center justify-between px-8 h-14 bg-surface max-w-7xl mx-auto w-full">
				<div className="flex items-center gap-2 text-xl font-semibold tracking-tight text-cyan-500">
					<span className="w-2 h-2 rounded-full bg-accent inline-block" />
					Causal Funnel
				</div>
				<div className="flex gap-1">
					<NavLink
						to="/"
						end
						className={({ isActive }) =>
							`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
								isActive
									? "bg-neutral-800 text-cyan-600"
									: "text-neutral-400 hover:text-neutral-100 hover:bg-surface2"
							}`
						}
					>
						Sessions
					</NavLink>
					<NavLink
						to="/heatmap"
						className={({ isActive }) =>
							`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
								isActive
									? "bg-neutral-800 text-cyan-600"
									: "text-neutral-400 hover:text-neutral-100 hover:bg-surface2"
							}`
						}
					>
						Heatmap
					</NavLink>
				</div>
			</nav>

			{/* Page content */}
			<main className="flex-1 max-w-6xl w-full mx-auto px-8 py-8">
				<Routes>
					<Route
						path="/"
						element={<Sessions />}
					/>
					<Route
						path="/heatmap"
						element={<Heatmap />}
					/>
				</Routes>
			</main>
		</div>
	);
}
