
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import {
  SAMPLE_USER_PREFERENCES,
  SAMPLE_USER_PROFILE,
} from '../data/sampleUser';

import {
  getNotifications,
  markAllNotificationsRead as markAllService,
  markNotificationRead as markOneService,
} from '../services/notificationService';

import {
  apiRequest,
  getAuthToken,
  clearAuthToken,
} from '../services/api';

import type {
  NotificationPreferences,
  NotificationRecord,
  UserProfile,
} from '../types/civicmaps';

interface BackendUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  location: string;
  role: string;
}

interface CurrentUserResponse {
  success: boolean;
  user: BackendUser;
}

interface CivicSessionContextValue {
  user: UserProfile;
  isAuthenticated: boolean;
  authLoading: boolean;
  setAuthenticatedSession: (user: UserProfile) => void;
  clearAuthenticatedSession: () => void;

  preferences: NotificationPreferences;
  notifications: NotificationRecord[];
  unreadCount: number;
  globalSearch: string;
  setGlobalSearch: (value: string) => void;

  toggleNotificationRead: (id: string) => Promise<string>;
  markAllRead: () => Promise<string>;

  updateLocalPreviewProfile: (next: UserProfile) => void;
  updateLocalPreviewPreferences: (
    next: NotificationPreferences,
  ) => void;
}

const CivicSessionContext =
  createContext<CivicSessionContextValue | null>(null);

function mapBackendUser(user: BackendUser): UserProfile {
  return {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    location: user.location,
    role: user.role,
    avatarInitials: `${user.firstName?.charAt(0) || ''}${user.lastName?.charAt(0) || ''}`.toUpperCase(),
    bio: '',
  };
}

export function CivicSessionProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [user, setUser] = useState<UserProfile>(SAMPLE_USER_PROFILE);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  const [preferences, setPreferences] =
    useState<NotificationPreferences>(SAMPLE_USER_PREFERENCES);

  const [notifications, setNotifications] =
    useState<NotificationRecord[]>([]);

  const [globalSearch, setGlobalSearch] = useState('');

  // Restore the authenticated user when the application loads.
  useEffect(() => {
    const restoreSession = async () => {
      const token = getAuthToken();

      if (!token) {
        setAuthLoading(false);
        return;
      }

      try {
        const response =
          await apiRequest<CurrentUserResponse>('/api/auth/me');

        setUser(mapBackendUser(response.user));
        setIsAuthenticated(true);
      } catch {
        clearAuthToken();
        setIsAuthenticated(false);
        setUser(SAMPLE_USER_PROFILE);
      } finally {
        setAuthLoading(false);
      }
    };

    void restoreSession();
  }, []);

  // Load notifications after authentication is restored or established.
  useEffect(() => {
    if (!isAuthenticated) {
      setNotifications([]);
      return;
    }

    let isActive = true;

    const loadNotifications = async () => {
      const response = await getNotifications();

      if (
        isActive &&
        response.status === 'success' &&
        response.data
      ) {
        setNotifications(response.data);
      }
    };

    void loadNotifications();

    return () => {
      isActive = false;
    };
  }, [isAuthenticated]);

  // Store the authenticated user after login or registration.
  const setAuthenticatedSession = (authenticatedUser: UserProfile) => {
    setUser(authenticatedUser);
    setIsAuthenticated(true);
  };

  // Clear the authentication session during logout.
  const clearAuthenticatedSession = () => {
    clearAuthToken();
    setUser(SAMPLE_USER_PROFILE);
    setIsAuthenticated(false);
  };

  // Calculate unread notifications.
  const unreadCount = useMemo(
    () =>
      notifications.filter((notification) => !notification.isRead)
        .length,
    [notifications],
  );

  // Mark one notification as read.
  const toggleNotificationRead = async (id: string) => {
    const target = notifications.find(
      (notification) => notification.id === id,
    );

    if (!target || target.isRead) {
      return 'Notification is already read.';
    }

    const response = await markOneService(id);

    if (response.status === 'success') {
      setNotifications((previous) =>
        previous.map((item) =>
          item.id === id ? { ...item, isRead: true } : item,
        ),
      );
    }

    return response.message;
  };

  // Mark all notifications as read.
  const markAllRead = async () => {
    const response = await markAllService();

    if (response.status === 'success') {
      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          isRead: true,
        })),
      );
    }

    return response.message;
  };

  const value: CivicSessionContextValue = {
    user,
    isAuthenticated,
    authLoading,
    setAuthenticatedSession,
    clearAuthenticatedSession,

    preferences,
    notifications,
    unreadCount,
    globalSearch,
    setGlobalSearch,

    toggleNotificationRead,
    markAllRead,

    updateLocalPreviewProfile: setUser,
    updateLocalPreviewPreferences: setPreferences,
  };

  return (
    <CivicSessionContext.Provider value={value}>
      {children}
    </CivicSessionContext.Provider>
  );
}

export function useCivicSession(): CivicSessionContextValue {
  const context = useContext(CivicSessionContext);

  if (!context) {
    throw new Error(
      'useCivicSession must be used inside CivicSessionProvider',
    );
  }

  return context;
}
