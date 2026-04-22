import { clearSession, getStoredToken } from "@/lib/auth";

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim() || "/api";
export const API_BASE_URL = rawBaseUrl.endsWith("/")
	? rawBaseUrl.slice(0, -1)
	: rawBaseUrl;

const buildUrl = (path) => `${API_BASE_URL}${path}`;

export const api = {
	health: buildUrl("/health"),
	login: buildUrl("/auth/login"),
	signup: buildUrl("/auth/signup"),
	forgotPassword: buildUrl("/auth/forgot-password"),
	clients: buildUrl("/clients"),
	clientById: (id) => buildUrl(`/clients/${id}`),
	photos: buildUrl("/photos"),
	uploadPhoto: buildUrl("/photos"),
	photoById: (id) => buildUrl(`/photos/${id}`),
	adminStats: buildUrl("/admin/stats"),
	staff: buildUrl("/admin/staff"),
	staffCandidates: buildUrl("/admin/staff/candidates"),
	staffRole: (id) => buildUrl(`/admin/staff/${id}/role`),
	userProfile: buildUrl("/user/profile"),
	userAvatar: buildUrl("/user/profile/avatar"),
	userPassword: buildUrl("/user/password"),
	memberships: buildUrl("/memberships"),
	membershipByUser: (id) => buildUrl(`/memberships/${id}`)
};

async function parseResponse(response) {
	const contentType = response.headers.get("content-type") || "";

	if (!contentType.includes("application/json")) {
		return null;
	}

	return response.json();
}

function buildHeaders(headers = {}, includeJsonHeader = true) {
	const token = getStoredToken();

	return {
		...(includeJsonHeader ? { "Content-Type": "application/json" } : {}),
		...(token ? { Authorization: `Bearer ${token}` } : {}),
		...headers
	};
}

function handleUnauthorized(response) {
	if (response.status !== 401 || typeof window === "undefined") {
		return;
	}

	clearSession();

	if (!window.location.pathname.startsWith("/login")) {
		window.location.replace("/login");
	}
}

export async function fetchApi(url, options = {}) {
	try {
		const response = await fetch(url, {
			...options,
			headers: buildHeaders(options.headers)
		});
		const data = await parseResponse(response);

		if (!response.ok) {
			handleUnauthorized(response);
			return {
				success: false,
				error: data?.message || "Something went wrong",
				status: response.status
			};
		}

		return {
			success: true,
			data
		};
	} catch (error) {
		console.error("API Error:", error);
		return {
			success: false,
			error: "Network error. Please try again."
		};
	}
}

export async function uploadFile(url, formData, options = {}) {
	try {
		const response = await fetch(url, {
			method: options.method || "POST",
			body: formData,
			headers: buildHeaders(options.headers, false)
		});
		const data = await parseResponse(response);

		if (!response.ok) {
			handleUnauthorized(response);
			return {
				success: false,
				error: data?.message || "Upload failed",
				status: response.status
			};
		}

		return {
			success: true,
			data
		};
	} catch (error) {
		console.error("Upload Error:", error);
		return {
			success: false,
			error: "Network error. Please try again."
		};
	}
}
