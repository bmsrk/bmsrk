import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { ResumeData } from '../../types';
import {
  WaffleIcon,
  MenuIcon,
  CloseIcon,
  HomeIcon,
  SearchIcon,
  SaveIcon,
  MailIcon,
  DownloadIcon,
  ChevronDownIcon,
  UserIcon,
  ShareIcon,
  CheckMarkIcon,
  ClockIcon,
  CodeIcon,
  BookIcon,
  EducationIcon,
  RocketIcon,
  HelpIcon,
  LinkedinIcon,
} from '../common/Icons';
import Clippy from '../features/Clippy';
import useKonamiCode from '../features/KonamiCode';
import { exportResumePdf } from '../../utils';

interface DynamicsShellProps {
  children: React.ReactNode;
  onPrint: () => void;
  title: string;
  activeTab: string;
  onTabChange: (tab: string) => void;
  data?: ResumeData;
  clippySkill?: string;
  showClippy?: boolean;
  onClippyClose?: () => void;
  onProfileClick?: () => void;
  onGeneratePDF?: (fn: () => void) => void;
  onStartTour?: () => void;
  onUnlockAchievement?: (achievementId: string) => void;
}

interface SearchResult {
  id: string;
  category: string;
  title: string;
  subtitle?: string;
  tab: string;
  icon?: React.ReactNode;
}

const DynamicsShell: React.FC<DynamicsShellProps> = ({
  children,
  onPrint,
  title,
  activeTab,
  onTabChange,
  data,
  clippySkill,
  showClippy = false,
  onClippyClose,
  onProfileClick,
  onGeneratePDF,
  onStartTour,
  onUnlockAchievement,
}) => {
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Mobile Menu State
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Search State & Refs
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const desktopSearchInputRef = useRef<HTMLInputElement>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);
  const mainScrollRef = useRef<HTMLElement>(null);

  // Ref-based tab visit tracking for achievements (avoids stale closures)
  const visitedTabsRef = useRef<Set<string>>(new Set());
  const tabVisitTimesRef = useRef<number[]>([]);

  // Profile Image Logic: 1. GitHub Avatar -> 2. Initials (no local photo is shipped)
  const profileImage = 'https://github.com/bmsrk.png';

  const triggerToast = useCallback((msg: string) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToastMessage(msg);
    setShowToast(true);
    toastTimerRef.current = setTimeout(() => setShowToast(false), 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const unlockAchievement = useCallback(
    (achievementId: string) => {
      onUnlockAchievement?.(achievementId);
    },
    [onUnlockAchievement]
  );

  // Konami Code Easter Egg
  useKonamiCode(() => {
    unlockAchievement('konami');
    triggerToast("🎮 Konami Code Activated! You're a legend!");

    document.body.classList.add('foil-effect');

    const audioContext = new (window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const duration = 10;
    const startTime = audioContext.currentTime;

    const playNote = (frequency: number, startOffset: number, noteLength: number) => {
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.type = 'square';
      oscillator.frequency.value = frequency;

      gainNode.gain.setValueAtTime(0.15, startTime + startOffset);
      gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + startOffset + noteLength);

      oscillator.start(startTime + startOffset);
      oscillator.stop(startTime + startOffset + noteLength);
    };

    const starTheme = [
      { note: 587.33, time: 0, length: 0.15 },
      { note: 659.25, time: 0.15, length: 0.15 },
      { note: 783.99, time: 0.3, length: 0.15 },
      { note: 1046.5, time: 0.45, length: 0.15 },
      { note: 783.99, time: 0.6, length: 0.15 },
      { note: 1046.5, time: 0.75, length: 0.3 },
      { note: 987.77, time: 1.05, length: 0.15 },
      { note: 880.0, time: 1.2, length: 0.15 },
      { note: 783.99, time: 1.35, length: 0.15 },
      { note: 659.25, time: 1.5, length: 0.15 },
      { note: 783.99, time: 1.65, length: 0.3 },
    ];

    const themeLength = 1.95;
    const loops = Math.ceil(duration / themeLength);

    for (let i = 0; i < loops; i++) {
      const loopOffset = i * themeLength;
      if (loopOffset < duration) {
        starTheme.forEach(({ note, time, length }) => {
          if (loopOffset + time < duration) {
            playNote(note, loopOffset + time, Math.min(length, duration - loopOffset - time));
          }
        });
      }
    }

    setTimeout(() => {
      document.body.classList.remove('foil-effect');
    }, 10000);
  });

  // Track tab visits for achievements & reset scroll position on tab change
  useEffect(() => {
    mainScrollRef.current?.scrollTo({ top: 0 });

    visitedTabsRef.current.add(activeTab);

    const now = Date.now();
    tabVisitTimesRef.current = [...tabVisitTimesRef.current.filter((t) => now - t < 30000), now];

    const mainTabs = [
      'summary',
      'about',
      'experience',
      'skills',
      'qualifications',
      'help',
    ];
    if (mainTabs.every((tab) => visitedTabsRef.current.has(tab))) {
      unlockAchievement('explorer');
    }

    if (tabVisitTimesRef.current.length >= 5) {
      unlockAchievement('speedrun');
    }
  }, [activeTab, unlockAchievement]);

  // Global keyboard shortcuts advertised in Help: Ctrl+K / '/' for search, '?' for Help, Escape to close overlays
  useEffect(() => {
    const isTypingTarget = (target: EventTarget | null): boolean => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName.toLowerCase();
      return tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable;
    };

    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsSearchOpen(false);
        setIsMobileMenuOpen(false);
        return;
      }

      // Ctrl+K or Cmd+K focuses search regardless of current focus
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (window.innerWidth >= 768) {
          setIsSearchOpen(true);
          desktopSearchInputRef.current?.focus();
        } else {
          setIsMobileMenuOpen(true);
          setTimeout(() => mobileSearchInputRef.current?.focus(), 150);
        }
        return;
      }

      if (isTypingTarget(event.target)) return;

      if (event.key === '/') {
        event.preventDefault();
        if (window.innerWidth >= 768) {
          setIsSearchOpen(true);
          desktopSearchInputRef.current?.focus();
        } else {
          setIsMobileMenuOpen(true);
          setTimeout(() => mobileSearchInputRef.current?.focus(), 150);
        }
      } else if (event.key === '?') {
        event.preventDefault();
        onTabChange('help');
      }
    };

    document.addEventListener('keydown', handleGlobalKeyDown);
    return () => document.removeEventListener('keydown', handleGlobalKeyDown);
  }, [onTabChange]);

  // Exports a text-based PDF from the resume data; falls back to the browser's
  // print dialog (which prints the ATS layout) if jsPDF is unavailable.
  const handlePrintAction = useCallback(() => {
    unlockAchievement('printer');
    if (data) {
      try {
        exportResumePdf(data);
        triggerToast('PDF resume downloaded');
        return;
      } catch (error) {
        console.warn('Text PDF export unavailable, opening the print dialog instead.', error);
      }
    }
    // window.print() blocks until the dialog closes in most browsers, so the hint follows it
    onPrint();
    triggerToast('Tip: choose "Save as PDF" in the print dialog for a PDF copy');
  }, [data, onPrint, triggerToast, unlockAchievement]);

  // Expose PDF export action to parent
  useEffect(() => {
    if (onGeneratePDF) {
      onGeneratePDF(handlePrintAction);
    }
  }, [onGeneratePDF, handlePrintAction]);

  const emailAddress = data?.contact.email || 'bruno.m.servulo@gmail.com';
  const linkedinUrl = data?.contact.linkedin
    ? `https://${data.contact.linkedin}`
    : 'https://linkedin.com/in/brunoservulo';

  const handleEmail = () => {
    window.location.href = `mailto:${emailAddress}?subject=Dynamics%20365%20%2F%20Power%20Platform%20Opportunity`;
  };

  const handleCopyEmail = () => {
    navigator.clipboard
      .writeText(emailAddress)
      .then(() => {
        triggerToast(`Copied ${emailAddress} to clipboard`);
      })
      .catch(() => {
        triggerToast(`Email: ${emailAddress}`);
      });
  };

  const handleShare = () => {
    navigator.clipboard
      .writeText(window.location.href)
      .then(() => {
        unlockAchievement('sharer');
        triggerToast('Portfolio link copied to clipboard');
      })
      .catch(() => {
        triggerToast('Unable to copy link automatically');
      });
  };

  const handleProfileClickInternal = () => {
    unlockAchievement('clippy');
    if (onProfileClick) {
      onProfileClick();
    }
  };

  // Close search results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchResults = useMemo(() => {
    if (!data || !searchQuery || searchQuery.length < 2) return [];

    const query = searchQuery.toLowerCase().trim();
    const results: SearchResult[] = [];

    const matches = (text: string, searchTerm: string): boolean => {
      const lowerText = text.toLowerCase();
      return (
        lowerText.includes(searchTerm) ||
        lowerText.split(/\s+/).some((word) => word.startsWith(searchTerm))
      );
    };

    if (matches(data.summary, query)) {
      results.push({
        id: 'summary',
        category: 'General',
        title: 'Executive Summary',
        subtitle: 'Overview & Contact',
        tab: 'summary',
        icon: <HomeIcon className="w-4 h-4 text-[#0078d4]" />,
      });
    }

    if (data.aboutMe?.some((p) => matches(p, query))) {
      results.push({
        id: 'about',
        category: 'General',
        title: 'My Story & Architecture Philosophy',
        subtitle: 'Biography',
        tab: 'about',
        icon: <BookIcon className="w-4 h-4 text-orange-600" />,
      });
    }

    data.experience.forEach((job, idx) => {
      const matchesJob =
        matches(job.title, query) ||
        matches(job.company, query) ||
        job.responsibilities.some((r) => matches(r, query)) ||
        (job.intro && matches(job.intro, query)) ||
        (job.location && matches(job.location, query));

      if (matchesJob) {
        results.push({
          id: `exp-${idx}`,
          category: 'Experience',
          title: job.title,
          subtitle: job.company,
          tab: 'experience',
          icon: <ClockIcon className="w-4 h-4 text-green-600" />,
        });
      }
    });

    data.skills.forEach((cat, cIdx) => {
      cat.skills.forEach((skill, sIdx) => {
        if (matches(skill, query)) {
          results.push({
            id: `skill-${cIdx}-${sIdx}`,
            category: 'Skills',
            title: skill,
            subtitle: cat.category,
            tab: 'skills',
            icon: <CodeIcon className="w-4 h-4 text-purple-600" />,
          });
        }
      });
    });

    data.achievements.forEach((ach, idx) => {
      if (matches(ach.title, query) || matches(ach.description, query)) {
        results.push({
          id: `ach-${idx}`,
          category: 'Competencies',
          title: ach.title,
          tab: 'summary',
          icon: <CheckMarkIcon className="w-4 h-4 text-amber-600" />,
        });
      }
    });

    data.certifications.forEach((cert, idx) => {
      if (matches(cert, query)) {
        results.push({
          id: `cert-${idx}`,
          category: 'Qualifications',
          title: cert,
          subtitle: 'Certification (previously held)',
          tab: 'qualifications',
          icon: <EducationIcon className="w-4 h-4 text-red-600" />,
        });
      }
    });

    data.education.forEach((edu, idx) => {
      if (matches(edu.institution, query) || matches(edu.degree, query)) {
        results.push({
          id: `edu-${idx}`,
          category: 'Qualifications',
          title: edu.institution,
          subtitle: edu.degree,
          tab: 'qualifications',
          icon: <EducationIcon className="w-4 h-4 text-red-600" />,
        });
      }
    });

    return results;
  }, [data, searchQuery]);

  const handleSearchResultClick = (tab: string) => {
    onTabChange(tab);
    setIsSearchOpen(false);
    setIsMobileMenuOpen(false);
    setSearchQuery('');
    unlockAchievement('searcher');
  };

  const navItems = [
    { id: 'summary', label: 'Summary', icon: <HomeIcon className="w-4 h-4" /> },
    { id: 'experience', label: 'Experience', icon: <ClockIcon className="w-4 h-4" /> },
    { id: 'skills', label: 'Skills', icon: <CodeIcon className="w-4 h-4" /> },
    { id: 'qualifications', label: 'Qualifications', icon: <EducationIcon className="w-4 h-4" /> },
    { id: 'about', label: 'My Story', icon: <BookIcon className="w-4 h-4" /> },
    { id: 'help', label: 'Help & Tour', icon: <HelpIcon className="w-4 h-4" /> },
  ];

  const activeNavLabel =
    activeTab === 'printable'
      ? 'Printable Version (ATS)'
      : navItems.find((item) => item.id === activeTab)?.label || 'Summary';

  return (
    <div className="flex flex-col h-full w-full bg-[#f3f2f1] relative overflow-hidden text-[14px] print:h-auto print:overflow-visible">
      {/* 1. Universal Header (Office 365 / Dynamics 365 Style) */}
      <header className="h-[48px] bg-[#002050] text-white flex items-center justify-between px-2 flex-shrink-0 no-print z-50 shadow-sm">
        <div className="flex items-center">
          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="w-[44px] h-[44px] flex items-center justify-center hover:bg-white/10 rounded-sm transition-colors lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMobileMenuOpen}
            type="button"
          >
            {isMobileMenuOpen ? <CloseIcon className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
          </button>

          {/* Waffle Button - Desktop */}
          <button
            onClick={() => onTabChange('summary')}
            className="w-[44px] h-[44px] hidden lg:flex items-center justify-center hover:bg-white/10 rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            aria-label="Go to Summary"
            title="Dynamics 365 Portfolio Hub"
            type="button"
          >
            <WaffleIcon className="w-5 h-5" />
          </button>
          <span className="px-2 font-semibold text-[15px] tracking-tight hidden sm:inline">
            Dynamics 365
          </span>
          <span className="mx-1.5 text-white/40 hidden sm:inline" aria-hidden="true">
            |
          </span>
          <span className="px-1.5 text-[13px] text-white/85 hidden md:inline">
            Developer Portfolio
          </span>
        </div>

        {/* Center Search - Dynamics Unified Interface style */}
        <div className="flex-1 max-w-xl mx-3 hidden md:block z-50" ref={searchRef}>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <SearchIcon className="w-4 h-4 text-[#0078d4]" />
            </div>
            <input
              ref={desktopSearchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsSearchOpen(true);
              }}
              onFocus={() => setIsSearchOpen(true)}
              aria-label="Search skills, experience, and qualifications"
              className="w-full bg-white/95 text-[#201f1e] border border-transparent rounded py-1.5 pl-9 pr-16 text-sm focus:outline-none focus:ring-2 focus:ring-[#6ea2d5] focus:bg-white transition-all placeholder-[#605e5c]"
              placeholder="Search skills, experience, Azure, Dataverse..."
            />
            {!searchQuery && (
              <kbd
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 hidden lg:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono font-semibold text-[#605e5c] bg-[#f3f2f1] border border-[#d2d0ce] rounded"
                aria-hidden="true"
              >
                Ctrl+K
              </kbd>
            )}

            {/* Search Results Dropdown */}
            {isSearchOpen && searchQuery.length > 1 && (
              <div className="absolute top-full left-0 right-0 mt-1.5 bg-white shadow-fluent-hover rounded-sm border border-[#edebe9] max-h-[420px] overflow-y-auto animate-fade-in">
                {searchResults.length > 0 ? (
                  <div>
                    <div className="px-3 py-2 text-xs font-medium text-[#605e5c] bg-[#f3f2f1] border-b border-[#edebe9]">
                      Top Results for &ldquo;{searchQuery}&rdquo; ({searchResults.length})
                    </div>
                    {searchResults.map((result) => (
                      <button
                        key={result.id}
                        onClick={() => handleSearchResultClick(result.tab)}
                        type="button"
                        className="w-full text-left px-3 py-2.5 hover:bg-[#eff6fc] border-b border-[#f3f2f1] last:border-0 flex items-center gap-3 transition-colors group"
                      >
                        <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-[#f3f2f1] rounded-full group-hover:bg-white transition-colors">
                          {result.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-semibold text-[#201f1e] truncate group-hover:text-[#0078d4]">
                            {result.title}
                          </div>
                          {result.subtitle && (
                            <div className="text-xs text-[#605e5c] truncate">{result.subtitle}</div>
                          )}
                        </div>
                        <div className="text-[10px] uppercase tracking-wider font-semibold text-[#605e5c] bg-[#f3f2f1] px-2 py-0.5 rounded">
                          {result.category}
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 text-center text-[#605e5c] text-sm">
                    No records found matching &ldquo;{searchQuery}&rdquo;
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => onTabChange('help')}
            className="w-[44px] h-[44px] flex items-center justify-center hover:bg-white/10 rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            title="Help, Shortcuts & Guided Tour (?)"
            aria-label="Open Help and Guided Tour"
            type="button"
          >
            <HelpIcon className="w-5 h-5" />
          </button>
          <button
            onClick={handleProfileClickInternal}
            className="w-[44px] h-[44px] flex items-center justify-center hover:bg-white/10 rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            title="Summon Office Assistant (Clippy)"
            aria-label="Open Clippy assistant"
            type="button"
          >
            <img
              src={profileImage}
              className="w-8 h-8 rounded-full border border-white/40 bg-[#0078d4] object-cover object-[center_25%]"
              alt="Bruno Maciel Servulo"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                e.currentTarget.parentElement
                  ?.querySelector('.fallback-icon')
                  ?.classList.remove('hidden');
              }}
            />
            <UserIcon className="w-8 h-8 p-1 bg-[#0078d4] rounded-full hidden fallback-icon" />
          </button>
        </div>
      </header>

      {/* 2. Command Bar (Ribbon) - Desktop */}
      <div
        className="h-[46px] bg-white border-b border-[#edebe9] hidden md:flex items-center justify-between px-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)] flex-shrink-0 no-print z-40 overflow-x-auto whitespace-nowrap"
        role="toolbar"
        aria-label="Portfolio command bar"
      >
        <div className="flex items-center gap-1">
          <CommandButton
            icon={<MailIcon className="w-4 h-4 text-[#0078d4]" />}
            label="Email Bruno"
            onClick={handleEmail}
          />
          <CommandButton
            icon={<SaveIcon className="w-4 h-4 text-[#0078d4]" />}
            label="Copy Email"
            onClick={handleCopyEmail}
          />
          <div className="h-5 w-px bg-[#e1dfdd] mx-1" aria-hidden="true"></div>
          <CommandButton
            icon={<ShareIcon className="w-4 h-4 text-[#605e5c]" />}
            label="Share Link"
            onClick={handleShare}
          />
          {onStartTour && (
            <>
              <div className="h-5 w-px bg-[#e1dfdd] mx-1" aria-hidden="true"></div>
              <CommandButton
                icon={<RocketIcon className="w-4 h-4 text-[#0078d4]" />}
                label="Guided Tour"
                onClick={onStartTour}
              />
            </>
          )}
          <div className="h-5 w-px bg-[#e1dfdd] mx-1" aria-hidden="true"></div>
          <CommandButton
            icon={<DownloadIcon className="w-4 h-4 text-[#0078d4]" />}
            label="Export PDF"
            onClick={handlePrintAction}
            highlighted
          />
        </div>

        <a
          href={linkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#005a9e] hover:text-[#004578] px-2.5 py-1.5 rounded-sm hover:bg-[#eff6fc] transition-colors"
        >
          <LinkedinIcon className="w-3.5 h-3.5" />
          <span>LinkedIn</span>
        </a>
      </div>

      {/* 3. Main Layout Area */}
      <div className="flex flex-1 overflow-hidden relative print:block print:overflow-visible">
        {/* Mobile Overlay */}
        {isMobileMenuOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Left Navigation (Sitemap) - Responsive with mobile drawer */}
        <aside
          aria-label="Portfolio sections"
          className={`
            w-[260px] lg:w-[250px] bg-[#f3f2f1] border-r border-[#edebe9] flex flex-col flex-shrink-0 no-print overflow-y-auto
            lg:relative lg:translate-x-0
            fixed inset-y-0 left-0 z-50 transition-transform duration-300 ease-in-out
            ${isMobileMenuOpen ? 'translate-x-0 shadow-xl' : '-translate-x-full lg:translate-x-0'}
          `}
        >
          <div className="flex-1">
            {/* Area Switcher */}
            <div className="h-[48px] flex items-center px-4 border-b border-[#edebe9]/70 mb-2">
              <span className="font-semibold text-[13px] text-[#201f1e]">Portfolio Workspace</span>
              <ChevronDownIcon className="w-3 h-3 ml-auto text-[#605e5c]" />
            </div>

            {/* Mobile Search inside drawer */}
            <div className="px-3 pb-3 md:hidden">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-2.5 pointer-events-none">
                  <SearchIcon className="w-3.5 h-3.5 text-[#0078d4]" />
                </div>
                <input
                  ref={mobileSearchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Search portfolio on mobile"
                  placeholder="Search skills, experience..."
                  className="w-full bg-white text-[#201f1e] border border-[#d2d0ce] rounded-sm py-1.5 pl-8 pr-3 text-xs focus:outline-none focus:border-[#0078d4] focus:ring-1 focus:ring-[#0078d4]"
                />
              </div>
              {searchQuery.length > 1 && (
                <div className="mt-1.5 bg-white border border-[#edebe9] rounded-sm shadow-sm max-h-48 overflow-y-auto">
                  {searchResults.length > 0 ? (
                    searchResults.slice(0, 6).map((result) => (
                      <button
                        key={result.id}
                        type="button"
                        onClick={() => handleSearchResultClick(result.tab)}
                        className="w-full text-left px-2.5 py-2 hover:bg-[#eff6fc] border-b border-[#f3f2f1] last:border-0 text-xs"
                      >
                        <div className="font-semibold text-[#201f1e] truncate">{result.title}</div>
                        <div className="text-[10px] text-[#605e5c]">{result.category}</div>
                      </button>
                    ))
                  ) : (
                    <div className="p-2.5 text-xs text-[#605e5c] text-center">No matches found</div>
                  )}
                </div>
              )}
            </div>

            <nav
              className="flex flex-col pb-4"
              role="tablist"
              aria-label="Primary portfolio navigation"
            >
              <div className="px-4 py-1.5 text-[11px] font-semibold text-[#605e5c] uppercase tracking-wider">
                Overview
              </div>
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => {
                      onTabChange(item.id);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`flex items-center gap-3 px-4 py-2 text-[13px] transition-colors text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0078d4] ${
                      isActive
                        ? 'bg-white font-semibold text-[#005a9e] border-l-[3px] border-[#0078d4] shadow-[0_1px_2px_rgba(0,0,0,0.04)]'
                        : 'hover:bg-[#e8e6e4] text-[#323130] border-l-[3px] border-transparent'
                    }`}
                  >
                    <span className={isActive ? 'text-[#0078d4]' : 'text-[#605e5c]'}>
                      {item.icon}
                    </span>
                    {item.label}
                  </button>
                );
              })}

              <div className="px-4 py-1.5 mt-3 text-[11px] font-semibold text-[#605e5c] uppercase tracking-wider">
                Documents
              </div>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'printable'}
                aria-current={activeTab === 'printable' ? 'page' : undefined}
                onClick={() => {
                  onTabChange('printable');
                  setIsMobileMenuOpen(false);
                }}
                className={`flex items-center gap-3 px-4 py-2 text-[13px] transition-colors text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0078d4] ${
                  activeTab === 'printable'
                    ? 'bg-white font-semibold text-[#005a9e] border-l-[3px] border-[#0078d4] shadow-[0_1px_2px_rgba(0,0,0,0.04)]'
                    : 'hover:bg-[#e8e6e4] text-[#323130] border-l-[3px] border-transparent'
                }`}
              >
                <span className={activeTab === 'printable' ? 'text-[#0078d4]' : 'text-[#605e5c]'}>
                  <DownloadIcon className="w-4 h-4" />
                </span>
                Printable Version (ATS)
              </button>
            </nav>
          </div>

          {/* Sidebar Footer */}
          <div className="p-4 text-xs text-[#605e5c] border-t border-[#edebe9] bg-[#f3f2f1] mt-auto space-y-2">
            <p className="text-center leading-snug">
              Dynamics 365 Unified Interface portfolio built with React, TypeScript &amp; Tailwind.
            </p>
            <p className="text-center text-[10px] text-[#797775] leading-snug">
              Analytics via Google Analytics &amp; Microsoft Clarity.
            </p>
          </div>
        </aside>

        {/* Content Area */}
        <div className="flex-1 flex flex-col overflow-hidden bg-[#faf9f8] print:overflow-visible">
          {/* Form Header */}
          <div className="px-4 sm:px-6 pt-3.5 pb-3 border-b border-[#edebe9] bg-white no-print">
            <div className="flex items-center text-xs text-[#605e5c] mb-1.5">
              <span>Portfolio</span>
              <span className="mx-1.5 text-[#a19f9d]" aria-hidden="true">
                /
              </span>
              <span className="font-medium text-[#323130]">{activeNavLabel}</span>
            </div>

            <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                {/* Entity Image - Dynamics Style */}
                <div className="w-[48px] h-[48px] sm:w-[58px] sm:h-[58px] rounded-full shadow-sm border-2 border-[#deecf9] overflow-hidden flex-shrink-0 bg-white flex items-center justify-center relative">
                  <img
                    src={profileImage}
                    alt="Bruno Maciel Servulo"
                    title="Bruno Maciel Servulo"
                    className="w-full h-full object-cover object-[center_25%]"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                      e.currentTarget.parentElement
                        ?.querySelector('.fallback-initials')
                        ?.classList.remove('hidden');
                    }}
                  />
                  <div className="fallback-initials hidden text-lg font-semibold text-white bg-[#0078d4] w-full h-full flex items-center justify-center">
                    BS
                  </div>
                </div>

                <div className="min-w-0">
                  <h1 className="text-xl sm:text-2xl font-semibold text-[#201f1e] tracking-tight truncate">
                    {title}
                  </h1>
                      <p className="text-xs sm:text-sm text-[#484644] font-medium leading-snug line-clamp-2">
                        {data?.title || 'Dynamics 365 CE Specialist Developer'}
                      </p>
                </div>
              </div>

              {/* Metadata + Mobile Quick Actions */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <div className="hidden lg:flex items-center gap-6">
                  <HeaderField label="Status" value="Open to Roles & Projects" highlight />
                  <HeaderField label="Time Zones" value="LATAM & US (Remote)" />
                  <HeaderField label="Languages" value="PT · EN · ES" />
                </div>

                {/* Compact Quick Actions on Mobile / Tablet */}
                <div className="flex items-center gap-2 md:hidden w-full pt-1">
                  <button
                    type="button"
                    onClick={handleEmail}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#0078d4] hover:bg-[#005a9e] text-white rounded-sm transition-colors"
                  >
                    <MailIcon className="w-3.5 h-3.5" />
                    Contact
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#f3f2f1] hover:bg-[#e1dfdd] text-[#201f1e] border border-[#d2d0ce] rounded-sm transition-colors"
                  >
                    Copy Email
                  </button>
                  <button
                    type="button"
                    onClick={handlePrintAction}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#eff6fc] hover:bg-[#deecf9] text-[#005a9e] border border-[#c7e0f4] rounded-sm transition-colors"
                  >
                    <DownloadIcon className="w-3.5 h-3.5" />
                    PDF
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Scrollable Main Canvas */}
          <main
            ref={mainScrollRef}
            className="flex-1 overflow-y-auto p-2 sm:p-4 scroll-smooth relative print:overflow-visible print:p-0"
            id="main-scroll"
          >
            <div className="max-w-[1200px] mx-auto min-h-[500px] bg-white lg:border border-[#edebe9] lg:shadow-fluent rounded-sm p-4 sm:p-6 lg:p-8 print:w-full print:max-w-none print:border-none print:shadow-none print:p-0 mb-6">
              {children}
            </div>
          </main>
        </div>
      </div>

      {/* Fixed Toast Notification (always visible regardless of scroll position) */}
      {showToast && (
        <button
          onClick={() => setShowToast(false)}
          className="fixed bottom-5 right-5 bg-[#201f1e] text-white px-4 py-2.5 rounded shadow-lg z-[110] text-xs sm:text-sm animate-fade-in-down flex items-center gap-2.5 no-print cursor-pointer hover:bg-[#323130] transition-colors border border-white/10"
          aria-label="Click to dismiss notification"
          aria-live="polite"
          type="button"
        >
          <CheckMarkIcon className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </button>
      )}

      {/* Easter Eggs */}
      {showClippy && (
        <Clippy
          onClose={onClippyClose || (() => {})}
          skill={clippySkill}
          skillMetadata={data?.skill_metadata}
        />
      )}
    </div>
  );
};

const CommandButton: React.FC<{
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  highlighted?: boolean;
}> = ({ icon, label, onClick, highlighted = false }) => (
  <button
    type="button"
    onClick={onClick}
    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm transition-colors text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0078d4] ${
      highlighted
        ? 'bg-[#eff6fc] hover:bg-[#deecf9] text-[#005a9e] border border-[#c7e0f4]'
        : 'hover:bg-[#f3f2f1] text-[#323130]'
    }`}
  >
    <span>{icon}</span>
    <span>{label}</span>
  </button>
);

const HeaderField: React.FC<{ label: string; value: string; highlight?: boolean }> = ({
  label,
  value,
  highlight = false,
}) => (
  <div className="flex flex-col border-l border-[#edebe9] pl-4 first:border-l-0 first:pl-0">
    <span className="text-[11px] text-[#605e5c] leading-tight">{label}</span>
    <span
      className={`text-[13px] font-semibold mt-0.5 flex items-center gap-1.5 whitespace-nowrap ${
        highlight ? 'text-[#107c10]' : 'text-[#201f1e]'
      }`}
    >
      {highlight && (
        <span className="w-2 h-2 rounded-full bg-[#107c10] inline-block" aria-hidden="true" />
      )}
      {value}
    </span>
  </div>
);

export default DynamicsShell;
