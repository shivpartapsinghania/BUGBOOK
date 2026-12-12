import React from 'react';
import {
  BarChart3,
  Bot,
  Code2,
  BookMarked,
  BookOpen,
  Bug,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Settings,
  Target,
  Terminal,
  X,
} from 'lucide-react';
import { AppPage } from '../types/bugbook';
import { BugBookLogo } from './BugBookLogo';

interface SidebarProps {
  activePage: AppPage;
  onNavigate: (page: AppPage) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: {
  id: AppPage;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  activeColorClass: string;
}[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, activeColorClass: 'text-[#8B5CF6] dark:text-[#A78BFA]' },
  { id: 'analyzer', label: 'Error Analyzer', icon: Bug, activeColorClass: 'text-[#F43F5E] dark:text-[#FB7185]' },
  { id: 'library', label: 'Error Library', icon: BookOpen, activeColorClass: 'text-[#0891B2] dark:text-[#06B6D4]' },
  { id: 'journal', label: 'My Learning Journal', icon: BookMarked, activeColorClass: 'text-[#8B5CF6] dark:text-[#A78BFA]' },
  { id: 'progress', label: 'My Progress', icon: BarChart3, activeColorClass: 'text-[#10B981] dark:text-[#10B981]' },
  { id: 'patterns', label: 'Mistake Patterns', icon: Layers, activeColorClass: 'text-[#D97706] dark:text-[#F59E0B]' },
  { id: 'practice', label: 'Practice Studio', icon: Target, activeColorClass: 'text-[#0891B2] dark:text-[#06B6D4]' },
  { id: 'mentor', label: 'AI Mentor', icon: Bot, activeColorClass: 'text-[#8B5CF6] dark:text-[#A78BFA]' },
  { id: 'debuglab', label: 'Advanced Debugging Lab', icon: Code2, activeColorClass: 'text-[#F43F5E] dark:text-[#FB7185]' },
  { id: 'arena', label: 'Debugging Arena', icon: Terminal, activeColorClass: 'text-[#10B981] dark:text-[#10B981]' },
  { id: 'learn', label: 'Learn Programming', icon: GraduationCap, activeColorClass: 'text-[#0891B2] dark:text-[#06B6D4]' },
  { id: 'settings', label: 'Settings', icon: Settings, activeColorClass: 'text-[#8B5CF6] dark:text-[#A78BFA]' },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onNavigate,
  mobileOpen,
  onCloseMobile,
}) => {
  const handleNavClick = (page: AppPage) => {
    onNavigate(page);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-[#0E1528] border-r border-slate-200 dark:border-[#24314F] select-none">
      {/* Brand Lockup */}
      <div className="flex items-center justify-between px-5 h-16 border-b border-slate-200 dark:border-[#24314F] shrink-0">
        <button
          type="button"
          onClick={() => handleNavClick('dashboard')}
          className="group flex items-center text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6] rounded-lg"
          aria-label="BUGBOOK Dashboard"
        >
          <BugBookLogo variant="horizontal" animated />
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#151D30] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6]"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 active:scale-[0.99] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6] ${
                isActive
                  ? 'bg-[#8B5CF6]/12 text-[#7C3AED] dark:bg-[#8B5CF6]/18 dark:text-[#F8FAFC]'
                  : 'text-slate-600 dark:text-[#94A3B8] hover:text-slate-900 dark:hover:text-[#F8FAFC] hover:bg-slate-100 dark:hover:bg-[#151D30]'
              }`}
            >
              <Icon
                className={`w-4.5 h-4.5 shrink-0 transition-colors ${
                  isActive
                    ? item.activeColorClass
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Brand Tagline */}
      <div className="px-5 py-4 border-t border-slate-200 dark:border-[#24314F] shrink-0">
        <p className="text-xs font-medium text-slate-700 dark:text-slate-200">
          Understand. Remember. Improve.
        </p>
        <p className="mt-0.5 text-[11px] text-slate-500 dark:text-[#94A3B8]">
          A Personal Programming Growth System
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0B1020]/70 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-72 max-w-[85vw] h-full shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
