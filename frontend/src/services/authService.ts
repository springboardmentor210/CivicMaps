import type { ServiceResult, UserProfile } from '../types/civicmaps';

/*
 * Auth Service — Backend Integration Contract
 */

export interface LoginRequest {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface LoginResponse {
  accessToken: string;
  user: UserProfile;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  location: string;
  password: string;
}

export interface RegisterResponse {
  userId: string;
  verificationRequired: boolean;
}

export interface PasswordResetRequest {
  email: string;
}

/**
 * Expected API: POST /api/v1/auth/login
 * Request Body: { email, password, rememberMe }
 * Expected Response: 200 OK -> { accessToken: string, user: UserProfile }
 */
export async function loginUser(payload: LoginRequest): Promise<ServiceResult<LoginResponse>> {
  return {
    status: 'integration_pending',
    message:
      'Backend authentication API is not connected yet. Your credentials passed frontend validation and are ready for POST /api/v1/auth/login.',
    endpointHint: 'POST /api/v1/auth/login',
    payloadPreview: {
      email: payload.email,
      rememberMe: payload.rememberMe,
      passwordLength: payload.password.length,
    },
  };
}

/**
 * Expected API: POST /api/v1/auth/register
 * Request Body: { firstName, lastName, email, location, password }
 * Expected Response: 201 Created -> { userId: string, verificationRequired: boolean }
 */
export async function registerUser(
  payload: RegisterRequest,
): Promise<ServiceResult<RegisterResponse>> {
  return {
    status: 'integration_pending',
    message:
      'Account registration API is not connected yet. All registration fields passed validation and are ready for POST /api/v1/auth/register.',
    endpointHint: 'POST /api/v1/auth/register',
    payloadPreview: {
      firstName: payload.firstName,
      lastName: payload.lastName,
      email: payload.email,
      location: payload.location,
    },
  };
}

/**
 * Expected API: POST /api/v1/auth/forgot-password
 * Request Body: { email }
 * Expected Response: 200 OK -> { sent: boolean }
 */
export async function requestPasswordReset(
  payload: PasswordResetRequest,
): Promise<ServiceResult<{ sent: boolean }>> {
  return {
    status: 'integration_pending',
    message:
      'Password reset email service is not connected yet. The request payload is validated and ready for POST /api/v1/auth/forgot-password.',
    endpointHint: 'POST /api/v1/auth/forgot-password',
    payloadPreview: { email: payload.email },
  };
}

/**
 * Expected API: POST /api/v1/auth/logout
 * Expected Response: 204 No Content
 */
export async function logoutUser(): Promise<ServiceResult<null>> {
  return {
    status: 'integration_pending',
    message: 'Preview session cleared locally. Connect POST /api/v1/auth/logout for token revocation.',
    endpointHint: 'POST /api/v1/auth/logout',
  };
}
