import { LogOut, Menu, Search, User, X } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useCivicSession } from '../../hooks/useCivicSession';
import { logoutUser } from '../../services/authService';
import BrandLogo from './BrandLogo';

interface TopbarProps {
  onOpenMobileMenu: () => void;
}

export default function Topbar({ onOpenMobileMenu }: TopbarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const {
  user,
  globalSearch,
  setGlobalSearch,
  clearAuthenticatedSession,
} = useCivicSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (location.pathname !== '/issues') {
      navigate('/issues');
    }
  };

  const handleLogout = async () => {
  setMenuOpen(false);
  await logoutUser();
  clearAuthenticatedSession();
  navigate('/signin', { replace: true });
};
  return (
    <header className="h-16 bg-white border-b border-slate-200/80 px-4 lg:px-6 flex items-center justify-between gap-4 shrink-0 relative z-30">
      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 -ml-1 rounded-xl text-slate-600 hover:bg-slate-100"
        >
          <Menu className="w-5 h-5" />
        </button>
        <BrandLogo to="/dashboard" size="md" />
      </div>

      <form
        onSubmit={handleSearchSubmit}
        className="flex-1 max-w-xl hidden sm:block"
        role="search"
      >
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder="Search for a location, issue, or area..."
            aria-label="Search for a location, issue, or area"
            className="w-full rounded-xl bg-[#EDF2F9] border border-transparent focus:border-[#2052FF]/40 focus:bg-white focus:outline-none pl-10 pr-4 py-2 text-sm text-slate-800 placeholder:text-slate-500 transition-colors"
          />
        </div>
      </form>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => setMobileSearchOpen((prev) => !prev)}
          aria-expanded={mobileSearchOpen}
          aria-label={mobileSearchOpen ? 'Close search bar' : 'Open search bar'}
          className="sm:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          {mobileSearchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
        </button>

        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            aria-label="Account menu"
            className="flex items-center gap-2.5 p-1 rounded-full hover:bg-slate-100 transition-colors focus-visible:outline-2 focus-visible:outline-[#2052FF] cursor-pointer"
          >
            <div className="w-9 h-9 rounded-full bg-[#2052FF] text-white font-display font-bold text-sm flex items-center justify-center shadow-xs">
              {user.avatarInitials ? (
                user.avatarInitials
              ) : (
                <User className="w-4 h-4" aria-hidden="true" />
              )}
            </div>
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-48 rounded-2xl bg-white border border-slate-200 shadow-lg py-1.5 z-50"
            >
              <div className="px-3.5 py-2 border-b border-slate-100">
                <p className="text-xs font-semibold text-slate-900 truncate">
                  {`${user.firstName} ${user.lastName}`.trim() || 'Account'}
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  {user.email || 'Profile not connected'}
                </p>
              </div>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  navigate('/settings');
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <User className="w-4 h-4 text-slate-500" />
                <span>My Profile</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {mobileSearchOpen && (
        <form
          onSubmit={(e) => {
            handleSearchSubmit(e);
            setMobileSearchOpen(false);
          }}
          role="search"
          className="sm:hidden absolute left-0 right-0 top-16 bg-white border-b border-slate-200 px-4 py-2.5 shadow-sm z-40"
        >
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              autoFocus
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Search for a location, issue, or area..."
              aria-label="Search for a location, issue, or area"
              className="w-full rounded-xl bg-[#EDF2F9] border border-transparent focus:border-[#2052FF]/40 focus:bg-white focus:outline-none pl-10 pr-4 py-2 text-sm text-slate-800 placeholder:text-slate-500"
            />
          </div>
        </form>
      )}
    </header>
  );
}
