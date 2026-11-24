import { Info, X } from 'lucide-react';
import type { ReactNode } from 'react';

interface IntegrationNoticeProps {
  title?: string;
  message: string;
  endpointHint?: string;
  action?: ReactNode;
  onDismiss?: () => void;
  variant?: 'info' | 'error';
  compact?: boolean;
}

export default function IntegrationNotice({
  title = 'Backend Integration Pending',
  message,
  endpointHint,
  action,
  onDismiss,
  variant = 'info',
  compact = false,
}: IntegrationNoticeProps) {
  const isError = variant === 'error';

  return (
    <div
      role="status"
      className={`rounded-xl border ${compact ? 'p-2.5 text-xs' : 'p-3.5 text-sm'} ${
        isError
          ? 'bg-red-50/90 border-red-200 text-red-900'
          : 'bg-[#EEF2FF] border-[#C7D4FF] text-slate-800'
      }`}
    >
      <div className="flex items-start gap-2">
        <Info
          className={`w-4 h-4 mt-0.5 shrink-0 ${isError ? 'text-red-600' : 'text-[#2052FF]'}`}
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className={`font-semibold text-slate-900 ${compact ? 'text-xs' : 'text-xs sm:text-sm'}`}>
              {title}
            </p>
            {onDismiss && (
              <button
                type="button"
                onClick={onDismiss}
                aria-label="Dismiss notice"
                className="p-0.5 text-slate-400 hover:text-slate-700 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <p
            className={`mt-0.5 text-slate-700 ${
              compact ? 'text-[11px] leading-snug' : 'text-xs sm:text-[13px] leading-relaxed'
            }`}
          >
            {message}
          </p>
          {endpointHint && (
            <p className="mt-1 font-mono-tabular text-[11px] text-slate-600">
              Expected endpoint: <span className="font-semibold text-slate-900">{endpointHint}</span>
            </p>
          )}
          {action && <div className={compact ? 'mt-2' : 'mt-2.5'}>{action}</div>}
        </div>
      </div>
    </div>
  );
}
