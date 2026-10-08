import { API_BASE_URL } from "@/lib/apiConfig";

export async function submitAuthRequest(path, payload) {
  const token = typeof localStorage !== 'undefined' ? localStorage.getItem('token') : null;
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const response = await fetch(`${API_BASE_URL}/auth/${path}`, {
    method: "POST",
    headers,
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
  const adminToken = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('adminToken') : null;
  const headers = {
    "Content-Type": "application/json",
    ...(adminToken ? { Authorization: `Bearer ${adminToken}`, "x-admin-token": adminToken } : {}),
  };

  const response = await fetch(`${API_BASE_URL}/admin/${path}`, {
    method: "POST",
    headers,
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
