
import {
  Calendar,
  ImageIcon,
  MapPin,
  MessageSquare,
  ThumbsUp,
} from 'lucide-react';
import { useState } from 'react';
import type { CivicIssue } from '../../types/civicmaps';
import IssuePriorityBadge from './IssuePriorityBadge';
import IssueStatusBadge from './IssueStatusBadge';

interface IssueCardProps {
  issue: CivicIssue;
  onSelectIssue?: (issue: CivicIssue) => void;
  onFocusOnMap?: (issue: CivicIssue) => void;
  showReporter?: boolean;
}

export default function IssueCard({
  issue,
  onSelectIssue,
  onFocusOnMap,
  showReporter = true,
}: IssueCardProps) {
  const [imageFailed, setImageFailed] = useState(false);

  const formattedDate = new Date(issue.reportedAt).toLocaleDateString(
    'en-US',
    {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    },
  );

  const showImage = Boolean(issue.imageUrl) && !imageFailed;

  return (
    <article className="h-full bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden flex flex-col transition-shadow hover:shadow-md">
      <div className="relative h-44 w-full bg-slate-100 overflow-hidden shrink-0">
        {showImage ? (
          <img
            src={issue.imageUrl}
            alt={issue.title}
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-slate-100 via-blue-50/70 to-slate-100 flex flex-col items-center justify-center gap-1.5 text-slate-400 px-4 text-center">
            <ImageIcon className="w-7 h-7 text-slate-400/80" aria-hidden="true" />
            <span className="text-xs font-medium text-slate-500">
              No damage image
            </span>
          </div>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display font-bold text-base text-slate-950 leading-snug line-clamp-2 min-h-[2.75rem]">
            {issue.title}
          </h3>
          <IssueStatusBadge status={issue.status} compact />
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-slate-500">
          {issue.priority && (
            <IssuePriorityBadge priority={issue.priority} compact />
          )}

          <span className="font-medium text-[#2052FF] truncate">
            {issue.category}
          </span>

          <span aria-hidden="true">·</span>

          <span className="inline-flex items-center gap-1 shrink-0">
            <Calendar className="w-3 h-3 text-slate-400" aria-hidden="true" />
            <span className="tabular-nums">{formattedDate}</span>
          </span>
        </div>

        <p className="mt-2.5 text-sm text-slate-600 leading-relaxed line-clamp-2 flex-1">
          {issue.description}
        </p>

        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5 min-w-0">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
            <span className="truncate font-medium text-slate-700">
              {issue.location}
            </span>
          </span>

          {(issue.upvotes !== undefined ||
            issue.commentsCount !== undefined) && (
            <div className="flex items-center gap-3 shrink-0 font-mono-tabular text-[11px]">
              {issue.upvotes !== undefined && (
                <span
                  className="inline-flex items-center gap-1"
                  title="Community confirmations"
                >
                  <ThumbsUp className="w-3 h-3 text-slate-400" aria-hidden="true" />
                  {issue.upvotes}
                </span>
              )}

              {issue.commentsCount !== undefined && (
                <span
                  className="inline-flex items-center gap-1"
                  title="Comments"
                >
                  <MessageSquare className="w-3 h-3 text-slate-400" aria-hidden="true" />
                  {issue.commentsCount}
                </span>
              )}
            </div>
          )}
        </div>

        {showReporter && (
          <p className="mt-1.5 text-[11px] text-slate-400 truncate">
            {issue.reporterName
              ? `Reported by ${issue.reporterName}`
              : 'Community report'}
            {' · '}
            {issue.relativeTime}
          </p>
        )}

        <div className="mt-3.5 flex items-center gap-2">
          {onSelectIssue && (
            <button
              type="button"
              onClick={() => onSelectIssue(issue)}
              className="flex-1 px-3 py-2 rounded-xl bg-[#EEF2FF] hover:bg-[#DFE6FF] text-[#2052FF] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              View Details
            </button>
          )}

          {onFocusOnMap && (
            <button
              type="button"
              onClick={() => onFocusOnMap(issue)}
              className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              View on Map
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
