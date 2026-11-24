import type { CivicIssue, IssueCategory, IssueStatus } from '../types/civicmaps';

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

export const ISSUE_STATUSES: IssueStatus[] = ['Open', 'In Progress', 'Resolved'];

export const DEFAULT_MAP_CENTER = {
  lat: 20.349,
  lng: 85.8189,
};

export const SAMPLE_ISSUES: CivicIssue[] = [];
