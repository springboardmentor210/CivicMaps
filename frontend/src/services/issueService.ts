
import { apiRequest } from './api';
import type {
  CivicIssue,
  IssueFilterParams,
  IssuePriority,
  ReportIssueInput,
  ServiceResult,
} from '../types/civicmaps';

export interface CommunityStats {
  totalIssues: number;
  pendingCount: number;
  inProgressCount: number;
  resolvedCount: number;
}

interface BackendIssue {
  id: string;
  title: string;
  description: string;
  category: string;
  status: string;
  location?: string;
  address?: string;
  latitude: number;
  longitude: number;
  images?: Array<string | { url?: string }>;
  createdAt: string;
  reporter?: {
    id?: string;
    firstName?: string;
    lastName?: string;
    name?: string;
  };
  isOwner?: boolean;
}

interface ReportsResponse {
  success: boolean;
  count?: number;
  reports: BackendIssue[];
}

function getRelativeTime(dateString: string): string {
  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable';
  }

  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);

  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;

  return date.toLocaleDateString();
}

function mapBackendIssue(issue: BackendIssue): CivicIssue {
  const reporterName =
    issue.reporter?.name ||
    [issue.reporter?.firstName, issue.reporter?.lastName]
      .filter(Boolean)
      .join(' ') ||
    undefined;

  const firstImage = issue.images?.[0];

  const imageUrl =
    typeof firstImage === 'string' ? firstImage : firstImage?.url;

  const validStatuses = [
    'Pending',
    'In Review',
    'In Progress',
    'Resolved',
  ] as const;

  const status = validStatuses.includes(
    issue.status as (typeof validStatuses)[number],
  )
    ? (issue.status as CivicIssue['status'])
    : 'Pending';

  return {
    id: issue.id,
    title: issue.title,
    description: issue.description,
    category: issue.category as CivicIssue['category'],
    location: issue.address || issue.location || 'Location unavailable',
    coordinates: {
      lat: Number(issue.latitude),
      lng: Number(issue.longitude),
    },
    status,
    reportedAt: issue.createdAt,
    relativeTime: getRelativeTime(issue.createdAt),
    reporterId: issue.reporter?.id,
    reporterName,
    imageUrl,
  };
}

function filterAndSortIssues(
  issues: CivicIssue[],
  params?: IssueFilterParams,
): CivicIssue[] {
  if (!params) return issues;

  const query = (params.search || '').trim().toLowerCase();

  const filtered = issues.filter((issue) => {
    const matchesCategory =
      !params.category ||
      params.category === 'All' ||
      issue.category === params.category;

    const matchesStatus =
      !params.status ||
      params.status === 'All' ||
      issue.status === params.status;

    const matchesPriority =
      !params.priority ||
      params.priority === 'All' ||
      issue.priority === params.priority;

    const matchesQuery =
      !query ||
      issue.title.toLowerCase().includes(query) ||
      issue.description.toLowerCase().includes(query) ||
      issue.location.toLowerCase().includes(query) ||
      issue.category.toLowerCase().includes(query) ||
      (issue.priority || '').toLowerCase().includes(query);

    return (
      matchesCategory &&
      matchesStatus &&
      matchesPriority &&
      matchesQuery
    );
  });

  return [...filtered].sort((a, b) => {
    if (params.sortBy === 'oldest') {
      return (
        new Date(a.reportedAt).getTime() -
        new Date(b.reportedAt).getTime()
      );
    }

    if (params.sortBy === 'priority_high') {
      const weight: Record<IssuePriority, number> = {
        'High Priority': 3,
        'Medium Priority': 2,
        'Low Priority': 1,
      };

      const priorityDifference =
        (weight[b.priority!] || 0) - (weight[a.priority!] || 0);

      if (priorityDifference !== 0) return priorityDifference;
    }

    return (
      new Date(b.reportedAt).getTime() -
      new Date(a.reportedAt).getTime()
    );
  });
}

// Get all community reports
export async function getCommunityIssues(
  params?: IssueFilterParams,
  options?: { simulateError?: boolean },
): Promise<ServiceResult<CivicIssue[]>> {
  try {
    if (options?.simulateError) {
      throw new Error('Unable to reach the community issues feed.');
    }

    const response = await apiRequest<ReportsResponse>('/api/reports');

    const issues = (response.reports || []).map(mapBackendIssue);

    return {
      status: 'success',
      message: 'Community issues loaded successfully.',
      data: filterAndSortIssues(issues, params),
      endpointHint: 'GET /api/reports',
    };
  } catch (error) {
    return {
      status: 'error',
      message:
        error instanceof Error
          ? error.message
          : 'Unable to fetch community issues.',
      endpointHint: 'GET /api/reports',
    };
  }
}

// Get reports submitted by the logged-in user
export async function getMyReports(
  userId: string,
  params?: IssueFilterParams,
  options?: { simulateError?: boolean },
): Promise<ServiceResult<CivicIssue[]>> {
  try {
    if (options?.simulateError) {
      throw new Error('Unable to fetch your submitted reports.');
    }

    // Authentication identifies the current user on the backend.
    void userId;

    const response = await apiRequest<ReportsResponse>(
      '/api/reports/my-reports',
    );

    const reports = (response.reports || []).map(mapBackendIssue);

    return {
      status: 'success',
      message: 'Your reports loaded successfully.',
      data: filterAndSortIssues(reports, params),
      endpointHint: 'GET /api/reports/my-reports',
    };
  } catch (error) {
    return {
      status: 'error',
      message:
        error instanceof Error
          ? error.message
          : 'Unable to fetch your reports.',
      endpointHint: 'GET /api/reports/my-reports',
    };
  }
}

// Calculate community statistics
export function getCommunityStatsFromPreview(
  issues: CivicIssue[] = [],
): CommunityStats {
  return {
    totalIssues: issues.length,
    pendingCount: issues.filter((issue) => issue.status === 'Pending').length,
    inProgressCount: issues.filter(
      (issue) => issue.status === 'In Progress',
    ).length,
    resolvedCount: issues.filter(
      (issue) => issue.status === 'Resolved',
    ).length,
  };
}

// Image upload response
interface UploadImagesResponse {
  success: boolean;
  images: Array<{
    url: string;
    storageKey: string;
    provider: 'local';
  }>;
}

// Report creation response
interface CreateReportResponse {
  success: boolean;
  message?: string;
  report?: {
    id?: string;
    _id?: string;
  };
}

// Submit a new report
export async function submitIssue(
  input: ReportIssueInput,
): Promise<ServiceResult<{ id?: string }>> {
  try {
    if (input.imageFiles.length < 2 || input.imageFiles.length > 4) {
      throw new Error('Please upload between 2 and 4 images.');
    }

    // Step 1: Upload report images.
    const formData = new FormData();

    input.imageFiles.forEach((file) => {
      formData.append('images', file);
    });

    const uploadResponse = await apiRequest<UploadImagesResponse>(
      '/api/uploads/images',
      {
        method: 'POST',
        body: formData,
      },
    );

    if (
      !uploadResponse.success ||
      !Array.isArray(uploadResponse.images) ||
      uploadResponse.images.length !== input.imageFiles.length
    ) {
      throw new Error('Image upload failed. Please try again.');
    }

    // Step 2: Prepare report details.
    const payload = {
      title: input.title.trim(),
      description: input.description.trim(),
      category: input.category,
      images: uploadResponse.images,
      latitude: Number(input.coordinates.lat.toFixed(6)),
      longitude: Number(input.coordinates.lng.toFixed(6)),
      address: input.location.trim(),
    };

    // Step 3: Submit the report.
    const reportResponse = await apiRequest<CreateReportResponse>(
      '/api/reports',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    );

    if (!reportResponse.success) {
      throw new Error(
        reportResponse.message || 'Unable to submit your report.',
      );
    }

    return {
      status: 'success',
      message:
        reportResponse.message ||
        'Your report was submitted successfully.',
      data: {
        id: reportResponse.report?.id || reportResponse.report?._id,
      },
      endpointHint: 'POST /api/uploads/images → POST /api/reports',
    };
  } catch (error) {
    return {
      status: 'error',
      message:
        error instanceof Error
          ? error.message
          : 'Unable to submit your report.',
      endpointHint: 'POST /api/uploads/images → POST /api/reports',
    };
  }
}
