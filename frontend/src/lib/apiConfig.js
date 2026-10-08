const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();

// Use the deployed backend by default; local development can override this with VITE_API_URL.
export const API_BASE_URL =
  configuredApiUrl || "https://link-tree-showcase.onrender.com/api";
