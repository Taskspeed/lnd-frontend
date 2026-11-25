// src/utils/extractError.js
export function extractError(e) {
  const data = e?.response?.data;

  if (data?.errors) {
    const first = Object.values(data.errors)[0];
    if (Array.isArray(first) && first.length) return first[0];
  }

  return data?.message || e?.message || "Request failed.";
}