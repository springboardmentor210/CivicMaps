import { SAMPLE_NOTIFICATIONS } from '../data/sampleNotifications';
import type { NotificationRecord, ServiceResult } from '../types/civicmaps';

/**
 * Notification Service — Backend Integration Contract
 * --------------------------------------------------
 * Handles notification retrieval and read/unread state synchronization.
 */

/**
 * Expected API: GET /api/v1/notifications
 * Expected Response: 200 OK -> { notifications: NotificationRecord[] }
 */
export async function getNotifications(): Promise<ServiceResult<NotificationRecord[]>> {
  await new Promise((resolve) => setTimeout(resolve, 100));

  return {
    status: 'success',
    message: 'Loaded local development preview notifications.',
    data: SAMPLE_NOTIFICATIONS,
    endpointHint: 'GET /api/v1/notifications',
  };
}

/**
 * Expected API: PATCH /api/v1/notifications/:id
 * Request Body: { isRead: boolean }
 * Expected Response: 200 OK -> { notification: NotificationRecord }
 */
export async function markNotificationRead(
  notificationId: string,
  isRead: boolean,
): Promise<ServiceResult<{ id: string; isRead: boolean }>> {
  return {
    status: 'integration_pending',
    message: `Updated in local preview only. Connect PATCH /api/v1/notifications/${notificationId} to persist read status.`,
    endpointHint: `PATCH /api/v1/notifications/${notificationId}`,
    data: { id: notificationId, isRead },
  };
}

/**
 * Expected API: POST /api/v1/notifications/mark-all-read
 * Expected Response: 200 OK -> { updatedCount: number }
 */
export async function markAllNotificationsRead(): Promise<ServiceResult<null>> {
  return {
    status: 'integration_pending',
    message:
      'Marked read in local preview only. Connect POST /api/v1/notifications/mark-all-read for server persistence.',
    endpointHint: 'POST /api/v1/notifications/mark-all-read',
  };
}
