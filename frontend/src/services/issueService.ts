import { SAMPLE_ISSUES } from '../data/sampleIssues';
import type {
  CivicIssue,
  IssueFilterParams,
  IssuePriority,
  ReportIssueInput,
  ServiceResult,
} from '../types/civicmaps';

/**
 * Issue Service — Backend Integration Contract
 * -------------------------------------------
 * Handles community issue queries, user report retrieval, and new issue submission.
 * Ready for backend API wiring; returns explicit integration_pending responses for
 * mutating endpoints until the backend server is connected.
 */

export interface CommunityStats {
  totalIssues: number;
  pendingCount: number;
  inProgressCount: number;
  resolvedCount: number;
}

const PRIORITY_WEIGHT: Record<IssuePriority, number> = {
  'High Priority': 3,
  'Medium Priority': 2,
  'Low Priority': 1,
};

function filterAndSortIssues(issues: CivicIssue[], params?: IssueFilterParams): CivicIssue[] {
  if (!params) return issues;
  const query = (params.search || '').trim().toLowerCase();

  const filtered = issues.filter((issue) => {
    const matchesCategory =
      !params.category || params.category === 'All' || issue.category === params.category;
    const matchesStatus =
      !params.status || params.status === 'All' || issue.status === params.status;
    const matchesPriority =
      !params.priority || params.priority === 'All' || issue.priority === params.priority;
    const matchesQuery =
      !query ||
      issue.title.toLowerCase().includes(query) ||
      issue.description.toLowerCase().includes(query) ||
      issue.location.toLowerCase().includes(query) ||
      issue.category.toLowerCase().includes(query) ||
      issue.priority.toLowerCase().includes(query);

    return matchesCategory && matchesStatus && matchesPriority && matchesQuery;
  });

  const sortBy = params.sortBy || 'newest';
  return [...filtered].sort((a, b) => {
    if (sortBy === 'oldest') {
      return new Date(a.reportedAt).getTime() - new Date(b.reportedAt).getTime();
    }
    if (sortBy === 'priority_high') {
      const diff = (PRIORITY_WEIGHT[b.priority] ?? 0) - (PRIORITY_WEIGHT[a.priority] ?? 0);
      if (diff !== 0) return diff;
    }
    return new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime();
  });
}

/**
 * Expected API: GET /api/v1/issues?search=&category=&status=&priority=&sortBy=
 * Returns ALL community issues across all users (including the current user's reports).
 * Expected Response: 200 OK -> { issues: CivicIssue[] }
 */
export async function getCommunityIssues(
  params?: IssueFilterParams,
  options?: { simulateError?: boolean },
): Promise<ServiceResult<CivicIssue[]>> {
  await new Promise((resolve) => setTimeout(resolve, 140));

  if (options?.simulateError) {
    return {
      status: 'error',
      message: 'Unable to reach the community issues feed. Please check your connection and retry.',
      endpointHint: 'GET /api/v1/issues',
    };
  }

  return {
    status: 'success',
    message: 'Community issues endpoint ready.',
    data: filterAndSortIssues(SAMPLE_ISSUES, params),
    endpointHint: 'GET /api/v1/issues',
  };
}

/**
 * Expected API: GET /api/v1/issues/mine?search=&category=&status=&priority=&sortBy=
 * Returns ONLY issues submitted by the currently authenticated user.
 * Expected Response: 200 OK -> { issues: CivicIssue[] }
 */
export async function getMyReports(
  userId: string,
  params?: IssueFilterParams,
  options?: { simulateError?: boolean },
): Promise<ServiceResult<CivicIssue[]>> {
  await new Promise((resolve) => setTimeout(resolve, 140));

  if (options?.simulateError) {
    return {
      status: 'error',
      message: 'Unable to fetch your submitted reports. Please retry.',
      endpointHint: 'GET /api/v1/issues/mine',
    };
  }

  if (!userId.trim()) {
    return {
      status: 'success',
      message: 'User reports endpoint ready.',
      data: [],
      endpointHint: 'GET /api/v1/issues/mine',
    };
  }

  const userIssues = SAMPLE_ISSUES.filter((issue) => issue.reporterId === userId);
  return {
    status: 'success',
    message: 'User reports endpoint ready.',
    data: filterAndSortIssues(userIssues, params),
    endpointHint: 'GET /api/v1/issues/mine',
  };
}

/**
 * Expected API: GET /api/v1/issues/stats
 * Expected Response: 200 OK -> CommunityStats
 */
export function getCommunityStatsFromPreview(issues: CivicIssue[] = SAMPLE_ISSUES): CommunityStats {
  return {
    totalIssues: issues.length,
    pendingCount: issues.filter((i) => i.status === 'Pending').length,
    inProgressCount: issues.filter((i) => i.status === 'In Progress').length,
    resolvedCount: issues.filter((i) => i.status === 'Resolved').length,
  };
}

/**
 * Expected API: POST /api/v1/issues (multipart/form-data)
 * FormData fields: title, description, category, priority, status ('Pending'), location, lat, lng, image (File, required)
 * Expected Response: 201 Created -> { issue: CivicIssue }
 */
export async function submitIssue(
  input: ReportIssueInput,
): Promise<ServiceResult<{ preparedPayload: Record<string, unknown> }>> {
  await new Promise((resolve) => setTimeout(resolve, 180));

  const preparedPayload = {
    title: input.title.trim(),
    description: input.description.trim(),
    category: input.category,
    priority: input.priority,
    status: 'Pending',
    location: input.location.trim(),
    coordinates: {
      lat: Number(input.coordinates.lat.toFixed(6)),
      lng: Number(input.coordinates.lng.toFixed(6)),
    },
    attachment: {
      name: input.imageFile.name,
      type: input.imageFile.type,
      sizeBytes: input.imageFile.size,
    },
  };

  return {
    status: 'integration_pending',
    message:
      'Issue submission API is not connected yet. Your report has NOT been saved to a database, but the multipart payload (including priority and required damage image) is validated and ready for POST /api/v1/issues.',
    endpointHint: 'POST /api/v1/issues',
    data: { preparedPayload },
    payloadPreview: preparedPayload,
  };
}
