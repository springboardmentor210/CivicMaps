import { RotateCcw, Search } from 'lucide-react';
import { ISSUE_CATEGORIES, ISSUE_STATUSES } from '../../data/sampleIssues';
import type { IssueCategory, IssueStatus } from '../../types/civicmaps';

interface IssueFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  category: IssueCategory | 'All';
  onCategoryChange: (value: IssueCategory | 'All') => void;
  status: IssueStatus | 'All';
  onStatusChange: (value: IssueStatus | 'All') => void;
  onReset: () => void;
  totalResults: number;
}

export default function IssueFilters({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  status,
  onStatusChange,
  onReset,
  totalResults,
}: IssueFiltersProps) {
  const hasActiveFilters = search.trim() !== '' || category !== 'All' || status !== 'All';

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 space-y-3">
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Filter by title, neighborhood, or keyword..."
            aria-label="Filter issues by keyword"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-[#2052FF] focus:outline-none pl-10 pr-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors"
          />
        </div>

        <div className="w-full md:w-56">
          <select
            value={category}
            onChange={(e) => onCategoryChange(e.target.value as IssueCategory | 'All')}
            aria-label="Filter by category"
            className="w-full rounded-xl border border-slate-200 bg-white focus:border-[#2052FF] focus:outline-none px-3.5 py-2 text-sm text-slate-800"
          >
            <option value="All">All Categories</option>
            {ISSUE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by status">
          {(['All', ...ISSUE_STATUSES] as const).map((st) => {
            const active = status === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => onStatusChange(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#2052FF] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                }`}
              >
                {st === 'All' ? 'All Statuses' : st}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span className="font-mono-tabular">
            Showing <strong className="text-slate-900">{totalResults}</strong>{' '}
            {totalResults === 1 ? 'issue' : 'issues'}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 text-[#2052FF] hover:underline font-semibold whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
