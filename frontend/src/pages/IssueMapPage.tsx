import { AlertTriangle, MapPin, Plus, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import IssueDetailModal from '../components/issues/IssueDetailModal';
import IssueFilters from '../components/issues/IssueFilters';
import CommunityMap from '../components/maps/CommunityMap';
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

export default function IssueMapPage() {
  const [searchParams] = useSearchParams();
  const initialIssueId = searchParams.get('issueId');

  const { globalSearch, setGlobalSearch } = useCivicSession();
  const [category, setCategory] = useState<IssueCategory | 'All'>('All');
  const [status, setStatus] = useState<IssueStatus | 'All'>('All');
  const [priority, setPriority] = useState<IssuePriority | 'All'>('All');
  const [sortBy, setSortBy] = useState<IssueSortOption>('newest');

  const [issues, setIssues] = useState<CivicIssue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedIssue, setSelectedIssue] = useState<CivicIssue | null>(null);
  const [focusedIssueId, setFocusedIssueId] = useState<string | null>(initialIssueId);
  const [focusTrigger, setFocusTrigger] = useState(initialIssueId ? 1 : 0);

  useEffect(() => {
    if (initialIssueId) {
      setFocusedIssueId(initialIssueId);
      setFocusTrigger((prev) => prev + 1);
    }
  }, [initialIssueId]);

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
    setFocusedIssueId(null);
  };

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-5">
        <PageHeader
          title="Issue Map"
          subtitle="Interactive map of all reported civic issues. Click any marker to view title, category, priority, status, and location."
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
          priority={priority}
          onPriorityChange={setPriority}
          sortBy={sortBy}
          onSortChange={setSortBy}
          onReset={handleResetFilters}
          totalResults={issues.length}
        />

        {error ? (
          <div className="bg-white rounded-2xl border border-red-200 p-8 text-center">
            <div className="w-11 h-11 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-3">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h2 className="font-display font-bold text-slate-900 text-base">
              Unable to load map markers
            </h2>
            <p className="text-sm text-slate-600 mt-1 max-w-md mx-auto">{error}</p>
            <button
              type="button"
              onClick={() => void loadIssues()}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2052FF] hover:bg-[#1842D8] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Retry</span>
            </button>
          </div>
        ) : (
          <section
            aria-label="Interactive issue map"
            className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <MapPin className="w-4 h-4 text-[#2052FF] shrink-0" />
                <span>
                  {loading
                    ? 'Loading reported issue locations...'
                    : issues.length === 0
                      ? 'No reported issue markers to display yet. Markers will appear automatically once issues are submitted.'
                      : `Displaying ${issues.length} reported ${
                          issues.length === 1 ? 'issue' : 'issues'
                        } across the community map.`}
                </span>
              </div>
            </div>

            <CommunityMap
              issues={issues}
              focusedIssueId={focusedIssueId}
              focusTrigger={focusTrigger}
              onSelectIssue={setSelectedIssue}
              heightClassName="h-[420px] sm:h-[520px] lg:h-[560px]"
            />
          </section>
        )}
      </div>

      <IssueDetailModal issue={selectedIssue} onClose={() => setSelectedIssue(null)} />
    </DashboardLayout>
  );
}
