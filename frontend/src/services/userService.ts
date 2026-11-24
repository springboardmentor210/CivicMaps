import { SAMPLE_USER_PREFERENCES, SAMPLE_USER_PROFILE } from '../data/sampleUser';
import type {
  NotificationPreferences,
  ServiceResult,
  UserProfile,
} from '../types/civicmaps';

/**
 * User & Support Service — Backend Integration Contract
 * ----------------------------------------------------
 * Handles profile settings, notification preferences, and support tickets.
 */

export interface SupportRequestInput {
  subject: string;
  category: string;
  message: string;
}

/**
 * Expected API: GET /api/v1/users/me
 * Expected Response: 200 OK -> { profile: UserProfile, preferences: NotificationPreferences }
 */
export async function getCurrentUser(): Promise<
  ServiceResult<{ profile: UserProfile; preferences: NotificationPreferences }>
> {
  return {
    status: 'success',
    message: 'Loaded local development preview profile.',
    data: {
      profile: SAMPLE_USER_PROFILE,
      preferences: SAMPLE_USER_PREFERENCES,
    },
    endpointHint: 'GET /api/v1/users/me',
  };
}

/**
 * Expected API: PATCH /api/v1/users/me
 * Request Body: Partial<UserProfile>
 * Expected Response: 200 OK -> { profile: UserProfile }
 */
export async function updateUserProfile(
  profile: UserProfile,
): Promise<ServiceResult<UserProfile>> {
  await new Promise((resolve) => setTimeout(resolve, 140));

  return {
    status: 'integration_pending',
    message:
      'Profile update API is not connected yet. Changes are validated and ready for PATCH /api/v1/users/me.',
    endpointHint: 'PATCH /api/v1/users/me',
    payloadPreview: profile,
  };
}

/**
 * Expected API: PUT /api/v1/users/me/preferences
 * Request Body: NotificationPreferences
 * Expected Response: 200 OK -> { preferences: NotificationPreferences }
 */
export async function updateUserPreferences(
  preferences: NotificationPreferences,
): Promise<ServiceResult<NotificationPreferences>> {
  return {
    status: 'integration_pending',
    message:
      'Preference sync API is not connected yet. Settings are staged for PUT /api/v1/users/me/preferences.',
    endpointHint: 'PUT /api/v1/users/me/preferences',
    payloadPreview: preferences,
  };
}

/**
 * Expected API: POST /api/v1/support/tickets
 * Request Body: { subject, category, message }
 * Expected Response: 201 Created -> { ticketId: string }
 */
export async function submitSupportRequest(
  payload: SupportRequestInput,
): Promise<ServiceResult<{ ticketId: string }>> {
  await new Promise((resolve) => setTimeout(resolve, 140));

  return {
    status: 'integration_pending',
    message:
      'Support ticket API is not connected yet. Your inquiry is validated and ready for POST /api/v1/support/tickets.',
    endpointHint: 'POST /api/v1/support/tickets',
    payloadPreview: payload,
  };
}
