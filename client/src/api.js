import axios from 'axios';

const apiUrl = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/+$/, '');

export const api = axios.create({ baseURL: apiUrl });

api.interceptors.request.use((config) => {
  try {
    const session = JSON.parse(localStorage.getItem('openshelf-auth') ?? 'null');
    if (session?.accessToken) {
      config.headers.Authorization = `Bearer ${session.accessToken}`;
    }
  } catch {
    // Ignore a malformed local session; public API requests can still proceed.
  }
  return config;
});

export function getApiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!axios.isAxiosError(error)) return fallback;

  const message = error.response?.data?.message;
  if (Array.isArray(message)) return message.join(' ');
  if (typeof message === 'string') return message;
  if (error.code === 'ERR_NETWORK') {
    return `Could not reach the library API at ${apiUrl}. Check that the Nest server is running.`;
  }
  return fallback;
}
