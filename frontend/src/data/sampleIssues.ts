
import type {
  CivicIssue,
  IssueCategory,
  IssuePriority,
  IssueStatus,
} from '../types/civicmaps';

/**
 * Issue domain constants and initial empty state for CivicMaps.
 * Live records will be loaded from the backend API via src/services/issueService.ts.
 */

export const ISSUE_CATEGORIES: IssueCategory[] = [
  'Roads & Potholes',
  'Street Lighting',
  'Waste & Sanitation',
  'Water & Drainage',
  'Parks & Public Spaces',
  'Traffic & Signage',
];

export const ISSUE_PRIORITIES: IssuePriority[] = [
  'Low Priority',
  'Medium Priority',
  'High Priority',
];

export const ISSUE_STATUSES: IssueStatus[] = ['Pending', 'In Progress', 'Resolved'];

export const DEFAULT_MAP_CENTER = {
  lat: 20.349,
  lng: 85.8189,
};

export const SAMPLE_ISSUES: CivicIssue[] = [];
