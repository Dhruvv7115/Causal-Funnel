const BASE = "http://localhost:4000/api";

async function request(path) {
	const res = await fetch(`${BASE}${path}`);
	if (!res.ok) {
		const err = await res.json().catch(() => ({}));
		throw new Error(err.error || `Request failed: ${res.status}`);
	}
	return res.json();
}

export const api = {
	getSessions: () => request("/sessions"),
	getSessionEvents: (id) => request(`/sessions/${encodeURIComponent(id)}`),
	getHeatmap: (url) => request(`/heatmap?url=${encodeURIComponent(url)}`),
	getPages: () => request("/heatmap/pages"),
};
