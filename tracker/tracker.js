(function () {
	"use strict";
	const API_URL = "http://localhost:4000/api/events";

	// Session ID : Reuse existing session or create a new one
	function getSessionId() {
		let sessionId = localStorage.getItem("cf_session_id");
		if (!sessionId) {
			sessionId = generateUUID();
			localStorage.setItem("cf_session_id", sessionId);
		}
		return sessionId;
	}

	// UUID generator: Uses crypto.randomUUID if available, falls back to manual
	function generateUUID() {
		if (typeof crypto !== "undefined" && crypto.randomUUID) {
			return crypto.randomUUID();
		}
		// Fallback for older browsers
		return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(
			/[xy]/g,
			function (c) {
				const r = (Math.random() * 16) | 0;
				const v = c === "x" ? r : (r & 0x3) | 0x8;
				return v.toString(16);
			},
		);
	}

	// Send event: Builds the payload and POSTs it to the backend
	function sendEvent(eventType, extras = {}) {
		const payload = {
			session_id: getSessionId(),
			event_type: eventType,
			page_url: window.location.href,
			timestamp: new Date().toISOString(),
			...extras,
		};

		// Use sendBeacon if available — it survives page unload
		// Fall back to fetch for older browsers
		fetch(API_URL, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(payload),
			keepalive: true,
		})
			.then((res) => {
				console.log("Status:", res.status);
				return res.text();
			})
			.then((data) => console.log(data))
			.catch((err) => {
				console.error(err);
			});
	}

	// Track page_view: Fires once when the DOM is ready
	function trackPageView() {
		sendEvent("page_view");
	}

	// Track clicks: Listens on the whole document, captures x/y of every click
	function trackClicks() {
		document.addEventListener("click", function (e) {
			sendEvent("click", {
				x: Math.round(e.clientX),
				y: Math.round(e.clientY),
			});
		});
	}

	function init() {
		// Fire page_view immediately if DOM is ready, else wait
		if (document.readyState === "loading") {
			document.addEventListener("DOMContentLoaded", trackPageView);
		} else {
			trackPageView();
		}

		trackClicks();
	}

	init();
})();
