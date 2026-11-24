import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { SAMPLE_NOTIFICATIONS } from '../data/sampleNotifications';
import { SAMPLE_USER_PREFERENCES, SAMPLE_USER_PROFILE } from '../data/sampleUser';
import {
  markAllNotificationsRead as markAllService,
  markNotificationRead as markOneService,
} from '../services/notificationService';
import type {
  NotificationPreferences,
  NotificationRecord,
  UserProfile,
} from '../types/civicmaps';

interface CivicSessionContextValue {
  user: UserProfile;
  preferences: NotificationPreferences;
  notifications: NotificationRecord[];
  unreadCount: number;
  globalSearch: string;
  setGlobalSearch: (value: string) => void;
  toggleNotificationRead: (id: string) => Promise<string>;
  markAllRead: () => Promise<string>;
  updateLocalPreviewProfile: (next: UserProfile) => void;
  updateLocalPreviewPreferences: (next: NotificationPreferences) => void;
}

const CivicSessionContext = createContext<CivicSessionContextValue | null>(null);

export function CivicSessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile>(SAMPLE_USER_PROFILE);
  const [preferences, setPreferences] = useState<NotificationPreferences>(SAMPLE_USER_PREFERENCES);
  const [notifications, setNotifications] = useState<NotificationRecord[]>(SAMPLE_NOTIFICATIONS);
  const [globalSearch, setGlobalSearch] = useState('');

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications],
  );

  const toggleNotificationRead = async (id: string) => {
    const target = notifications.find((n) => n.id === id);
    const nextRead = target ? !target.isRead : true;
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isRead: nextRead } : item)),
    );
    const res = await markOneService(id, nextRead);
    return res.message;
  };

  const markAllRead = async () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
    const res = await markAllService();
    return res.message;
  };

  const value: CivicSessionContextValue = {
    user,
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

  return <CivicSessionContext.Provider value={value}>{children}</CivicSessionContext.Provider>;
}

export function useCivicSession(): CivicSessionContextValue {
  const ctx = useContext(CivicSessionContext);
  if (!ctx) {
    throw new Error('useCivicSession must be used inside CivicSessionProvider');
  }
  return ctx;
}
