import { Plus } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import IssueDetailModal from '../components/issues/IssueDetailModal';
import IssueFilters from '../components/issues/IssueFilters';
import IssueList from '../components/issues/IssueList';
import CommunityMap from '../components/maps/CommunityMap';
import { useCivicSession } from '../hooks/useCivicSession';
import DashboardLayout from '../layouts/DashboardLayout';
import { getCommunityIssues } from '../services/issueService';
import type { CivicIssue, IssueCategory, IssueStatus } from '../types/civicmaps';

export default function ReportedIssuesPage() {
  const { globalSearch, setGlobalSearch } = useCivicSession();
  const [category, setCategory] = useState<IssueCategory | 'All'>('All');
  const [status, setStatus] = useState<IssueStatus | 'All'>('All');

  const [issues, setIssues] = useState<CivicIssue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedIssue, setSelectedIssue] = useState<CivicIssue | null>(null);
  const [focusedIssueId, setFocusedIssueId] = useState<string | null>(null);
  const [focusTrigger, setFocusTrigger] = useState(0);

  const loadIssues = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await getCommunityIssues({
      search: globalSearch,
      category,
      status,
    });
    if (res.status === 'error') {
      setError(res.message);
      setIssues([]);
    } else {
      setIssues(res.data || []);
    }
    setLoading(false);
  }, [globalSearch, category, status]);

  useEffect(() => {
    void loadIssues();
  }, [loadIssues]);

  const handleResetFilters = () => {
    setGlobalSearch('');
    setCategory('All');
    setStatus('All');
    setFocusedIssueId(null);
  };

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-5">
        <PageHeader
          title="Reported Issues"
          subtitle="Explore and filter community-wide civic reports across the interactive neighborhood map."
          actions={
            <Link
              to="/report-issue"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2052FF] hover:bg-[#1842D8] text-white text-xs sm:text-sm font-semibold shadow-xs transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Report an Issue</span>
            </Link>
          }
        />

        <IssueFilters
          search={globalSearch}
          onSearchChange={setGlobalSearch}
          category={category}
          onCategoryChange={setCategory}
          status={status}
          onStatusChange={setStatus}
          onReset={handleResetFilters}
          totalResults={issues.length}
        />

        <section
          aria-label="Filtered community map"
          className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4"
        >
          <CommunityMap
            issues={issues}
            focusedIssueId={focusedIssueId}
            focusTrigger={focusTrigger}
            onSelectIssue={setSelectedIssue}
            heightClassName="h-[300px] sm:h-[340px]"
          />
        </section>

        <IssueList
          issues={issues}
          loading={loading}
          error={error}
          onRetry={() => void loadIssues()}
          onSelectIssue={setSelectedIssue}
          onFocusOnMap={(issue) => {
            setFocusedIssueId(issue.id);
            setFocusTrigger((prev) => prev + 1);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          emptyTitle={
            globalSearch.trim() !== '' || category !== 'All' || status !== 'All'
              ? 'No matching issues found'
              : 'No reported issues yet'
          }
          emptyDescription={
            globalSearch.trim() !== '' || category !== 'All' || status !== 'All'
              ? 'Try adjusting your search keywords or filter selections.'
              : 'Community issue reports will appear here once submitted and connected to the backend.'
          }
          emptyAction={
            globalSearch.trim() !== '' || category !== 'All' || status !== 'All' ? (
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
