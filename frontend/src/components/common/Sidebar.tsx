
import {
  Bell,
  FileText,
  HelpCircle,
  Home,
  Map,
  MapPin,
  Plus,
  Settings,
  X,
} from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useCivicSession } from '../../hooks/useCivicSession';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export default function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const navigate = useNavigate();
  const { unreadCount } = useCivicSession();

  const primaryItems = [
    { label: 'Home', to: '/dashboard', icon: Home },
    { label: 'Reported Issues', to: '/issues', icon: MapPin },
    { label: 'Issue Map', to: '/issue-map', icon: Map },
    { label: 'My Reports', to: '/my-reports', icon: FileText },
    {
      label: 'Notifications',
      to: '/notifications',
      icon: Bell,
      badge: unreadCount > 0 ? unreadCount : undefined,
    },
  ];

  const secondaryItems = [
    { label: 'Settings', to: '/settings', icon: Settings },
    { label: 'Help & Support', to: '/help', icon: HelpCircle },
  ];

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
      isActive
        ? 'bg-[#C4CEFF] text-[#1E40AF]'
        : 'text-slate-800 hover:bg-slate-100 hover:text-slate-950'
    }`;

  const content = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200/80 px-3 py-4 w-[230px]">
      <div className="flex items-center justify-between lg:hidden mb-3 px-1">
        <span className="font-display font-bold text-slate-900 text-base">Navigation</span>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav aria-label="Primary navigation" className="space-y-1">
        {primaryItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onCloseMobile}
              className={navLinkClass}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="w-4 h-4 shrink-0 opacity-85" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span className="font-mono-tabular text-[11px] font-semibold px-1.5 py-0.5 rounded-md bg-[#2052FF] text-white">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="my-4 border-t border-slate-100" />

      <nav aria-label="Account and support navigation" className="space-y-1">
        {secondaryItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onCloseMobile}
              className={navLinkClass}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="w-4 h-4 shrink-0 opacity-85" />
                <span className="truncate">{item.label}</span>
              </span>
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-auto pt-4">
        <button
          type="button"
          onClick={() => {
            onCloseMobile();
            navigate('/report-issue');
          }}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2052FF] hover:bg-[#1842D8] text-white text-sm font-semibold shadow-sm transition-colors whitespace-nowrap cursor-pointer"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span>Report an Issue</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block shrink-0 h-full">{content}</aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full shadow-xl">{content}</aside>
        </div>
      )}
    </>
  );
}
