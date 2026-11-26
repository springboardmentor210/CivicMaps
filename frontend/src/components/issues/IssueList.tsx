import { AlertTriangle, FileSearch, RefreshCw } from 'lucide-react';
import type { ReactNode } from 'react';
import type { CivicIssue } from '../../types/civicmaps';
import IssueCard from './IssueCard';

interface IssueListProps {
  issues: CivicIssue[];
  loading: boolean;
  error: string | null;
  onRetry?: () => void;
  onSelectIssue?: (issue: CivicIssue) => void;
  onFocusOnMap?: (issue: CivicIssue) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  showReporter?: boolean;
  columnsClassName?: string;
}

export default function IssueList({
  issues,
  loading,
  error,
  onRetry,
  onSelectIssue,
  onFocusOnMap,
  emptyTitle = 'No matching issues found',
  emptyDescription = 'Try adjusting your search keywords or filter selections.',
  emptyAction,
  showReporter = true,
  columnsClassName = 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
}: IssueListProps) {
  if (loading) {
    return (
      <div className={`grid ${columnsClassName} gap-4`} aria-busy="true" aria-label="Loading issues">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden animate-pulse"
          >
            <div className="h-44 bg-slate-200/70" />
            <div className="p-4 space-y-3">
              <div className="h-4 bg-slate-200 rounded w-3/4" />
              <div className="h-3 bg-slate-100 rounded w-1/2" />
              <div className="h-3 bg-slate-100 rounded w-full" />
              <div className="h-8 bg-slate-100 rounded-xl w-full mt-2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl border border-red-200 p-8 text-center">
        <div className="w-11 h-11 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-3">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <h3 className="font-display font-bold text-slate-900 text-base">Unable to load issues</h3>
        <p className="text-sm text-slate-600 mt-1 max-w-md mx-auto">{error}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2052FF] hover:bg-[#1842D8] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Retry</span>
          </button>
        )}
      </div>
    );
  }

  if (issues.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center">
        <div className="w-11 h-11 rounded-full bg-[#EEF2FF] text-[#2052FF] flex items-center justify-center mx-auto mb-3">
          <FileSearch className="w-5 h-5" />
        </div>
        <h3 className="font-display font-bold text-slate-900 text-base">{emptyTitle}</h3>
        <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">{emptyDescription}</p>
        {emptyAction && <div className="mt-4">{emptyAction}</div>}
      </div>
    );
  }

  return (
    <div className={`grid ${columnsClassName} gap-4`}>
      {issues.map((issue) => (
        <IssueCard
          key={issue.id}
          issue={issue}
          onSelectIssue={onSelectIssue}
          onFocusOnMap={onFocusOnMap}
          showReporter={showReporter}
        />
      ))}
    </div>
  );
}
