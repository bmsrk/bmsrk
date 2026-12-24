import React, { useState, useEffect } from 'react';
import { Job } from '../../../types';
import { MapPinIcon, ClockIcon, ChevronDownIcon, ChevronRightIcon } from '../../common/Icons';

interface ExperienceItemProps {
  job: Job;
  defaultExpanded?: boolean;
  forceExpanded?: boolean | null;
  onTechClick?: (tech: string) => void;
}

const LOCATION_CLASS =
  'flex items-center gap-1.5 text-xs text-[#605e5c] mb-3.5 mt-3 print:hidden w-fit transition-colors';

const ExperienceItem: React.FC<ExperienceItemProps> = ({
  job,
  defaultExpanded = false,
  forceExpanded = null,
  onTechClick,
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  // A remote role has no place to show on a map.
  const isRemote = /^remote$/i.test(job.location);

  useEffect(() => {
    if (forceExpanded !== null) {
      setIsExpanded(forceExpanded);
    }
  }, [forceExpanded]);

  const toggle = () => setIsExpanded((prev) => !prev);

  return (
    <div className="relative group">
      {/* Timeline Node (Dot) - Interactive */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          toggle();
        }}
        className={`absolute -left-[36px] md:-left-[48px] top-5 h-[14px] w-[14px] rounded-full border-[2px] border-white shadow-sm ring-1 transition-all duration-300 z-10 print:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0078d4] cursor-pointer ${
          isExpanded
            ? 'bg-[#0078d4] ring-[#0078d4] scale-125'
            : 'bg-white ring-[#e1dfdd] group-hover:bg-[#0078d4] group-hover:ring-[4px] group-hover:ring-[#c7e0f4] group-hover:scale-125'
        }`}
        aria-label={isExpanded ? `Collapse ${job.title} at ${job.company}` : `Expand ${job.title} at ${job.company}`}
        title={isExpanded ? 'Collapse' : 'Expand'}
      />

      {/* Horizontal Connector Line */}
      <div
        className={`absolute -left-[28px] md:-left-[40px] top-[26px] w-[28px] md:w-[32px] h-[2px] hidden md:block print:hidden transition-colors duration-300 ${
          isExpanded ? 'bg-[#0078d4]' : 'bg-[#e1dfdd]'
        }`}
      ></div>

      {/* Main Card */}
      <div
        className={`bg-white rounded-sm border transition-all duration-300 relative print:border-none print:shadow-none print:p-0 print:mb-6 ${
          isExpanded
            ? 'border-[#0078d4] shadow-fluent'
            : 'border-[#edebe9] hover:border-[#c7e0f4] hover:shadow-fluent'
        }`}
      >
        {/* Header (Always visible & Keyboard Accessible) */}
        <button
          type="button"
          className="w-full text-left p-4 cursor-pointer flex items-start gap-3 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0078d4]"
          onClick={toggle}
          aria-expanded={isExpanded}
        >
          {/* Caret Icon */}
          <div className="mt-0.5 text-[#605e5c] transition-transform duration-200 print:hidden flex-shrink-0">
            {isExpanded ? (
              <ChevronDownIcon className="w-4 h-4 text-[#0078d4]" />
            ) : (
              <ChevronRightIcon className="w-4 h-4" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-1.5">
              <div>
                <h3
                  className={`text-[15px] font-bold transition-colors duration-200 ${
                    isExpanded ? 'text-[#0078d4]' : 'text-[#201f1e] group-hover:text-[#005a9e]'
                  }`}
                >
                  {job.title}
                </h3>
                <div className="flex flex-wrap items-center gap-2 mt-0.5">
                  <span className="text-[13px] font-semibold text-[#484644]">{job.company}</span>
                  {job.employmentType && (
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#f3f2f1] text-[#484644] border border-[#e1dfdd]">
                      {job.employmentType}
                    </span>
                  )}
                </div>
              </div>

              {/* Compact Meta Data for Header */}
              <div className="flex items-center gap-2 mt-1 md:mt-0 text-xs min-w-fit">
                <span
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-sm font-medium transition-colors duration-200 ${
                    isExpanded
                      ? 'bg-[#eff6fc] text-[#005a9e]'
                      : 'bg-[#f3f2f1] text-[#605e5c]'
                  } print:bg-transparent print:text-black print:p-0`}
                >
                  <ClockIcon className="w-3.5 h-3.5 print:hidden" />
                  {job.date}
                </span>
              </div>
            </div>
          </div>
        </button>

        {/* Expanded Content */}
        <div
          className={`overflow-hidden transition-all duration-300 ease-in-out ${
            isExpanded ? 'max-h-[4000px] opacity-100' : 'max-h-0 opacity-0'
          } print:max-h-none print:opacity-100`}
        >
          <div className="px-4 pb-5 pl-[40px] sm:pl-[44px] print:pl-0 pt-0 border-t border-[#f3f2f1] print:border-none">
            {/* Location row */}
            {isRemote ? (
              <div className={LOCATION_CLASS}>
                <MapPinIcon className="w-3.5 h-3.5" />
                <span>{job.location}</span>
              </div>
            ) : (
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(job.location)}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className={`${LOCATION_CLASS} hover:text-[#0078d4] hover:underline`}
                title="View location"
              >
                <MapPinIcon className="w-3.5 h-3.5" />
                <span>{job.location}</span>
              </a>
            )}

            {job.intro && (
              <div className="mb-4 text-[13px] text-[#323130] bg-[#faf9f8] p-3 rounded-sm border-l-[3px] border-[#0078d4] print:bg-transparent print:border-none print:p-0 leading-relaxed">
                {job.intro}
              </div>
            )}

            <h4 className="text-[11px] font-bold text-[#605e5c] uppercase tracking-wider mb-2 print:hidden">
              Key Achievements &amp; Impact
            </h4>
            <ul className="list-disc ml-4 space-y-2 text-[13px] text-[#323130] marker:text-[#0078d4] print:marker:text-black">
              {job.responsibilities.map((resp, idx) => (
                <li key={idx} className="pl-1 leading-relaxed">
                  {resp}
                </li>
              ))}
            </ul>

            {/* Tech Stack Pills */}
            {job.technologies && job.technologies.length > 0 && (
              <div className="mt-4 pt-3 border-t border-[#f3f2f1] flex flex-wrap gap-1.5 print:hidden">
                {job.technologies.map((tech, i) =>
                  onTechClick ? (
                    <button
                      type="button"
                      key={i}
                      onClick={() => onTechClick(tech)}
                      className="px-2 py-0.5 bg-[#f3f2f1] hover:bg-[#eff6fc] text-[#484644] hover:text-[#005a9e] text-[11px] rounded-sm border border-[#edebe9] hover:border-[#c7e0f4] transition-colors cursor-pointer"
                      title={`View matching work for ${tech}`}
                    >
                      {tech}
                    </button>
                  ) : (
                    <span
                      key={i}
                      className="px-2 py-0.5 bg-[#f3f2f1] text-[#605e5c] text-[11px] rounded-sm border border-[#edebe9]"
                    >
                      {tech}
                    </span>
                  )
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExperienceItem;
