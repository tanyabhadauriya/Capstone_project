const API_BASE = import.meta.env.VITE_API_URL || "";

export async function apiRequest(path, options = {}, token) {
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(!isFormData && options.body !== undefined ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };
  const url = API_BASE ? `${API_BASE.replace(/\/$/, "")}${path}` : path;
  const response = await fetch(url, { ...options, headers, credentials: "include" });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || "Something went wrong.");
    error.status = response.status;
    throw error;
  }
  return data;
}
