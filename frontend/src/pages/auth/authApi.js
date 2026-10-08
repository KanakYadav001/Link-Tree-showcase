const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export async function submitAuthRequest(path, payload) {
  const response = await fetch(`${API_BASE_URL}/auth/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      data.message || data.error || "Something went wrong. Please try again.",
    );
  }

  return data;
}

export async function submitAdminAuthRequest(path, payload = {}) {
  const response = await fetch(`${API_BASE_URL}/admin/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(
      data.message || data.error || "Something went wrong. Please try again.",
    );
    error.status = response.status;
    throw error;
  }

  return data;
}

export function getGoogleAuthUrl() {
  return `${API_BASE_URL}/auth/google`;
}
