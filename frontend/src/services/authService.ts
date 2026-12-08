
import type { ServiceResult, UserProfile } from '../types/civicmaps';
import { apiRequest, saveAuthToken, clearAuthToken } from './api';

export interface LoginRequest {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  location: string;
  password: string;
}

export interface PasswordResetRequest {
  email: string;
}

interface BackendUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  location: string;
  role: string;
}

interface AuthApiResponse {
  success: boolean;
  message: string;
  token: string;
  user: BackendUser;
}

export interface LoginResponse {
  token: string;
  user: UserProfile;
}

export interface RegisterResponse {
  token: string;
  user: UserProfile;
}

interface PasswordResetApiResponse {
  success: boolean;
  message: string;
}

function mapBackendUser(user: BackendUser): UserProfile {
  const firstInitial = user.firstName?.charAt(0) || '';
  const lastInitial = user.lastName?.charAt(0) || '';

  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    location: user.location,
    role: user.role,
    avatarInitials: `${firstInitial}${lastInitial}`.toUpperCase(),
    bio: '',
  };
}

export async function loginUser(
  payload: LoginRequest,
): Promise<ServiceResult<LoginResponse>> {
  try {
    const response = await apiRequest<AuthApiResponse>('/api/auth/login', {
      method: 'POST',
      auth: false,
      body: JSON.stringify({
        email: payload.email,
        password: payload.password,
      }),
    });

    saveAuthToken(response.token, payload.rememberMe);

    return {
      status: 'success',
      message: response.message,
      data: {
        token: response.token,
        user: mapBackendUser(response.user),
      },
    };
  } catch (error) {
    return {
      status: 'error',
      message: error instanceof Error ? error.message : 'Unable to sign in.',
    };
  }
}

export async function registerUser(
  payload: RegisterRequest,
): Promise<ServiceResult<RegisterResponse>> {
  try {
    const response = await apiRequest<AuthApiResponse>('/api/auth/signup', {
      method: 'POST',
      auth: false,
      body: JSON.stringify(payload),
    });

    saveAuthToken(response.token, false);

    return {
      status: 'success',
      message: response.message,
      data: {
        token: response.token,
        user: mapBackendUser(response.user),
      },
    };
  } catch (error) {
    return {
      status: 'error',
      message: error instanceof Error ? error.message : 'Unable to create your account.',
    };
  }
}

export async function requestPasswordReset(
  payload: PasswordResetRequest,
): Promise<ServiceResult<{ sent: boolean }>> {
  try {
    const response = await apiRequest<PasswordResetApiResponse>(
      '/api/auth/forgot-password',
      {
        method: 'POST',
        auth: false,
        body: JSON.stringify(payload),
      },
    );

    return {
      status: 'success',
      message: response.message,
      data: { sent: true },
    };
  } catch (error) {
    return {
      status: 'error',
      message: error instanceof Error ? error.message : 'Unable to request a password reset.',
    };
  }
}

export async function logoutUser(): Promise<ServiceResult<null>> {
  clearAuthToken();

  return {
    status: 'success',
    message: 'You have been signed out.',
  };
}
