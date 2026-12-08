import { Map, Plus } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import IssueDetailModal from '../components/issues/IssueDetailModal';
import IssueFilters from '../components/issues/IssueFilters';
import IssueList from '../components/issues/IssueList';
import { useCivicSession } from '../hooks/useCivicSession';
import DashboardLayout from '../layouts/DashboardLayout';
import { getCommunityIssues } from '../services/issueService';
import type {
  CivicIssue,
  IssueCategory,
  IssuePriority,
  IssueSortOption,
  IssueStatus,
} from '../types/civicmaps';

export default function ReportedIssuesPage() {
  const navigate = useNavigate();
  const { globalSearch, setGlobalSearch } = useCivicSession();
  const [category, setCategory] = useState<IssueCategory | 'All'>('All');
  const [status, setStatus] = useState<IssueStatus | 'All'>('All');
  const [priority, setPriority] = useState<IssuePriority | 'All'>('All');
  const [sortBy, setSortBy] = useState<IssueSortOption>('newest');

  const [issues, setIssues] = useState<CivicIssue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedIssue, setSelectedIssue] = useState<CivicIssue | null>(null);

  const loadIssues = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await getCommunityIssues({
      search: globalSearch,
      category,
      status,
      priority,
      sortBy,
    });
    if (res.status === 'error') {
      setError(res.message);
      setIssues([]);
    } else {
      setIssues(res.data || []);
    }
    setLoading(false);
  }, [globalSearch, category, status, priority, sortBy]);

  useEffect(() => {
    void loadIssues();
  }, [loadIssues]);

  const handleResetFilters = () => {
    setGlobalSearch('');
    setCategory('All');
    setStatus('All');
    setPriority('All');
    setSortBy('newest');
  };

  const hasActiveFilters =
    globalSearch.trim() !== '' ||
    category !== 'All' ||
    status !== 'All' ||
    priority !== 'All' ||
    sortBy !== 'newest';

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-5">
        <PageHeader
          title="Reported Issues"
          subtitle="Browse all civic issues reported across the community, including your own submissions."
          actions={
            <div className="flex items-center gap-2">
              <Link
                to="/issue-map"
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#2052FF] text-slate-700 hover:text-[#2052FF] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <Map className="w-4 h-4" />
                <span>Open Issue Map</span>
              </Link>
              <Link
                to="/report-issue"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2052FF] hover:bg-[#1842D8] text-white text-xs sm:text-sm font-semibold shadow-xs transition-colors whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Report an Issue</span>
              </Link>
            </div>
          }
        />

        <IssueFilters
          search={globalSearch}
          onSearchChange={setGlobalSearch}
          category={category}
          onCategoryChange={setCategory}
          status={status}
          onStatusChange={setStatus}
          priority={priority}
          onPriorityChange={setPriority}
          sortBy={sortBy}
          onSortChange={setSortBy}
          onReset={handleResetFilters}
          totalResults={issues.length}
        />

        <IssueList
          issues={issues}
          loading={loading}
          error={error}
          onRetry={() => void loadIssues()}
          onSelectIssue={setSelectedIssue}
          onFocusOnMap={(issue) => navigate(`/issue-map?issueId=${encodeURIComponent(issue.id)}`)}
          emptyTitle={hasActiveFilters ? 'No matching issues found' : 'No reported issues yet'}
          emptyDescription={
            hasActiveFilters
              ? 'Try adjusting your search keywords, priority, or status filters.'
              : 'Community issue reports from all users will appear here once connected to the backend.'
          }
          emptyAction={
            hasActiveFilters ? (
              <button
                type="button"
                onClick={handleResetFilters}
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
                <span>Report an Issue</span>
              </Link>
            )
          }
        />
      </div>

      <IssueDetailModal issue={selectedIssue} onClose={() => setSelectedIssue(null)} />
    </DashboardLayout>
  );
}
