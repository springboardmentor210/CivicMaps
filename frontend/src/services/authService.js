import { apiRequest } from "./apiClient";

export function signInRequest(credentials) {
  return apiRequest("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
}

export function signUpRequest(account) {
  return apiRequest("/api/auth/signup", {
    method: "POST",
    body: JSON.stringify(account),
  });
}

// These reset endpoints are the frontend contract; matching backend routes are not present yet.
export function requestPasswordReset(email) {
  return apiRequest("/api/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export function verifyPasswordResetCode({ email, code }) {
  return apiRequest("/api/auth/verify-reset-code", {
    method: "POST",
    body: JSON.stringify({ email, code }),
  });
}

export function resetPassword({ resetToken, password }) {
  return apiRequest("/api/auth/reset-password", {
    method: "POST",
    body: JSON.stringify({ resetToken, password }),
  });
}
