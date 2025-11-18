const DEFAULT_PROD_API = 'https://flightappnjcu-backend.onrender.com/api';
const DEFAULT_DEV_API = 'http://localhost:4000/api';

const API_BASE = import.meta?.env?.VITE_API_BASE
	|| (import.meta?.env?.DEV ? DEFAULT_DEV_API : DEFAULT_PROD_API);

export function getAuthHeaders() {
	const token = localStorage.getItem('token');
	return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function apiGet(path) {
	const res = await fetch(`${API_BASE}${path}`, { headers: { 'Content-Type': 'application/json', ...getAuthHeaders() } });
	if (!res.ok) throw new Error(await res.text());
	return res.json();
}

export async function apiPost(path, body) {
	const res = await fetch(`${API_BASE}${path}`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
		body: JSON.stringify(body),
	});
	if (!res.ok) throw new Error(await res.text());
	return res.json();
}

export async function apiDelete(path) {
	const res = await fetch(`${API_BASE}${path}`, {
		method: 'DELETE',
		headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
	});
	if (res.status === 204) return null;
	if (!res.ok) throw new Error(await res.text());
	return res.json();
}


