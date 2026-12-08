
import { CheckCircle2, Info, MessageSquare, RefreshCw } from 'lucide-react';
import type { NotificationRecord } from '../../types/civicmaps';

interface NotificationItemProps {
  notification: NotificationRecord;
  onToggleRead: (id: string) => void;
  compact?: boolean;
}

export default function NotificationItem({
  notification,
  onToggleRead,
  compact = false,
}: NotificationItemProps) {
  const iconConfig = {
    resolved: {
      bg: 'bg-emerald-500 text-white',
      Icon: CheckCircle2,
    },
    comment: {
      bg: 'bg-blue-50 text-[#2052FF]',
      Icon: MessageSquare,
    },
    review: {
      bg: 'bg-blue-50 text-[#2052FF]',
      Icon: RefreshCw,
    },
    system: {
      bg: 'bg-slate-100 text-slate-600',
      Icon: Info,
    },
  }[notification.type];

  const { Icon } = iconConfig;

  return (
    <div
      className={`group flex items-start gap-3 transition-colors ${
        compact ? 'py-2.5 px-2 rounded-xl' : 'p-4 rounded-2xl border'
      } ${
        !notification.isRead
          ? compact
            ? 'bg-[#F3F6FF]'
            : 'bg-[#F5F8FF] border-[#D7E2FF]'
          : compact
            ? 'hover:bg-slate-50'
            : 'bg-white border-slate-200/80'
      }`}
    >
      <div
        className={`w-8 h-8 rounded-full ${iconConfig.bg} flex items-center justify-center shrink-0 mt-0.5`}
        aria-hidden="true"
      >
        <Icon className="w-4 h-4" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p
            className={`text-xs sm:text-[13px] leading-snug ${
              !notification.isRead
                ? 'font-bold text-slate-950'
                : 'font-semibold text-slate-800'
            }`}
          >
            {notification.title}
          </p>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[11px] text-slate-400 whitespace-nowrap">
              {notification.timestamp}
            </span>

            {!notification.isRead && (
              <span
                className="w-2 h-2 rounded-full bg-[#2052FF] shrink-0"
                title="Unread notification"
                aria-label="Unread"
              />
            )}
          </div>
        </div>

        <p className="mt-0.5 text-xs text-slate-600 leading-relaxed line-clamp-2">
          {notification.message}
        </p>

        {!notification.isRead && (
          <div className="mt-1.5 flex items-center gap-3">
            <button
              type="button"
              onClick={() => onToggleRead(notification.id)}
              className="text-[11px] font-semibold text-[#2052FF] hover:underline cursor-pointer"
            >
              Mark as read
            </button>
          </div>
        )}

        {notification.isRead && (
          <p className="mt-1.5 text-[11px] font-medium text-slate-400">
            Read
          </p>
        )}
      </div>
    </div>
  );
}
