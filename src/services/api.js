// ---------------------------------------------------------------------------
// Central Axios instance.
//
// Base URL resolution order:
//   1. VITE_API_URL (e.g. "http://localhost:4000" for a deployed API)
//   2. "/api" – proxied by Vite (dev + preview) to http://localhost:4000
//
// Every request in the app goes through this instance so that timeouts,
// headers and error normalisation are handled in exactly one place.
// ---------------------------------------------------------------------------

import axios from 'axios';

export const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');

/** Normalised error thrown by every service function. */
export class ApiError extends Error {
  constructor(message, { status = null, code = null, details = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const NETWORK_MESSAGES = {
  ERR_NETWORK:
    'Cannot reach the Campus Flow API. Make sure the JSON Server is running on port 4000 (npm run api).',
  ECONNABORTED: 'The request took too long. Check that the API server is running, then try again.',
  ERR_CANCELED: 'The request was cancelled.',
};

function toApiError(error) {
  if (error instanceof ApiError) return error;

  const status = error?.response?.status ?? null;
  const code = error?.code ?? null;
  const serverMessage = error?.response?.data?.message ?? error?.response?.data?.error ?? null;

  let message;
  if (code && NETWORK_MESSAGES[code]) {
    message = NETWORK_MESSAGES[code];
  } else if (!error?.response) {
    message = 'Network error. Check your connection and that the API server is running.';
  } else if (status === 404) {
    message = 'The requested item could not be found. It may have been removed already.';
  } else if (status === 409) {
    message = 'That change conflicts with an existing record.';
  } else if (status >= 500) {
    message = 'The API server ran into a problem. Please try again in a moment.';
  } else if (typeof serverMessage === 'string' && serverMessage.trim()) {
    message = serverMessage;
  } else {
    message = `The request failed with status ${status}.`;
  }

  return new ApiError(message, { status, code, details: error?.response?.data ?? null });
}

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
});

// Request: reserved for future auth headers – kept as a single extension point.
api.interceptors.request.use((config) => config);

// Response: unwrap data and convert every failure into a friendly ApiError.
api.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(toApiError(error)),
);

export default api;
