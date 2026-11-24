import type { NotificationRecord } from '../types/civicmaps';

/**
 * Initial empty notification list for CivicMaps.
 * Live notifications will be loaded from the backend API via src/services/notificationService.ts.
 */
export const SAMPLE_NOTIFICATIONS: NotificationRecord[] = [];
