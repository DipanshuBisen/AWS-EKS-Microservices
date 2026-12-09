const rawBaseUrl = import.meta.env?.VITE_API_BASE_URL ?? 'http://localhost:5050';

export const ENV = {
  API_BASE_URL: rawBaseUrl.replace(/\/+$/, ''),
} as const;
