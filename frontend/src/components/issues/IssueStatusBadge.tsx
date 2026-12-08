
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Eye,
} from 'lucide-react';
import type { IssueStatus } from '../../types/civicmaps';

interface IssueStatusBadgeProps {
  status: IssueStatus;
  compact?: boolean;
}

export default function IssueStatusBadge({
  status,
  compact = false,
}: IssueStatusBadgeProps) {
  const configMap: Record<
    IssueStatus,
    { classes: string; Icon: typeof AlertCircle }
  > = {
    Pending: {
      classes: 'bg-blue-50 text-blue-700 border-blue-200/80',
      Icon: AlertCircle,
    },
    'In Review': {
      classes: 'bg-violet-50 text-violet-700 border-violet-200/80',
      Icon: Eye,
    },
    'In Progress': {
      classes: 'bg-amber-50 text-amber-800 border-amber-200/80',
      Icon: Clock,
    },
    Resolved: {
      classes: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
      Icon: CheckCircle2,
    },
  };

  const config = configMap[status] ?? configMap.Pending;
  const { Icon } = config;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-lg border font-semibold whitespace-nowrap shrink-0 ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      } ${config.classes}`}
    >
      <Icon
        className={compact ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'}
        aria-hidden="true"
      />
      <span>{status}</span>
    </span>
  );
}
