import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  BookMarked,
  BookOpen,
  Compass,
  FileText,
  GraduationCap,
  Menu,
  Monitor,
  Moon,
  Search,
  Settings,
  Sun,
  Target,
  User,
  X,
} from 'lucide-react';
import {
  AppNotification,
  AppPage,
  AppSettings,
  DebuggingNote,
  ErrorKnowledgeItem,
  JournalEntry,
  LearningPath,
  LessonItem,
  PracticeQuestion,
  ProgrammingLanguage,
} from '../types/bugbook';
import { resolveEffectiveTheme } from '../utils/introSession';
import { runGlobalSearch } from '../utils/searchFilter';

interface TopHeaderProps {
  pageTitle: string;
  onOpenMobileMenu: () => void;
  settings: AppSettings;
  onToggleTheme: () => void;
  onNavigate: (page: AppPage) => void;
  errorLibrary: ErrorKnowledgeItem[];
  journalEntries: JournalEntry[];
  debuggingNotes?: DebuggingNote[];
  lessons: LessonItem[];
  practiceQuestions?: PracticeQuestion[];
  learningPaths?: LearningPath[];
  onSelectLibraryError: (item: ErrorKnowledgeItem) => void;
  onSelectJournalEntry: (entry: JournalEntry) => void;
  onSelectDebuggingNote?: () => void;
  onSelectLesson: (lesson: LessonItem) => void;
  onSelectPracticeTopic?: (language: ProgrammingLanguage, topic: string) => void;
  onSelectLearningPath?: (language: ProgrammingLanguage) => void;
  notifications: AppNotification[];
  onMarkAllNotificationsRead: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  pageTitle,
  onOpenMobileMenu,
  settings,
  onToggleTheme,
  onNavigate,
  errorLibrary,
  journalEntries,
  debuggingNotes = [],
  lessons,
  practiceQuestions = [],
  learningPaths = [],
  onSelectLibraryError,
  onSelectJournalEntry,
  onSelectDebuggingNote,
  onSelectLesson,
  onSelectPracticeTopic,
  onSelectLearningPath,
  notifications,
  onMarkAllNotificationsRead,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);
  const mobileSearchButtonRef = useRef<HTMLButtonElement>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (mobileSearchOpen) {
      mobileSearchInputRef.current?.focus();
    }
  }, [mobileSearchOpen]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) {
        setSearchOpen(false);
      }
      if (
        mobileSearchRef.current &&
        !mobileSearchRef.current.contains(target) &&
        mobileSearchButtonRef.current &&
        !mobileSearchButtonRef.current.contains(target)
      ) {
        setMobileSearchOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setMobileSearchOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const searchResults = useMemo(
    () =>
      runGlobalSearch(
        searchQuery,
        errorLibrary,
        journalEntries,
        lessons,
        debuggingNotes,
        {
          practiceQuestions,
          learningPaths,
        }
      ),
    [
      searchQuery,
      errorLibrary,
      journalEntries,
      lessons,
      debuggingNotes,
      practiceQuestions,
      learningPaths,
    ]
  );

  const hasResults =
    searchResults.savedLibrary.length > 0 ||
    searchResults.library.length > 0 ||
    searchResults.journal.length > 0 ||
    searchResults.notes.length > 0 ||
    searchResults.lessons.length > 0 ||
    searchResults.topics.length > 0 ||
    searchResults.practiceQuestions.length > 0 ||
    searchResults.learningPaths.length > 0;

  const unreadCount = notifications.filter((n) => !n.read).length;

  const closeSearchMenus = () => {
    setSearchOpen(false);
    setMobileSearchOpen(false);
    setSearchQuery('');
  };

  const renderSearchResults = () => {
    if (!hasResults) {
      return (
        <div className="p-4 text-center text-sm text-slate-500 dark:text-[#94A3B8]">
          No matches found for &ldquo;{searchQuery}&rdquo;.
        </div>
      );
    }

    return (
      <div className="divide-y divide-slate-100 dark:divide-[#24314F]">
        {searchResults.library.length > 0 && (
          <div className="p-2">
            <p className="px-2.5 py-1 text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
              Error Library
            </p>
            {searchResults.library.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectLibraryError(item);
                  closeSearchMenus();
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left hover:bg-slate-100 dark:hover:bg-[#1D2842] transition-colors"
              >
                <BookOpen className="w-4 h-4 text-[#06B6D4] shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-900 dark:text-[#F8FAFC] truncate">
                    {item.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-[#94A3B8] truncate">
                    {item.language} · {item.category}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}

        {searchResults.journal.length > 0 && (
          <div className="p-2">
            <p className="px-2.5 py-1 text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
              Learning Journal
            </p>
            {searchResults.journal.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => {
                  onSelectJournalEntry(entry);
                  closeSearchMenus();
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left hover:bg-slate-100 dark:hover:bg-[#1D2842] transition-colors"
              >
                <BookMarked className="w-4 h-4 text-[#8B5CF6] shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-900 dark:text-[#F8FAFC] truncate">
                    {entry.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-[#94A3B8] truncate">
                    {entry.language} · {entry.status}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}

        {searchResults.notes.length > 0 && (
          <div className="p-2">
            <p className="px-2.5 py-1 text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
              Debugging Notes
            </p>
            {searchResults.notes.map((note) => (
              <button
                key={note.id}
                type="button"
                onClick={() => {
                  onSelectDebuggingNote?.();
                  closeSearchMenus();
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left hover:bg-slate-100 dark:hover:bg-[#1D2842] transition-colors"
              >
                <FileText className="w-4 h-4 text-[#F59E0B] shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-900 dark:text-[#F8FAFC] truncate">
                    {note.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-[#94A3B8] truncate">
                    {note.language} · Debugging Note
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}

        {searchResults.savedLibrary.length > 0 && (
          <div className="p-2">
            <p className="px-2.5 py-1 text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
              Saved Errors
            </p>
            {searchResults.savedLibrary.map((item) => (
              <button
                key={`saved-${item.id}`}
                type="button"
                onClick={() => {
                  onSelectLibraryError(item);
                  closeSearchMenus();
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left hover:bg-slate-100 dark:hover:bg-[#1D2842] transition-colors"
              >
                <BookMarked className="w-4 h-4 text-[#A78BFA] shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-900 dark:text-[#F8FAFC] truncate">
                    {item.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-[#94A3B8] truncate">
                    {item.language} · Saved to Library
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}

        {searchResults.lessons.length > 0 && (
          <div className="p-2">
            <p className="px-2.5 py-1 text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
              Learn Programming
            </p>
            {searchResults.lessons.map((lesson) => (
              <button
                key={lesson.id}
                type="button"
                onClick={() => {
                  onSelectLesson(lesson);
                  closeSearchMenus();
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left hover:bg-slate-100 dark:hover:bg-[#1D2842] transition-colors"
              >
                <GraduationCap className="w-4 h-4 text-[#10B981] shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-900 dark:text-[#F8FAFC] truncate">
                    {lesson.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-[#94A3B8] truncate">
                    {lesson.category}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}

        {searchResults.topics.length > 0 && (
          <div className="p-2">
            <p className="px-2.5 py-1 text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
              Topics
            </p>
            {searchResults.topics.map((t) => (
              <button
                key={`${t.language}::${t.topic}`}
                type="button"
                onClick={() => {
                  onSelectPracticeTopic?.(t.language, t.topic);
                  closeSearchMenus();
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left hover:bg-slate-100 dark:hover:bg-[#1D2842] transition-colors"
              >
                <Target className="w-4 h-4 text-[#06B6D4] shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-900 dark:text-[#F8FAFC] truncate">
                    {t.topic}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-[#94A3B8] truncate">
                    {t.language} · Topic Drill
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}

        {searchResults.practiceQuestions.length > 0 && (
          <div className="p-2">
            <p className="px-2.5 py-1 text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
              Practice Questions
            </p>
            {searchResults.practiceQuestions.map((pq) => (
              <button
                key={pq.id}
                type="button"
                onClick={() => {
                  onSelectPracticeTopic?.(pq.language, pq.topic);
                  closeSearchMenus();
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left hover:bg-slate-100 dark:hover:bg-[#1D2842] transition-colors"
              >
                <Target className="w-4 h-4 text-[#8B5CF6] shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-900 dark:text-[#F8FAFC] truncate">
                    {pq.question}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-[#94A3B8] truncate">
                    {pq.language} · {pq.topic}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}

        {searchResults.learningPaths.length > 0 && (
          <div className="p-2">
            <p className="px-2.5 py-1 text-xs font-medium text-slate-500 dark:text-[#94A3B8]">
              Learning Paths
            </p>
            {searchResults.learningPaths.map((match) => (
              <button
                key={match.step.id}
                type="button"
                onClick={() => {
                  onSelectLearningPath?.(match.path.language);
                  closeSearchMenus();
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left hover:bg-slate-100 dark:hover:bg-[#1D2842] transition-colors"
              >
                <Compass className="w-4 h-4 text-[#10B981] shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-900 dark:text-[#F8FAFC] truncate">
                    {match.step.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-[#94A3B8] truncate">
                    {match.path.language} · {match.step.stage} Track
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 dark:bg-[#0B1020]/95 backdrop-blur-xs border-b border-slate-200 dark:border-[#24314F] px-4 sm:px-6 flex items-center justify-between gap-4">
      {/* Left: Mobile Menu + Current Page Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 -ml-1 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#151D30] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6]"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-[#F8FAFC] truncate">
          {pageTitle}
        </h1>
      </div>

      {/* Center/Right: Global Search + Action Controls */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Desktop Global Search */}
        <div ref={searchRef} className="relative hidden md:block w-64 lg:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchOpen(true);
            }}
            onFocus={() => setSearchOpen(true)}
            placeholder="Search errors, journal, lessons..."
            aria-label="Global search"
            className="w-full pl-9 pr-8 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#151D30] text-slate-900 dark:text-[#F8FAFC] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6] rounded"
              aria-label="Clear global search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          {searchOpen && searchQuery.trim().length > 0 && (
            <div className="absolute left-0 right-0 mt-2 rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] shadow-xl overflow-hidden z-50 max-h-96 overflow-y-auto">
              {renderSearchResults()}
            </div>
          )}
        </div>

        {/* Mobile Search Toggle */}
        <button
          ref={mobileSearchButtonRef}
          type="button"
          onClick={() => {
            setMobileSearchOpen((prev) => !prev);
            setNotifOpen(false);
            setProfileOpen(false);
          }}
          aria-expanded={mobileSearchOpen}
          aria-label="Toggle global search"
          className="md:hidden p-2 rounded-lg border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1D2842] transition-colors"
        >
          {mobileSearchOpen ? (
            <X className="w-4.5 h-4.5" />
          ) : (
            <Search className="w-4.5 h-4.5" />
          )}
        </button>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
              setMobileSearchOpen(false);
            }}
            className="relative p-2 rounded-lg border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1D2842] transition-colors"
            aria-label="Notifications"
            aria-expanded={notifOpen}
            aria-haspopup="true"
          >
            <Bell className="w-4.5 h-4.5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#8B5CF6] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-[min(20rem,calc(100vw-2rem))] rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] shadow-xl z-50 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-[#24314F]">
                <span className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
                  Learning Reminders
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllNotificationsRead}
                    className="text-xs font-medium text-[#7C3AED] dark:text-[#A78BFA] hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-[#24314F]">
                {notifications.length === 0 ? (
                  <p className="p-4 text-sm text-slate-500 dark:text-[#94A3B8] text-center">
                    You are all caught up.
                  </p>
                ) : (
                  notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        if (n.targetPage) onNavigate(n.targetPage);
                        setNotifOpen(false);
                      }}
                      className={`w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-[#1D2842] transition-colors ${
                        !n.read ? 'bg-[#8B5CF6]/5 dark:bg-[#8B5CF6]/10' : ''
                      }`}
                    >
                      <p className="text-sm font-medium text-slate-900 dark:text-[#F8FAFC]">
                        {n.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-[#94A3B8]">
                        {n.description}
                      </p>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Theme Control */}
        <button
          type="button"
          onClick={onToggleTheme}
          className="p-2 rounded-lg border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1D2842] transition-colors"
          aria-label={
            resolveEffectiveTheme(settings.theme) === 'dark'
              ? 'Switch to light theme'
              : 'Switch to dark theme'
          }
          title={
            settings.theme === 'system'
              ? `System Theme (${resolveEffectiveTheme(settings.theme)})`
              : settings.theme === 'dark'
                ? 'Switch to Light Mode'
                : 'Switch to Dark Mode'
          }
        >
          {settings.theme === 'system' ? (
            <Monitor className="w-4.5 h-4.5 text-[#06B6D4]" />
          ) : settings.theme === 'dark' ? (
            <Sun className="w-4.5 h-4.5 text-[#F59E0B]" />
          ) : (
            <Moon className="w-4.5 h-4.5 text-slate-700" />
          )}
        </button>

        {/* User Profile Control */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
              setMobileSearchOpen(false);
            }}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] text-slate-700 dark:text-[#F8FAFC] hover:bg-slate-100 dark:hover:bg-[#1D2842] transition-colors"
            aria-label="User profile menu"
            aria-expanded={profileOpen}
            aria-haspopup="menu"
          >
            <User className="w-4 h-4 text-[#8B5CF6]" />
            <span className="hidden sm:inline text-xs font-medium max-w-[110px] truncate">
              {settings.userName}
            </span>
          </button>

          {profileOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-60 rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] shadow-xl z-50 p-3"
            >
              <div className="pb-2.5 border-b border-slate-200 dark:border-[#24314F]">
                <p className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC] truncate">
                  {settings.userName}
                </p>
                <p className="text-xs text-slate-500 dark:text-[#94A3B8]">
                  Default: {settings.defaultLanguage} · Local Profile
                </p>
              </div>
              <div className="pt-2 space-y-1">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onNavigate('journal');
                    setProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 text-sm rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1D2842] transition-colors"
                >
                  <BookMarked className="w-4 h-4 text-[#8B5CF6]" />
                  <span>My Learning Journal</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onNavigate('settings');
                    setProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 text-sm rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1D2842] transition-colors"
                >
                  <Settings className="w-4 h-4 text-[#06B6D4]" />
                  <span>Preferences &amp; Backup</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Expandable Mobile Global Search Bar & Results */}
      {mobileSearchOpen && (
        <div
          ref={mobileSearchRef}
          className="md:hidden absolute left-0 right-0 top-16 z-40 border-b border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#0B1020] p-3 shadow-xl space-y-2"
        >
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={mobileSearchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search errors, journal, notes, lessons..."
              aria-label="Mobile global search"
              className="w-full pl-9 pr-8 py-2 text-sm rounded-lg border border-slate-200 dark:border-[#24314F] bg-slate-50 dark:bg-[#151D30] text-slate-900 dark:text-[#F8FAFC] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/50"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                aria-label="Clear mobile search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {searchQuery.trim().length > 0 && (
            <div className="rounded-xl border border-slate-200 dark:border-[#24314F] bg-white dark:bg-[#151D30] max-h-80 overflow-y-auto">
              {renderSearchResults()}
            </div>
          )}
        </div>
      )}
    </header>
  );
};
