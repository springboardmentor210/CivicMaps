export type IssueStatus = 'Open' | 'In Progress' | 'Resolved';

export type IssueCategory =
  | 'Roads & Potholes'
  | 'Street Lighting'
  | 'Waste & Sanitation'
  | 'Water & Drainage'
  | 'Parks & Public Spaces'
  | 'Traffic & Signage';

export interface GeoCoordinates {
  lat: number;
  lng: number;
}

export interface CivicIssue {
  id: string;
  title: string;
  description: string;
  category: IssueCategory;
  location: string;
  coordinates: GeoCoordinates;
  status: IssueStatus;
  reportedAt: string;
  relativeTime: string;
  reporterId: string;
  reporterName: string;
  imageUrl?: string;
  upvotes: number;
  commentsCount: number;
}

export interface NotificationRecord {
  id: string;
  type: 'resolved' | 'comment' | 'review' | 'system';
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  issueId?: string;
}

export interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  location: string;
  role: string;
  avatarInitials: string;
  bio: string;
}

export interface NotificationPreferences {
  emailStatusUpdates: boolean;
  communityAreaAlerts: boolean;
  weeklySummaryDigest: boolean;
  pushNotifications: boolean;
}

export interface ServiceResult<T> {
  status: 'success' | 'integration_pending' | 'error';
  message: string;
  data?: T;
  endpointHint?: string;
  payloadPreview?: unknown;
}

export interface IssueFilterParams {
  search?: string;
  category?: IssueCategory | 'All';
  status?: IssueStatus | 'All';
}

export interface ReportIssueInput {
  title: string;
  description: string;
  category: IssueCategory;
  location: string;
  coordinates: GeoCoordinates;
  imageFile: File | null;
}
