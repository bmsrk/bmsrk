import React, { useMemo, useState, useEffect } from 'react';
import { Project } from '../../../types';
import { doesSkillMatchProject } from '../../../utils';
import {
  CheckMarkIcon,
  RocketIcon,
  BriefcaseIcon,
  CodeIcon,
  SearchIcon,
  CloseIcon,
} from '../../common/Icons';

interface ProjectsGalleryProps {
  projects: Project[];
  filter: string | null;
  onFilterChange: (tag: string | null) => void;
  initialProjectId?: string | null;
  onInitialProjectHandled?: () => void;
}

const ProjectsGallery: React.FC<ProjectsGalleryProps> = ({
  projects,
  filter,
  onFilterChange,
  initialProjectId = null,
  onInitialProjectHandled,
}) => {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  // Open a specific case study modal when navigated from Summary featured cards
  useEffect(() => {
    if (!initialProjectId) return;
    const match = projects.find((p) => p.id === initialProjectId);
    if (match) {
      setSelectedProject(match);
      onInitialProjectHandled?.();
    }
  }, [initialProjectId, projects, onInitialProjectHandled]);

  // Close case study modal on Escape
  useEffect(() => {
    if (!selectedProject) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedProject(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedProject]);

  // Extract unique segments (Business/Industry)
  const segments = useMemo(() => {
    const s = new Set<string>();
    projects.forEach((p) => {
      if (p.customer) s.add(p.customer);
    });
    return Array.from(s).sort();
  }, [projects]);

  // Extract unique technologies
  const allTechnologies = useMemo(() => {
    const t = new Set<string>();
    projects.forEach((p) => p.technologies.forEach((tech) => t.add(tech)));
    return Array.from(t).sort();
  }, [projects]);

  // Filter logic: Match either exact/fuzzy Technology OR Customer/Segment
  const filteredProjects = useMemo(() => {
    if (!filter) return projects;
    return projects.filter(
      (p) => p.customer === filter || doesSkillMatchProject(filter, p)
    );
  }, [projects, filter]);

  const hasNoFilteredResults = filteredProjects.length === 0 && filter !== null;

  return (
    <div className="space-y-6">
      {/* Introduction Banner */}
      <div className="bg-[#faf9f8] border border-[#edebe9] rounded-sm p-4 flex items-start gap-4">
        <div className="bg-[#eff6fc] p-2.5 rounded-full hidden sm:flex border border-[#deecf9]">
          <RocketIcon className="w-5 h-5 text-[#0078d4]" />
        </div>
        <div>
          <h3 className="text-base font-bold text-[#201f1e] mb-1">
            Enterprise Case Studies &amp; Outcomes
          </h3>
          <p className="text-sm text-[#484644] leading-relaxed">
            Each case study highlights the business challenge, Dynamics 365 / Azure architecture
            decisions, and measurable outcomes. Filter by <strong>Industry</strong> or{' '}
            <strong>Technology</strong>, or open any card for full architectural details.
          </p>
        </div>
      </div>

      {/* Filter Control Board */}
      <div className="bg-white border border-[#edebe9] rounded-sm p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#f3f2f1] pb-3 mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-xs font-bold text-[#605e5c] uppercase tracking-wider">
              Filter Case Studies
            </h3>
            <span className="text-xs text-[#605e5c]">
              ({filteredProjects.length} of {projects.length} shown)
            </span>
            {filter && (
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-semibold bg-[#eff6fc] text-[#005a9e] border border-[#c7e0f4] rounded-full">
                {filter}
                <button
                  type="button"
                  onClick={() => onFilterChange(null)}
                  className="hover:text-[#002050] focus-visible:outline-none"
                  aria-label={`Remove filter ${filter}`}
                >
                  ×
                </button>
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => onFilterChange(null)}
            className={`text-xs font-semibold hover:underline self-start sm:self-auto ${
              filter ? 'text-[#0078d4] cursor-pointer' : 'text-[#a19f9d] cursor-default'
            }`}
            disabled={!filter}
            aria-label={filter ? `Clear filter: ${filter}` : 'No active filters'}
          >
            Clear All Filters
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Industry Dropdown */}
          <div>
            <label
              htmlFor="segment-filter"
              className="flex items-center gap-2 mb-1.5 text-xs font-semibold text-[#201f1e]"
            >
              <BriefcaseIcon className="w-4 h-4 text-[#004578]" />
              <span>Industry Segment</span>
            </label>
            <select
              id="segment-filter"
              value={filter && segments.includes(filter) ? filter : ''}
              onChange={(e) => onFilterChange(e.target.value || null)}
              className="w-full px-3 py-2 text-sm border border-[#8a8886] rounded-sm bg-white text-[#201f1e] focus:outline-none focus:border-[#0078d4] focus:ring-1 focus:ring-[#0078d4] hover:border-[#605e5c] transition-colors"
            >
              <option value="">All Industry Segments</option>
              {segments.map((seg) => (
                <option key={seg} value={seg}>
                  {seg}
                </option>
              ))}
            </select>
          </div>

          {/* Technology Dropdown */}
          <div>
            <label
              htmlFor="tech-filter"
              className="flex items-center gap-2 mb-1.5 text-xs font-semibold text-[#201f1e]"
            >
              <CodeIcon className="w-4 h-4 text-[#C71D7E]" />
              <span>Technology Stack</span>
            </label>
            <select
              id="tech-filter"
              value={filter && allTechnologies.includes(filter) ? filter : ''}
              onChange={(e) => onFilterChange(e.target.value || null)}
              className="w-full px-3 py-2 text-sm border border-[#8a8886] rounded-sm bg-white text-[#201f1e] focus:outline-none focus:border-[#0078d4] focus:ring-1 focus:ring-[#0078d4] hover:border-[#605e5c] transition-colors"
            >
              <option value="">All Technologies</option>
              {allTechnologies.map((tech) => (
                <option key={tech} value={tech}>
                  {tech}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Case Studies Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredProjects.map((project) => (
          <article
            key={project.id}
            className="bg-white border border-[#edebe9] rounded-sm hover:shadow-fluent hover:border-[#c7e0f4] transition-all flex flex-col group h-full animate-fade-in"
          >
            {/* Card Header */}
            <div className="p-4 border-b border-[#f3f2f1] bg-[#faf9f8]/70">
              <div className="flex justify-between items-start gap-2 mb-1.5">
                <h3 className="font-bold text-[#005a9e] text-[15px] leading-snug group-hover:text-[#0078d4] transition-colors">
                  {project.title}
                </h3>
                <span className="text-[11px] font-semibold bg-white border border-[#edebe9] px-2 py-0.5 rounded text-[#484644] whitespace-nowrap">
                  {project.date}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#605e5c] font-medium">
                <span>{project.role}</span>
                {project.customer && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onFilterChange(project.customer || null);
                    }}
                    className={`inline-flex items-center gap-1 hover:text-[#0078d4] hover:underline transition-colors ${
                      filter === project.customer ? 'font-bold text-[#0078d4]' : ''
                    }`}
                    title="Filter by this industry segment"
                  >
                    <span aria-hidden="true">•</span>
                    {project.customer}
                  </button>
                )}
              </div>
            </div>

            {/* Card Body */}
            <div className="p-4 flex-1 flex flex-col">
              <p className="text-[13px] text-[#323130] mb-4 leading-relaxed">
                {project.description}
              </p>

              {/* Impact / Key Results */}
              <div className="mt-auto">
                <h4 className="text-[11px] font-bold text-[#605e5c] uppercase tracking-wider mb-2">
                  Quantified Outcomes
                </h4>
                <ul className="space-y-1.5 mb-4">
                  {project.impact.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-[#201f1e]">
                      <CheckMarkIcon className="w-3.5 h-3.5 text-[#107c10] mt-0.5 flex-shrink-0" />
                      <span className="leading-snug">{item}</span>
                    </li>
                  ))}
                </ul>

                {/* Tech Stack Pills */}
                <div className="flex flex-wrap gap-1.5 pt-3 border-t border-[#f3f2f1] mb-3">
                  {project.technologies.map((tech) => (
                    <button
                      type="button"
                      key={tech}
                      onClick={(e) => {
                        e.stopPropagation();
                        onFilterChange(tech);
                      }}
                      className={`text-[11px] px-2 py-0.5 rounded-sm border cursor-pointer transition-colors ${
                        filter === tech
                          ? 'bg-[#eff6fc] text-[#005a9e] border-[#0078d4] font-semibold'
                          : 'bg-[#faf9f8] text-[#484644] border-[#edebe9] hover:bg-[#eff6fc] hover:border-[#c7e0f4] hover:text-[#005a9e]'
                      }`}
                    >
                      {tech}
                    </button>
                  ))}
                </div>

                {/* Architecture Details Trigger */}
                {(project.challenge || project.solution) && (
                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    className="w-full py-2 px-3 text-xs font-semibold text-[#005a9e] bg-[#eff6fc] hover:bg-[#deecf9] border border-[#c7e0f4] rounded-sm transition-colors text-center"
                  >
                    View Architecture Breakdown →
                  </button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

      {hasNoFilteredResults && (
        <div className="text-center py-12 bg-white border border-[#edebe9] rounded-sm shadow-sm">
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 bg-[#f3f2f1] rounded-full flex items-center justify-center">
              <SearchIcon className="w-8 h-8 text-[#605e5c]" />
            </div>
            <div>
              <p className="text-[#201f1e] text-base font-semibold mb-1">No case studies found</p>
              <p className="text-[#605e5c] text-sm">
                No case studies match the filter: <strong>{filter}</strong>
              </p>
            </div>
            <button
              type="button"
              onClick={() => onFilterChange(null)}
              className="mt-2 px-4 py-2 bg-[#0078d4] text-white text-sm font-semibold rounded-sm hover:bg-[#005a9e] transition-colors"
              aria-label={`Clear filter: ${filter}`}
            >
              Show All Case Studies
            </button>
          </div>
        </div>
      )}

      {/* Case Study Detail Modal */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/50 no-print animate-fade-in"
          onClick={() => setSelectedProject(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-modal-title"
        >
          <div
            className="bg-white rounded-sm border border-[#edebe9] shadow-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 border-b border-[#edebe9] bg-[#faf9f8] flex items-start justify-between gap-4 sticky top-0">
              <div>
                <div className="text-xs font-semibold text-[#0078d4] uppercase tracking-wider mb-1">
                  {selectedProject.customer || 'Enterprise Case Study'} · {selectedProject.date}
                  {selectedProject.location ? ` · ${selectedProject.location}` : ''}
                </div>
                <h3
                  id="case-study-modal-title"
                  className="text-lg font-bold text-[#201f1e] leading-snug"
                >
                  {selectedProject.title}
                </h3>
                <p className="text-xs text-[#605e5c] font-medium mt-0.5">{selectedProject.role}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="p-1.5 text-[#605e5c] hover:text-[#201f1e] hover:bg-[#e1dfdd] rounded-sm transition-colors"
                aria-label="Close case study details"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-5">
              <div>
                <h4 className="text-xs font-bold text-[#605e5c] uppercase tracking-wider mb-1.5">
                  Overview
                </h4>
                <p className="text-sm text-[#323130] leading-relaxed">
                  {selectedProject.description}
                </p>
              </div>

              {selectedProject.challenge && (
                <div className="p-4 bg-[#faf9f8] border-l-[3px] border-[#d83b01] rounded-sm">
                  <h4 className="text-xs font-bold text-[#a4262c] uppercase tracking-wider mb-1">
                    Business &amp; Technical Challenge
                  </h4>
                  <p className="text-sm text-[#323130] leading-relaxed">
                    {selectedProject.challenge}
                  </p>
                </div>
              )}

              {selectedProject.solution && (
                <div className="p-4 bg-[#eff6fc] border-l-[3px] border-[#0078d4] rounded-sm">
                  <h4 className="text-xs font-bold text-[#005a9e] uppercase tracking-wider mb-1">
                    Architecture &amp; Delivery Solution
                  </h4>
                  <p className="text-sm text-[#201f1e] leading-relaxed">
                    {selectedProject.solution}
                  </p>
                </div>
              )}

              <div>
                <h4 className="text-xs font-bold text-[#605e5c] uppercase tracking-wider mb-2">
                  Measurable Impact
                </h4>
                <ul className="space-y-2">
                  {selectedProject.impact.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-[#201f1e]">
                      <CheckMarkIcon className="w-4 h-4 text-[#107c10] mt-0.5 flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-xs font-bold text-[#605e5c] uppercase tracking-wider mb-2">
                  Technology Stack
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedProject.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="text-xs px-2.5 py-1 rounded-sm bg-[#f3f2f1] text-[#323130] border border-[#edebe9] font-medium"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-[#edebe9] bg-[#faf9f8] flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="px-4 py-2 text-xs font-semibold bg-[#0078d4] hover:bg-[#005a9e] text-white rounded-sm transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default React.memo(ProjectsGallery);
