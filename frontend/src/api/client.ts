import axios from 'axios';
import type { ApiErrorPayload } from '../types';

export const TOKEN_KEY = 'eventhub_token';
export const USER_KEY = 'eventhub_user';
export const UNAUTHORIZED_EVENT = 'eventhub:unauthorized';

const baseURL = import.meta.env.VITE_API_URL || '/api';

export const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15_000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const hadToken = Boolean(localStorage.getItem(TOKEN_KEY));
      const isAuthAttempt = error.config?.url?.includes('/auth/');
      if (hadToken && !isAuthAttempt) {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
      }
    }
    return Promise.reject(error);
  },
);

export const getApiErrorMessage = (
  error: unknown,
  fallback = 'Something went wrong. Please try again.',
): string => {
  if (axios.isAxiosError<ApiErrorPayload>(error)) {
    const firstFieldError = error.response?.data?.errors?.[0]?.message;
    return (
      firstFieldError ||
      error.response?.data?.message ||
      (error.code === 'ERR_NETWORK'
        ? 'Cannot reach the API server. Make sure the backend is running.'
        : fallback)
    );
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
};
