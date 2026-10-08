const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function profileRequest(path, options = {}) {
  const isMultipart = options.body instanceof FormData;
  const response = await fetch(`${API_BASE_URL}/profile${path}`, {
    credentials: "include",
    ...options,
    headers: {
      ...(isMultipart ? {} : { "Content-Type": "application/json" }),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(
      data.message || data.error || "Unable to update your profile.",
    );
    error.status = response.status;
    throw error;
  }
  return data;
}

export function getProfile() {
  return profileRequest("/");
}

export function updateProfile(payload) {
  return profileRequest("/", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function uploadProfileMedia(kind, file) {
  const formData = new FormData();
  formData.append("image", file);

  return profileRequest(`/media/${kind}`, {
    method: "POST",
    body: formData,
  });
}
