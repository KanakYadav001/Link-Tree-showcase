const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function linkRequest(path, options = {}) {
  const isMultipart = options.body instanceof FormData;
  const response = await fetch(`${API_BASE_URL}/links${path}`, {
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
      data.message || data.error || "Unable to update your links.",
    );
    error.status = response.status;
    throw error;
  }
  return data;
}

export async function getLinks() {
  return linkRequest("/");
}

export async function createLink(payload) {
  const response = await linkRequest("/", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return response.link;
}

export async function updateLink(id, payload) {
  const response = await linkRequest(`/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return response.link;
}

export async function deleteLink(id) {
  return linkRequest(`/${id}`, { method: "DELETE" });
}

export async function reorderLinks(orderedIds) {
  const response = await linkRequest("/reorder", {
    method: "PATCH",
    body: JSON.stringify({ orderedIds }),
  });
  return response.links;
}

export async function uploadLinkThumbnail(id, file) {
  const formData = new FormData();
  formData.append("image", file);
  const response = await linkRequest(`/${id}/thumbnail`, {
    method: "POST",
    body: formData,
  });
  return response.link;
}
