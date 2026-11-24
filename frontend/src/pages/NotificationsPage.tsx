import { BellOff, CheckCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import IntegrationNotice from '../components/common/IntegrationNotice';
import PageHeader from '../components/common/PageHeader';
import NotificationItem from '../components/notifications/NotificationItem';
import { useCivicSession } from '../hooks/useCivicSession';
import DashboardLayout from '../layouts/DashboardLayout';

export default function NotificationsPage() {
  const { notifications, unreadCount, toggleNotificationRead, markAllRead } = useCivicSession();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  const visibleNotifications = useMemo(() => {
    if (filter === 'unread') {
      return notifications.filter((n) => !n.isRead);
    }
    return notifications;
  }, [notifications, filter]);

  const handleToggle = async (id: string) => {
    const message = await toggleNotificationRead(id);
    setSyncNotice(message);
  };

  const handleMarkAll = async () => {
    const message = await markAllRead();
    setSyncNotice(message);
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-5">
        <PageHeader
          title="Notifications"
          subtitle="Stay informed when your submitted reports are reviewed, commented on, or resolved."
          actions={
            <button
              type="button"
              onClick={() => void handleMarkAll()}
              disabled={unreadCount === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50 text-xs sm:text-sm font-semibold text-slate-800 transition-colors cursor-pointer"
            >
              <CheckCheck className="w-4 h-4 text-[#2052FF]" />
              <span>Mark all as read</span>
            </button>
          }
        />

        <div className="flex items-center justify-between gap-4 bg-white rounded-2xl border border-slate-200/80 p-3">
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Filter notifications">
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'all'}
              onClick={() => setFilter('all')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                filter === 'all'
                  ? 'bg-[#2052FF] text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              All ({notifications.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'unread'}
              onClick={() => setFilter('unread')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                filter === 'unread'
                  ? 'bg-[#2052FF] text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>
        </div>

        {syncNotice && (
          <IntegrationNotice message={syncNotice} onDismiss={() => setSyncNotice(null)} />
        )}

        {visibleNotifications.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center">
            <div className="w-11 h-11 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-3">
              <BellOff className="w-5 h-5" />
            </div>
            <h2 className="font-display font-bold text-base text-slate-900">
              You’re all caught up
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {filter === 'unread'
                ? 'There are no unread notifications remaining.'
                : 'Notifications about your reports will appear here.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {visibleNotifications.map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                onToggleRead={(id) => void handleToggle(id)}
              />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
