import { SAMPLE_ISSUES } from '../data/sampleIssues';
import type {
  CivicIssue,
  IssueFilterParams,
  ReportIssueInput,
  ServiceResult,
} from '../types/civicmaps';

/**
 * Issue Service — Backend Integration Contract
 * -------------------------------------------
 * Handles community issue queries, user report retrieval, and new issue submission.
 * Currently serves local preview records from src/data/sampleIssues.ts and returns
 * explicit integration_pending responses for mutating endpoints.
 */

export interface CommunityStats {
  totalIssues: number;
  openCount: number;
  inProgressCount: number;
  resolvedCount: number;
}

function filterIssues(issues: CivicIssue[], params?: IssueFilterParams): CivicIssue[] {
  if (!params) return issues;
  const query = (params.search || '').trim().toLowerCase();

  return issues.filter((issue) => {
    const matchesCategory =
      !params.category || params.category === 'All' || issue.category === params.category;
    const matchesStatus =
      !params.status || params.status === 'All' || issue.status === params.status;
    const matchesQuery =
      !query ||
      issue.title.toLowerCase().includes(query) ||
      issue.description.toLowerCase().includes(query) ||
      issue.location.toLowerCase().includes(query) ||
      issue.category.toLowerCase().includes(query);

    return matchesCategory && matchesStatus && matchesQuery;
  });
}

/**
 * Expected API: GET /api/v1/issues?search=&category=&status=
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
    message: 'Loaded local development preview issues.',
    data: filterIssues(SAMPLE_ISSUES, params),
    endpointHint: 'GET /api/v1/issues',
  };
}

/**
 * Expected API: GET /api/v1/issues/mine?search=&category=&status=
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

  const userIssues = SAMPLE_ISSUES.filter((issue) => issue.reporterId === userId);
  return {
    status: 'success',
    message: 'Loaded local development preview user reports.',
    data: filterIssues(userIssues, params),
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
    openCount: issues.filter((i) => i.status === 'Open').length,
    inProgressCount: issues.filter((i) => i.status === 'In Progress').length,
    resolvedCount: issues.filter((i) => i.status === 'Resolved').length,
  };
}

/**
 * Expected API: POST /api/v1/issues (multipart/form-data)
 * FormData fields: title, description, category, location, lat, lng, image (File | optional)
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
    location: input.location.trim(),
    coordinates: {
      lat: Number(input.coordinates.lat.toFixed(6)),
      lng: Number(input.coordinates.lng.toFixed(6)),
    },
    attachment: input.imageFile
      ? {
          name: input.imageFile.name,
          type: input.imageFile.type,
          sizeBytes: input.imageFile.size,
        }
      : null,
  };

  return {
    status: 'integration_pending',
    message:
      'Issue submission API is not connected yet. Your report has NOT been saved to a database, but the multipart payload is validated and ready for POST /api/v1/issues.',
    endpointHint: 'POST /api/v1/issues',
    data: { preparedPayload },
    payloadPreview: preparedPayload,
  };
}
