
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const TOKEN_KEY = "ember_admin_token";

export function getToken() {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function saveToken(token) {
  sessionStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  sessionStorage.removeItem(TOKEN_KEY);
}

export async function apiRequest(endpoint, options = {}) {
  const token = getToken();

  let response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error(
      "Cannot connect to the API. Check that your backend is running."
    );
  }

  const result = await response.json().catch(() => ({}));

  if (response.status === 401) {
    clearToken();
    window.dispatchEvent(new Event("admin-session-expired"));
    throw new Error("Your session expired. Please log in again.");
  }

  if (!response.ok) {
    throw new Error(result.message || "The request failed.");
  }

  return result;
}
