import { AlertTriangle, Flag, ShieldAlert } from 'lucide-react';
import type { IssuePriority } from '../../types/civicmaps';

interface IssuePriorityBadgeProps {
  priority: IssuePriority;
  compact?: boolean;
}

export default function IssuePriorityBadge({
  priority,
  compact = false,
}: IssuePriorityBadgeProps) {
  const configMap: Record<
    IssuePriority,
    { classes: string; dotClass: string; Icon: typeof Flag }
  > = {
    'Low Priority': {
      classes: 'bg-slate-100 text-slate-700 border-slate-200/90',
      dotClass: 'bg-slate-500',
      Icon: Flag,
    },
    'Medium Priority': {
      classes: 'bg-orange-50 text-orange-800 border-orange-200/90',
      dotClass: 'bg-orange-500',
      Icon: AlertTriangle,
    },
    'High Priority': {
      classes: 'bg-red-50 text-red-700 border-red-200/90',
      dotClass: 'bg-red-600',
      Icon: ShieldAlert,
    },
  };

  const config = configMap[priority] ?? configMap['Medium Priority'];
  const { Icon } = config;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-lg border font-semibold whitespace-nowrap shrink-0 ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      } ${config.classes}`}
    >
      <Icon className={compact ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} aria-hidden="true" />
      <span>{priority}</span>
    </span>
  );
}
