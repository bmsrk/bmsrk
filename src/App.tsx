import React, { useState, useCallback, useEffect } from 'react';
import { useResumeContext } from './context/ResumeContext';
import {
  Section,
  FormField,
  MailIcon,
  PhoneIcon,
  MapPinIcon,
  LinkedinIcon,
  GlobeIcon,
  CheckMarkIcon,
  InfoIcon,
  SEO,
  DownloadIcon,
  RocketIcon,
  CodeIcon,
  ServerIcon,
  CloudIcon,
  UsersIcon,
} from './components/common';
import { DynamicsShell } from './components/layout';
import {
  ExperienceItem,
  SkillsGrid,
  PrintableResume,
  HelpPage,
  RecruiterPitchMode,
  AchievementNotification,
  ACHIEVEMENTS,
  Achievement,
} from './components/features';
import { useOnboardingStorage } from './hooks';

const VALID_TABS = new Set([
  'summary',
  'experience',
  'skills',
  'qualifications',
  'about',
  'help',
  'printable',
]);

const getInitialTab = (): string => {
  if (typeof window === 'undefined') return 'summary';
  const hash = window.location.hash.replace('#', '').toLowerCase();
  return VALID_TABS.has(hash) ? hash : 'summary';
};

const EXECUTIVE_METRICS = [
  {
    value: '15+ Years',
    label: 'Dynamics 365 & Power Platform',
    detail: 'Hands-on since Dynamics CRM 2011',
  },
  {
    value: '10,000+ Users',
    label: 'Multi-Country CRM Scale',
    detail: '30% faster data access, 20% less downtime',
  },
  {
    value: '50,000+ / Day',
    label: 'Azure & SAP Transactions',
    detail: 'Decoupled Service Bus & Functions',
  },
  {
    value: 'Dev → Prod',
    label: 'Full Application Lifecycle',
    detail: 'CI/CD on Azure DevOps and GitHub Actions',
  },
];

const ARCHITECTURE_PILLARS = [
  {
    title: 'Low-Code First, Pro-Code When It Counts',
    description:
      'Use Power Platform native capabilities for speed and maintainability, reserving C# plugins, Azure Functions, and TypeScript/React PCF controls for complex domain logic.',
    icon: <CodeIcon className="w-5 h-5 text-[#0078d4]" />,
  },
  {
    title: 'Dataverse Performance & Storage Discipline',
    description:
      'Design clean relational models, role-based security, caching strategies, and Azure Blob offloading to keep high-volume environments fast and cost-efficient.',
    icon: <ServerIcon className="w-5 h-5 text-[#005a9e]" />,
  },
  {
    title: 'Resilient Cloud-Native Integrations',
    description:
      'Replace brittle point-to-point syncs with decoupled Azure Service Bus, Logic Apps, and API Management patterns built for 99.9% reliability.',
    icon: <CloudIcon className="w-5 h-5 text-[#008AD7]" />,
  },
  {
    title: 'Global Cross-Functional Leadership',
    description:
      'Partner directly with C-level stakeholders and engineering teams in Portuguese, English, or Spanish—establishing ALM governance, CI/CD pipelines, and code quality standards.',
    icon: <UsersIcon className="w-5 h-5 text-[#107C10]" />,
  },
];

const App: React.FC = () => {
  const { resumeData, loading } = useResumeContext();
  const { markTourCompleted } = useOnboardingStorage();
  const [activeTab, setActiveTabState] = useState<string>(getInitialTab);
  const [clippySkill, setClippySkill] = useState<string | undefined>(undefined);
  const [showClippy, setShowClippy] = useState(false);
  const [showPitchMode, setShowPitchMode] = useState(false);
  const [generatePDFFunction, setGeneratePDFFunction] = useState<(() => void) | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [expandAllExperience, setExpandAllExperience] = useState<boolean | null>(null);

  // Live achievements state (shared with HelpPage & auto-unlocks Completionist)
  const [achievements, setAchievements] = useState<Achievement[]>(ACHIEVEMENTS);
  const [currentAchievement, setCurrentAchievement] = useState<Achievement | null>(null);

  const unlockAchievement = useCallback((achievementId: string) => {
    setAchievements((prev) => {
      const target = prev.find((a) => a.id === achievementId);
      if (!target || target.unlocked) return prev;

      let updated = prev.map((a) => (a.id === achievementId ? { ...a, unlocked: true } : a));
      const unlockedTarget = updated.find((a) => a.id === achievementId);

      // Auto-unlock Completionist once every other achievement is unlocked
      const allOthersUnlocked = updated
        .filter((a) => a.id !== 'completionist')
        .every((a) => a.unlocked);
      const completionist = updated.find((a) => a.id === 'completionist');

      if (allOthersUnlocked && completionist && !completionist.unlocked) {
        updated = updated.map((a) => (a.id === 'completionist' ? { ...a, unlocked: true } : a));
        const unlockedCompletionist = updated.find((a) => a.id === 'completionist');
        if (unlockedCompletionist) {
          setCurrentAchievement(unlockedCompletionist);
        }
      } else if (unlockedTarget) {
        setCurrentAchievement(unlockedTarget);
      }

      return updated;
    });
  }, []);

  // Sync activeTab with URL hash for deep-linking and browser back/forward
  const setActiveTab = useCallback((tab: string) => {
    const safeTab = VALID_TABS.has(tab) ? tab : 'summary';
    setActiveTabState(safeTab);
    if (typeof window !== 'undefined') {
      const nextHash = safeTab === 'summary' ? '' : `#${safeTab}`;
      const nextUrl = `${window.location.pathname}${window.location.search}${nextHash}`;
      const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      if (currentUrl !== nextUrl) {
        window.history.pushState(null, '', nextUrl);
      }
    }
  }, []);

  useEffect(() => {
    const hash = window.location.hash.replace('#', '').toLowerCase();
    if (hash && !VALID_TABS.has(hash)) {
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${window.location.search}`
      );
    }

    const handleHistoryChange = () => {
      setActiveTabState(getInitialTab());
    };
    window.addEventListener('hashchange', handleHistoryChange);
    window.addEventListener('popstate', handleHistoryChange);
    return () => {
      window.removeEventListener('hashchange', handleHistoryChange);
      window.removeEventListener('popstate', handleHistoryChange);
    };
  }, []);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const handleGeneratePDFCallback = useCallback((fn: () => void) => {
    setGeneratePDFFunction(() => fn);
  }, []);

  const handleSkillClick = (skill: string) => {
    setClippySkill(skill);
    setShowClippy(true);
  };

  const handleCompetencyClick = (competencyTitle: string) => {
    setClippySkill(competencyTitle);
    setShowClippy(true);
  };

  const handleStartPitchMode = useCallback(() => {
    setShowPitchMode(true);
  }, []);

  const handlePitchModeComplete = useCallback(() => {
    setShowPitchMode(false);
    markTourCompleted();
    unlockAchievement('tourist');
  }, [markTourCompleted, unlockAchievement]);

  const handleCopyEmailInline = (email: string) => {
    navigator.clipboard
      .writeText(email)
      .then(() => {
        setCopiedEmail(true);
        setTimeout(() => setCopiedEmail(false), 2500);
      })
      .catch(() => {
        window.location.href = `mailto:${email}`;
      });
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-[#f3f2f1] gap-4">
        <div className="relative w-12 h-12">
          <div className="absolute top-0 left-0 w-full h-full border-4 border-[#0078d4] border-t-transparent rounded-full animate-spin"></div>
        </div>
        <div className="text-[#0078d4] font-semibold">Loading Dynamics 365 Portfolio...</div>
        <div className="text-[#605e5c] text-sm">Loading skills and experience</div>
      </div>
    );
  }

  if (!resumeData) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-[#f3f2f1] gap-4 p-4">
        <div className="bg-white border border-red-200 rounded-md p-8 max-w-md shadow-fluent">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
              <span className="text-red-600 text-2xl">⚠️</span>
            </div>
            <div>
              <h2 className="text-lg font-bold text-red-900">Error Loading Data</h2>
              <p className="text-sm text-red-700">Unable to load portfolio information</p>
            </div>
          </div>
          <p className="text-sm text-[#605e5c] mb-4">
            There was a problem loading the portfolio data. Please try refreshing the page.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="w-full px-4 py-2 bg-[#0078d4] text-white font-semibold rounded-sm hover:bg-[#005a9e] transition-colors"
          >
            Refresh Page
          </button>
        </div>
      </div>
    );
  }

  const {
    name,
    title,
    contact,
    summary,
    aboutMe,
    skills,
    achievements: coreCompetencies,
    experience,
    education,
    certifications,
    certificationsNote,
    languages,
  } = resumeData;

  return (
    <>
      <DynamicsShell
        onPrint={handlePrint}
        title={name}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        data={resumeData}
        clippySkill={clippySkill}
        showClippy={showClippy}
        onClippyClose={() => {
          setShowClippy(false);
          setClippySkill(undefined);
        }}
        onProfileClick={() => {
          setClippySkill(undefined);
          setShowClippy(true);
        }}
        onGeneratePDF={handleGeneratePDFCallback}
        onStartTour={handleStartPitchMode}
        onUnlockAchievement={unlockAchievement}
      >
        <SEO />

        {/* TAB: PRINTABLE VERSION (ATS FRIENDLY) */}
        {activeTab === 'printable' ? (
          <PrintableResume data={resumeData} onDownloadPDF={generatePDFFunction || undefined} />
        ) : (
          <>
            {/* Hidden on screen, printed cleanly when pressing Ctrl+P from any tab */}
            <div className="print-only">
              <PrintableResume data={resumeData} />
            </div>

            <div className="print:hidden">
              {/* TAB: EXECUTIVE SUMMARY */}
              <div className={`tab-content ${activeTab === 'summary' ? 'block' : 'hidden'}`}>
                {/* Dual-Audience Hero Banner */}
                <div className="mb-6 p-5 sm:p-6 rounded-sm bg-gradient-to-r from-[#eff6fc] via-white to-[#faf9f8] border border-[#c7e0f4]">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
                    <div className="max-w-3xl">
                      <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#005a9e] bg-white px-2.5 py-1 rounded-full border border-[#c7e0f4] mb-3">
                        <span className="w-2 h-2 rounded-full bg-[#107c10]" aria-hidden="true" />
                        Available for Dynamics 365 CE developer and architect roles, remote
                      </div>
                      <h2 className="text-xl sm:text-2xl font-bold text-[#201f1e] tracking-tight leading-snug mb-2">
                        Hands-On Dynamics 365 CE Development: Plugins, Dataverse, Power Platform
                        &amp; Azure Integrations
                      </h2>
                      <p className="text-sm text-[#323130] leading-relaxed max-w-[70ch]">
                        {summary}
                      </p>
                    </div>

                    <div className="flex flex-wrap lg:flex-col gap-2.5 lg:min-w-[250px]">
                      <a
                        href={`mailto:${contact.email}?subject=Dynamics%20365%20Developer%20Opportunity`}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0078d4] hover:bg-[#005a9e] text-white text-sm font-semibold rounded-sm shadow-sm transition-colors"
                      >
                        <MailIcon className="w-4 h-4" />
                        Get in Touch
                      </a>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveTab('experience')}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-white hover:bg-[#f3f2f1] text-[#201f1e] border border-[#8a8886] text-xs font-semibold rounded-sm transition-colors whitespace-nowrap"
                        >
                          <RocketIcon className="w-3.5 h-3.5 text-[#0078d4]" />
                          Experience
                        </button>
                        <button
                          type="button"
                          onClick={() => generatePDFFunction?.()}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-white hover:bg-[#eff6fc] text-[#005a9e] border border-[#0078d4] text-xs font-semibold rounded-sm transition-colors whitespace-nowrap"
                        >
                          <DownloadIcon className="w-3.5 h-3.5" />
                          ATS PDF
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Executive KPI Strip */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
                  {EXECUTIVE_METRICS.map((metric) => (
                    <div
                      key={metric.label}
                      className="bg-white border border-[#edebe9] rounded-sm p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-[#c7e0f4] hover:shadow-fluent transition-all"
                    >
                      <div className="text-xl sm:text-2xl font-bold text-[#0078d4] tracking-tight">
                        {metric.value}
                      </div>
                      <div className="text-xs font-semibold text-[#201f1e] mt-1">{metric.label}</div>
                      <div className="text-[11px] text-[#605e5c] mt-0.5 leading-snug">
                        {metric.detail}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Two-Column Dynamics Entity Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Left Column - Profile & Direct Contact (4/12) */}
                  <div className="lg:col-span-4 space-y-6">
                    <div className="bg-[#faf9f8] border border-[#edebe9] p-4 rounded-sm">
                      <Section title="Profile Overview">
                        <FormField label="Full Name" value={name} />
                        <FormField label="Primary Focus" value={title} />
                        <FormField
                          label="Work Authorization"
                          value={contact.workAuthorization || 'Remote - LATAM and US time zones'}
                        />
                        <FormField label="Languages" value={languages.join(' · ')} />
                      </Section>

                      <Section title="Direct Contact" className="mb-0">
                        <FormField
                          label="Email"
                          value={contact.email}
                          isLink
                          href={`mailto:${contact.email}`}
                          icon={<MailIcon />}
                        />
                        <div className="mb-3 -mt-1">
                          <button
                            type="button"
                            onClick={() => handleCopyEmailInline(contact.email)}
                            className="text-xs font-semibold text-[#005a9e] hover:text-[#004578] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0078d4] rounded-sm"
                          >
                            {copiedEmail ? '✓ Email copied to clipboard' : 'Copy email address'}
                          </button>
                        </div>
                        <FormField label="Location" value={contact.location} icon={<MapPinIcon />} />
                        <FormField
                          label="LinkedIn"
                          value={contact.linkedin.replace('linkedin.com/in/', 'in/')}
                          isLink
                          href={`https://${contact.linkedin}`}
                          icon={<LinkedinIcon />}
                        />
                        {contact.github && (
                          <FormField
                            label="GitHub"
                            value={contact.github}
                            isLink
                            href={`https://${contact.github}`}
                            icon={<CodeIcon />}
                          />
                        )}
                        <FormField
                          label="Portfolio"
                          value={contact.portfolio}
                          isLink
                          href={`https://${contact.portfolio}`}
                          icon={<GlobeIcon />}
                        />
                        {contact.phone && !/upon request/i.test(contact.phone) && (
                          <FormField label="Phone" value={contact.phone} icon={<PhoneIcon />} />
                        )}
                      </Section>
                    </div>
                  </div>

                  {/* Right Column - Core Competencies (8/12) */}
                  <div className="lg:col-span-8 space-y-6">
                    <Section title="Core Competencies (click any item for details)">
                      <div className="border border-[#edebe9] rounded-sm overflow-hidden bg-white">
                        <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0">
                          {coreCompetencies.map((comp, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() => handleCompetencyClick(comp.title)}
                              className="p-3.5 border-b border-r border-[#edebe9] hover:bg-[#eff6fc] transition-colors flex items-center gap-2.5 text-left cursor-pointer group w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0078d4]"
                              aria-label={`Learn more about ${comp.title}`}
                            >
                              <CheckMarkIcon className="w-4 h-4 text-[#0078d4] flex-shrink-0" />
                              <span className="text-[13px] font-semibold text-[#201f1e] flex-1">
                                {comp.title}
                              </span>
                              <InfoIcon className="w-3.5 h-3.5 text-[#605e5c] opacity-60 group-hover:opacity-100 group-hover:text-[#0078d4] transition-opacity flex-shrink-0" />
                            </button>
                          ))}
                        </div>
                      </div>
                    </Section>
                  </div>
                </div>
              </div>

              {/* TAB: MY STORY & ARCHITECTURE PHILOSOPHY */}
              <div className={`tab-content ${activeTab === 'about' ? 'block' : 'hidden'}`}>
                <div className="mb-6 pb-3 border-b border-[#edebe9]">
                  <h2 className="text-xl font-semibold text-[#201f1e]">
                    My Story &amp; Architecture Philosophy
                  </h2>
                  <p className="text-sm text-[#605e5c] mt-0.5">
                    15+ years from functional consultant to hands-on Dynamics 365 CE developer and
                    solution architect
                  </p>
                </div>

                <div className="space-y-8">
                  <Section title="Career Narrative">
                    <div className="bg-[#faf9f8] p-6 md:p-8 border border-[#edebe9] rounded-sm max-w-4xl">
                      {aboutMe &&
                        aboutMe.map((paragraph, idx) => (
                          <p
                            key={idx}
                            className="text-[14px] leading-7 text-[#323130] mb-5 last:mb-0 max-w-[72ch]"
                          >
                            {paragraph}
                          </p>
                        ))}
                    </div>
                  </Section>

                  <Section title="Engineering & Architecture Principles" className="mb-0">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {ARCHITECTURE_PILLARS.map((pillar) => (
                        <div
                          key={pillar.title}
                          className="bg-white border border-[#edebe9] rounded-sm p-5 hover:border-[#c7e0f4] hover:shadow-fluent transition-all"
                        >
                          <div className="flex items-center gap-3 mb-2.5">
                            <div className="p-2 bg-[#eff6fc] rounded-sm border border-[#deecf9]">
                              {pillar.icon}
                            </div>
                            <h3 className="text-sm font-bold text-[#201f1e]">{pillar.title}</h3>
                          </div>
                          <p className="text-[13px] text-[#484644] leading-relaxed">
                            {pillar.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </Section>
                </div>
              </div>

              {/* TAB: EXPERIENCE */}
              <div className={`tab-content ${activeTab === 'experience' ? 'block' : 'hidden'}`}>
                <div className="mb-6 pb-3 border-b border-[#edebe9] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-semibold text-[#201f1e]">
                      Professional Experience
                    </h2>
                    <p className="text-sm text-[#605e5c] mt-0.5">
                      {`Chronological track record across consulting and full-time roles (${experience.length} roles)`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setExpandAllExperience(true)}
                      className="px-3 py-1.5 text-xs font-semibold text-[#005a9e] bg-[#eff6fc] hover:bg-[#deecf9] border border-[#c7e0f4] rounded-sm transition-colors"
                    >
                      Expand All
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandAllExperience(false)}
                      className="px-3 py-1.5 text-xs font-semibold text-[#323130] bg-[#f3f2f1] hover:bg-[#e1dfdd] border border-[#d2d0ce] rounded-sm transition-colors"
                    >
                      Collapse All
                    </button>
                  </div>
                </div>

                {/* Timeline Container */}
                <div className="relative mt-2 ml-2 md:ml-4 border-l-[2px] border-[#e1dfdd] pl-7 md:pl-10 space-y-5 py-2">
                  {experience.map((job, index) => (
                    <ExperienceItem
                      key={`${job.company}-${job.date}-${index}`}
                      job={job}
                      defaultExpanded={index < 2}
                      forceExpanded={expandAllExperience}
                    />
                  ))}
                </div>
              </div>

              {/* TAB: SKILLS */}
              <div className={`tab-content ${activeTab === 'skills' ? 'block' : 'hidden'}`}>
                <div className="mb-6 pb-3 border-b border-[#edebe9]">
                  <h2 className="text-xl font-semibold text-[#201f1e]">Core Technical Skills</h2>
                  <p className="text-sm text-[#605e5c] mt-0.5">Click a skill for details</p>
                </div>
                <SkillsGrid skills={skills} onSkillClick={handleSkillClick} />
              </div>

              {/* TAB: HELP */}
              <div className={`tab-content ${activeTab === 'help' ? 'block' : 'hidden'}`}>
                <HelpPage onStartTour={handleStartPitchMode} achievements={achievements} />
              </div>

              {/* TAB: QUALIFICATIONS */}
              <div
                className={`tab-content ${activeTab === 'qualifications' ? 'block' : 'hidden'}`}
              >
                <div className="mb-6 pb-3 border-b border-[#edebe9]">
                  <h2 className="text-xl font-semibold text-[#201f1e]">
                    Qualifications &amp; Credentials
                  </h2>
                  <p className="text-sm text-[#605e5c] mt-0.5">
                    Microsoft certifications previously held, academic background, and languages
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Left Col: Education & Languages */}
                  <div className="space-y-8">
                    <Section title="Education">
                      {education.map((edu, index) => (
                        <div
                          key={index}
                          className="flex gap-4 p-4 bg-white border border-[#edebe9] rounded-sm hover:shadow-fluent transition-shadow"
                        >
                          <div className="w-12 h-12 bg-[#eff6fc] flex items-center justify-center rounded-sm text-[#0078d4] flex-shrink-0">
                            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M12 3L1 9l11 6 9-4.91V17h2V9L12 3zM3.51 9L12 4.36 20.49 9 12 13.64 3.51 9zM12 16c-3.31 0-6-2.69-6-6v-1.5l6 3.27 6-3.27V10c0 3.31-2.69 6-6 6z" />
                            </svg>
                          </div>
                          <div>
                            <h3 className="text-[15px] font-bold text-[#201f1e]">
                              {edu.institution}
                            </h3>
                            <div className="text-[13px] text-[#323130] mt-1">{edu.degree}</div>
                            <div className="text-xs text-[#605e5c] mt-1 font-semibold">
                              Graduated {edu.year}
                            </div>
                          </div>
                        </div>
                      ))}
                    </Section>

                    <Section title="Languages">
                      <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-1 lg:grid-cols-3 gap-2.5">
                        {languages.map((lang, index) => (
                          <div
                            key={index}
                            className="flex items-center justify-between text-sm p-3 bg-white border border-[#edebe9] rounded-sm"
                          >
                            <span className="font-semibold text-[#201f1e]">
                              {lang.split('(')[0]?.trim()}
                            </span>
                            <span className="text-[#005a9e] bg-[#eff6fc] px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">
                              {lang.split('(')[1]?.replace(')', '') || 'Native'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </Section>
                  </div>

                  {/* Right Col: Certifications */}
                  <div>
                    <Section title="Microsoft Certifications (previously held)">
                      {certificationsNote && (
                        <p className="mb-3 text-xs text-[#605e5c]">{certificationsNote}</p>
                      )}
                      <div className="bg-white border border-[#edebe9] rounded-sm overflow-hidden">
                        {certifications.map((cert, index) => (
                          <div
                            key={index}
                            className="flex items-start gap-3 p-3.5 border-b border-[#edebe9] last:border-0 hover:bg-[#faf9f8] transition-colors"
                          >
                            <div className="mt-0.5 min-w-[18px] text-[#0078d4]">
                              <CheckMarkIcon className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="text-[13px] font-semibold text-[#201f1e] leading-snug">
                                {cert}
                              </div>
                              <div className="text-[11px] text-[#605e5c] mt-0.5">
                                Issued by Microsoft
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </Section>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </DynamicsShell>

      {/* Recruiter / Client Guided Tour - Triggered on demand */}
      {showPitchMode && (
        <RecruiterPitchMode
          onClose={() => setShowPitchMode(false)}
          data={resumeData}
          onNavigateToTab={setActiveTab}
          onComplete={handlePitchModeComplete}
        />
      )}

      {/* Achievement Unlock Notification */}
      {currentAchievement && (
        <AchievementNotification
          achievement={currentAchievement}
          onDismiss={() => setCurrentAchievement(null)}
        />
      )}
    </>
  );
};

export default App;
