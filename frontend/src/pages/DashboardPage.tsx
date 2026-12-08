import { Bell, ChevronRight, ImageIcon, MapPin, Plus } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import StatCard from '../components/dashboard/StatCard';
import IssueDetailModal from '../components/issues/IssueDetailModal';
import IssueStatusBadge from '../components/issues/IssueStatusBadge';
import CommunityMap from '../components/maps/CommunityMap';
import NotificationItem from '../components/notifications/NotificationItem';
import { ISSUE_CATEGORIES } from '../data/sampleIssues';
import { useCivicSession } from '../hooks/useCivicSession';
import DashboardLayout from '../layouts/DashboardLayout';
import { getCommunityIssues, getCommunityStatsFromPreview } from '../services/issueService';
import type { CivicIssue, IssueCategory } from '../types/civicmaps';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { notifications, unreadCount, toggleNotificationRead, globalSearch } = useCivicSession();

  const [issues, setIssues] = useState<CivicIssue[]>([]);
  const [mapCategory, setMapCategory] = useState<IssueCategory | 'All'>('All');
  const [selectedIssue, setSelectedIssue] = useState<CivicIssue | null>(null);
  const [focusedIssueId, setFocusedIssueId] = useState<string | null>(null);
  const [focusTrigger, setFocusTrigger] = useState(0);

  useEffect(() => {
    let active = true;
    getCommunityIssues().then((res) => {
      if (active && res.data) {
        setIssues(res.data);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => getCommunityStatsFromPreview(issues), [issues]);

  const filteredIssues = useMemo(() => {
    const query = globalSearch.trim().toLowerCase();
    return issues.filter((issue) => {
      const matchesCat = mapCategory === 'All' || issue.category === mapCategory;
      const matchesQuery =
        !query ||
        issue.title.toLowerCase().includes(query) ||
        issue.location.toLowerCase().includes(query) ||
        issue.category.toLowerCase().includes(query);
      return matchesCat && matchesQuery;
    });
  }, [issues, mapCategory, globalSearch]);

  const recentIssues = useMemo(() => filteredIssues.slice(0, 4), [filteredIssues]);
  const topNotifications = useMemo(() => notifications.slice(0, 3), [notifications]);

  return (
    <DashboardLayout lockDesktopHeight>
      <div className="h-full grid grid-cols-1 xl:grid-cols-12 gap-3.5 xl:gap-4 min-h-0">
        {/* Center Main Column */}
        <div className="xl:col-span-8 flex flex-col gap-3.5 min-h-0">
          {/* Welcome Banner */}
          <section
            aria-label="Welcome banner"
            className="relative rounded-2xl overflow-hidden border border-slate-200/80 shadow-xs bg-[#D8E9FF] shrink-0"
          >
            <img
              src="/assets/smart-city-assets/Smart_City_Park_Panorama_1_ebde5f03.png"
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover object-right"
            />
            <div
              className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/85 to-white/10"
              aria-hidden="true"
            />

            <div className="relative z-10 px-5 py-3.5 sm:px-6 sm:py-4 max-w-xl">
              <h1 className="font-display font-extrabold text-xl sm:text-2xl leading-tight text-slate-950">
                Let’s Build
                <span className="block text-[#2052FF]">Better Communities Together</span>
              </h1>
              <p className="mt-1 text-xs sm:text-[13px] text-slate-600 leading-relaxed max-w-md">
                Report issues, track progress, collaborate with your community and make your city a
                better place.
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => navigate('/issue-map')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2052FF] hover:bg-[#1842D8] text-white text-xs sm:text-sm font-semibold shadow-xs transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Report an Issue</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/issues')}
                  className="inline-flex items-center px-4 py-2 rounded-xl bg-white/95 hover:bg-white border border-[#2052FF]/35 text-[#2052FF] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  Explore Map
                </button>
              </div>
            </div>
          </section>

          {/* 3 Statistics Cards */}
          <section aria-label="Community statistics" className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 shrink-0">
            <StatCard
              label="Total Issues"
              value={stats.totalIssues}
              variant="total"
            />
            <StatCard
              label="In Progress"
              value={stats.inProgressCount}
              variant="progress"
            />
            <StatCard
              label="Resolved"
              value={stats.resolvedCount}
              variant="resolved"
            />
          </section>

          {/* Community Map Card */}
          <section
            aria-label="Community Map"
            className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-3.5 sm:p-4 flex-1 flex flex-col min-h-[240px] xl:min-h-[210px]"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-2.5 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#EEF2FF] text-[#2052FF] flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-display font-bold text-base sm:text-lg text-slate-950 leading-tight">
                    Community Map
                  </h2>
                  <p className="text-xs text-[#2052FF]">Explore reported issues in your area</p>
                </div>
              </div>

              <select
                value={mapCategory}
                onChange={(e) => setMapCategory(e.target.value as IssueCategory | 'All')}
                aria-label="Filter map markers by category"
                className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-800 focus:border-[#2052FF] focus:outline-none"
              >
                <option value="All">All Categories</option>
                {ISSUE_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex-1 min-h-[190px]">
              <CommunityMap
                issues={filteredIssues}
                focusedIssueId={focusedIssueId}
                focusTrigger={focusTrigger}
                onSelectIssue={setSelectedIssue}
                heightClassName="h-full min-h-[190px]"
              />
            </div>
          </section>
        </div>

        {/* Right Column: Notifications + Recent Issues */}
        <aside className="xl:col-span-4 flex flex-col gap-3.5 min-h-0">
          {/* Notifications Panel */}
          <section
            aria-label="Notifications summary"
            className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-3.5 sm:p-4 flex flex-col min-h-0 xl:max-h-[46%]"
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <Bell className="w-4 h-4 text-[#2052FF] shrink-0" />
                <h2 className="font-display font-bold text-base text-slate-950 truncate">
                  Notifications
                </h2>
                {unreadCount > 0 && (
                  <span className="font-mono-tabular text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-[#2052FF] text-white whitespace-nowrap shrink-0">
                    {unreadCount} Unread
                  </span>
                )}
              </div>
              <Link
                to="/notifications"
                className="text-xs font-semibold text-[#2052FF] hover:underline whitespace-nowrap shrink-0"
              >
                View All →
              </Link>
            </div>

            <div className="mt-2 space-y-1.5 overflow-y-auto civic-scrollbar pr-0.5">
              {topNotifications.length === 0 ? (
                <p className="py-5 text-center text-xs text-slate-500">
                  No notifications yet.
                </p>
              ) : (
                topNotifications.map((notif) => (
                  <NotificationItem
                    key={notif.id}
                    notification={notif}
                    onToggleRead={(id) => {
                      void toggleNotificationRead(id);
                    }}
                    compact
                  />
                ))
              )}
            </div>
          </section>

          {/* Recent Issues Panel */}
          <section
            aria-label="Recent Issues"
            className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 flex-1 flex flex-col min-h-0"
          >
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100 shrink-0">
              <h2 className="font-display font-bold text-base text-slate-950">Recent Issues</h2>
              <Link
                to="/issues"
                className="text-xs font-semibold text-[#2052FF] hover:underline whitespace-nowrap"
              >
                View All
              </Link>
            </div>

            <div className="mt-2 divide-y divide-slate-100 overflow-y-auto civic-scrollbar pr-0.5 flex-1">
              {recentIssues.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-500">
                  {issues.length === 0
                    ? 'No issues reported yet.'
                    : 'No issues match your current search or category filter.'}
                </p>
              ) : (
                recentIssues.map((issue) => (
                  <button
                    key={issue.id}
                    type="button"
                    onClick={() => {
                      setFocusedIssueId(issue.id);
                      setFocusTrigger((prev) => prev + 1);
                      setSelectedIssue(issue);
                    }}
                    className="w-full py-2.5 px-1.5 flex items-center gap-3 text-left hover:bg-slate-50 rounded-xl transition-colors cursor-pointer"
                  >
                    <div className="w-14 h-12 rounded-lg bg-slate-100 border border-slate-200/70 overflow-hidden shrink-0 flex items-center justify-center">
                      {issue.imageUrl ? (
                        <img
                          src={issue.imageUrl}
                          alt={issue.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ImageIcon className="w-4 h-4 text-slate-400" aria-hidden="true" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-[13px] font-bold text-slate-950 truncate">
                        {issue.title}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">{issue.location}</p>
                      <div className="mt-1">
                        <IssueStatusBadge status={issue.status} compact />
                      </div>
                    </div>

                    <div className="flex flex-col items-end justify-between gap-2 shrink-0">
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                      <span className="text-[10px] text-slate-400 whitespace-nowrap">
                        {issue.relativeTime}
                      </span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </section>
        </aside>
      </div>

      <IssueDetailModal issue={selectedIssue} onClose={() => setSelectedIssue(null)} />
    </DashboardLayout>
  );
}
