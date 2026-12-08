import type { NotificationRecord, ServiceResult } from '../types/civicmaps';
import { apiRequest } from './api';

interface BackendNotification {
  id: string;
  title: string;
  message: string;
  issueId?: string;
  read: boolean;
  createdAt: string;
}

interface NotificationsApiResponse {
  success: boolean;
  unreadCount: number;
  notifications: BackendNotification[];
}

interface NotificationApiResponse {
  success: boolean;
  notification: BackendNotification;
}

interface MarkAllApiResponse {
  success: boolean;
  updated: number;
}

function mapNotification(
  notification: BackendNotification,
): NotificationRecord {
  return {
    id: notification.id,
    type: 'system',
    title: notification.title,
    message: notification.message,
    timestamp: notification.createdAt,
    isRead: notification.read,
    issueId: notification.issueId,
  };
}

export async function getNotifications(
  unreadOnly = false,
): Promise<ServiceResult<NotificationRecord[]>> {
  try {
    const endpoint = unreadOnly
      ? '/api/notifications?unread=true'
      : '/api/notifications';

    const response =
      await apiRequest<NotificationsApiResponse>(endpoint);

    return {
      status: 'success',
      message: 'Notifications loaded successfully.',
      data: response.notifications.map(mapNotification),
    };
  } catch (error) {
    return {
      status: 'error',
      message:
        error instanceof Error
          ? error.message
          : 'Unable to load notifications.',
    };
  }
}

export async function markNotificationRead(
  notificationId: string,
): Promise<ServiceResult<{ id: string; isRead: boolean }>> {
  try {
    const response = await apiRequest<NotificationApiResponse>(
      `/api/notifications/${notificationId}/read`,
      { method: 'PATCH' },
    );

    return {
      status: 'success',
      message: 'Notification marked as read.',
      data: {
        id: response.notification.id,
        isRead: response.notification.read,
      },
    };
  } catch (error) {
    return {
      status: 'error',
      message:
        error instanceof Error
          ? error.message
          : 'Unable to update notification.',
    };
  }
}

export async function markAllNotificationsRead(): Promise<ServiceResult<null>> {
  try {
    await apiRequest<MarkAllApiResponse>(
      '/api/notifications/read-all',
      { method: 'PATCH' },
    );

    return {
      status: 'success',
      message: 'All notifications marked as read.',
    };
  } catch (error) {
    return {
      status: 'error',
      message:
        error instanceof Error
          ? error.message
          : 'Unable to mark all notifications as read.',
    };
  }
}
