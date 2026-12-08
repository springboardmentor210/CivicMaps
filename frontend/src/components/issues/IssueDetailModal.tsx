import { Calendar, ImageIcon, MapPin, MessageSquare, ThumbsUp, User, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { CivicIssue } from '../../types/civicmaps';
import IntegrationNotice from '../common/IntegrationNotice';
import IssuePriorityBadge from './IssuePriorityBadge';
import IssueStatusBadge from './IssueStatusBadge';

interface IssueDetailModalProps {
  issue: CivicIssue | null;
  onClose: () => void;
}

export default function IssueDetailModal({ issue, onClose }: IssueDetailModalProps) {
  const [pendingActionNotice, setPendingActionNotice] = useState<string | null>(null);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setPendingActionNotice(null);
    setImageError(false);
  }, [issue?.id]);

  if (!issue) return null;

  const formattedDate = new Date(issue.reportedAt).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="issue-detail-title"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto civic-scrollbar"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white/95 backdrop-blur-xs border-b border-slate-100 px-5 py-3.5 flex items-center justify-between gap-3 z-10">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <IssueStatusBadge status={issue.status} compact />
            <IssuePriorityBadge priority={issue.priority} compact />
            <span className="text-xs font-medium text-slate-500 truncate">{issue.category}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close issue details"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="h-52 rounded-xl overflow-hidden bg-slate-100">
            {issue.imageUrl && !imageError ? (
              <img
                src={issue.imageUrl}
                alt={issue.title}
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-1.5">
                <ImageIcon className="w-8 h-8" aria-hidden="true" />
                <span className="text-xs font-medium text-slate-500">No photo attached</span>
              </div>
            )}
          </div>

          <div>
            <h2
              id="issue-detail-title"
              className="font-display font-bold text-xl text-slate-950 leading-snug"
            >
              {issue.title}
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">{issue.description}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl bg-slate-50 border border-slate-200/70 p-3.5 text-xs">
            <div className="flex items-center gap-2 text-slate-700">
              <MapPin className="w-4 h-4 text-[#2052FF] shrink-0" />
              <span className="font-medium truncate">{issue.location}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="tabular-nums">{formattedDate}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <User className="w-4 h-4 text-slate-400 shrink-0" />
              <span>Reported by {issue.reporterName}</span>
            </div>
            <div className="font-mono-tabular text-slate-500">
              Coords: {issue.coordinates.lat.toFixed(4)}, {issue.coordinates.lng.toFixed(4)}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() =>
                setPendingActionNotice(
                  `Upvote queued for issue ${issue.id}. Connect POST /api/v1/issues/${issue.id}/upvote to persist community confirmations.`,
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#EEF2FF] hover:bg-[#DFE6FF] text-[#2052FF] text-xs font-semibold transition-colors cursor-pointer"
            >
              <ThumbsUp className="w-3.5 h-3.5" />
              <span className="tabular-nums">Confirm Issue ({issue.upvotes})</span>
            </button>
            <button
              type="button"
              onClick={() =>
                setPendingActionNotice(
                  `Comment submission requires backend integration at POST /api/v1/issues/${issue.id}/comments.`,
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span className="tabular-nums">Comments ({issue.commentsCount})</span>
            </button>
          </div>

          {pendingActionNotice && (
            <IntegrationNotice
              message={pendingActionNotice}
              onDismiss={() => setPendingActionNotice(null)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
