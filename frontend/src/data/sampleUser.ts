import type { NotificationPreferences, UserProfile } from '../types/civicmaps';

/**
 * Initial empty user profile and default preferences for CivicMaps.
 * Live user data will be loaded from the backend API via src/services/userService.ts.
 */
export const SAMPLE_USER_PROFILE: UserProfile = {
  id: '',
  firstName: '',
  lastName: '',
  email: '',
  location: '',
  role: '',
  avatarInitials: '',
  bio: '',
};

export const SAMPLE_USER_PREFERENCES: NotificationPreferences = {
  emailStatusUpdates: false,
  communityAreaAlerts: false,
  weeklySummaryDigest: false,
  pushNotifications: false,
};
