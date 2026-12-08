import { useState, type ReactNode } from 'react';
import Sidebar from '../components/common/Sidebar';
import Topbar from '../components/common/Topbar';

interface DashboardLayoutProps {
  children: ReactNode;
  lockDesktopHeight?: boolean;
}

export default function DashboardLayout({
  children,
  lockDesktopHeight = false,
}: DashboardLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div
      className={`min-h-screen flex flex-col bg-[#F5F7FB] ${
        lockDesktopHeight ? 'xl:h-screen xl:overflow-hidden' : ''
      }`}
    >
      <Topbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />
      <div className="flex flex-1 min-h-0">
        <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />
        <main
          className={`flex-1 min-w-0 ${
            lockDesktopHeight
              ? 'p-3.5 sm:p-4 xl:overflow-y-auto civic-scrollbar'
              : 'p-4 sm:p-6 lg:p-7 overflow-y-auto'
          }`}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
