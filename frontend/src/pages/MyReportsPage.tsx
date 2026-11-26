import { Plus } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import IssueDetailModal from '../components/issues/IssueDetailModal';
import IssueFilters from '../components/issues/IssueFilters';
import IssueList from '../components/issues/IssueList';
import { useCivicSession } from '../hooks/useCivicSession';
import DashboardLayout from '../layouts/DashboardLayout';
import { getMyReports } from '../services/issueService';
import type {
  CivicIssue,
  IssueCategory,
  IssuePriority,
  IssueSortOption,
  IssueStatus,
} from '../types/civicmaps';

export default function MyReportsPage() {
  const navigate = useNavigate();
  const { user } = useCivicSession();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<IssueCategory | 'All'>('All');
  const [status, setStatus] = useState<IssueStatus | 'All'>('All');
  const [priority, setPriority] = useState<IssuePriority | 'All'>('All');
  const [sortBy, setSortBy] = useState<IssueSortOption>('newest');

  const [reports, setReports] = useState<CivicIssue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedIssue, setSelectedIssue] = useState<CivicIssue | null>(null);

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await getMyReports(user.id, {
      search,
      category,
      status,
      priority,
      sortBy,
    });
    if (res.status === 'error') {
      setError(res.message);
      setReports([]);
    } else {
      setReports(res.data || []);
    }
    setLoading(false);
  }, [user.id, search, category, status, priority, sortBy]);

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  const handleReset = () => {
    setSearch('');
    setCategory('All');
    setStatus('All');
    setPriority('All');
    setSortBy('newest');
  };

  const hasActiveFilters =
    search.trim() !== '' ||
    category !== 'All' ||
    status !== 'All' ||
    priority !== 'All' ||
    sortBy !== 'newest';

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-5">
        <PageHeader
          title="My Reports"
          subtitle={
            `${user.firstName} ${user.lastName}`.trim()
              ? `Track and manage civic issues submitted by ${user.firstName} ${user.lastName}.`
              : 'Track and manage civic issues submitted from your account.'
          }
          actions={
            <Link
              to="/report-issue"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2052FF] hover:bg-[#1842D8] text-white text-xs sm:text-sm font-semibold shadow-xs transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Report New Issue</span>
            </Link>
          }
        />

        <IssueFilters
          search={search}
          onSearchChange={setSearch}
          category={category}
          onCategoryChange={setCategory}
          status={status}
          onStatusChange={setStatus}
          priority={priority}
          onPriorityChange={setPriority}
          sortBy={sortBy}
          onSortChange={setSortBy}
          onReset={handleReset}
          totalResults={reports.length}
        />

        <IssueList
          issues={reports}
          loading={loading}
          error={error}
          onRetry={() => void loadReports()}
          onSelectIssue={setSelectedIssue}
          onFocusOnMap={(issue) => navigate(`/issue-map?issueId=${encodeURIComponent(issue.id)}`)}
          showReporter={false}
          emptyTitle={hasActiveFilters ? 'No reports match your criteria' : 'No reports submitted yet'}
          emptyDescription={
            hasActiveFilters
              ? 'Try adjusting your search keywords, priority, or filter selections.'
              : 'Issues you report will appear here once submitted and connected to the backend.'
          }
          emptyAction={
            hasActiveFilters ? (
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-2 rounded-xl bg-[#2052FF] text-white text-xs font-semibold cursor-pointer"
              >
                Clear All Filters
              </button>
            ) : (
              <Link
                to="/report-issue"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2052FF] text-white text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Submit Your First Report</span>
              </Link>
            )
          }
        />
      </div>

      <IssueDetailModal issue={selectedIssue} onClose={() => setSelectedIssue(null)} />
    </DashboardLayout>
  );
}
