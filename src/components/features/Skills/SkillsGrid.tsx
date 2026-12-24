import React from 'react';
import { SkillCategory } from '../../../types';
import {
  CodeIcon,
  ZapIcon,
  CloudIcon,
  CubeIcon,
  RocketIcon,
  UsersIcon,
} from '../../common/Icons';

interface SkillsGridProps {
  skills: SkillCategory[];
  onSkillClick: (skill: string) => void;
}

// One Fluent-style icon per skill category; unknown categories get a neutral code icon.
const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  Architecture: <CubeIcon className="w-4 h-4 text-[#0078d4]" />,
  Development: <CodeIcon className="w-4 h-4 text-[#C71D7E]" />,
  'ALM & CI/CD': <RocketIcon className="w-4 h-4 text-[#8E569E]" />,
  'Azure & API Integration': <CloudIcon className="w-4 h-4 text-[#008AD7]" />,
  'Performance & Troubleshooting': <ZapIcon className="w-4 h-4 text-[#FF8C00]" />,
  'Technical Leadership': <UsersIcon className="w-4 h-4 text-[#107C10]" />,
};

const getIcon = (category: string): React.ReactNode =>
  CATEGORY_ICONS[category] ?? <CodeIcon className="w-4 h-4 text-[#605e5c]" />;

const SkillsGrid: React.FC<SkillsGridProps> = ({ skills, onSkillClick }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 print:block">
      {skills.map((skillGroup) => (
        <div
          key={skillGroup.category}
          className="break-inside-avoid flex flex-col h-full bg-white border border-[#edebe9] rounded-sm shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:shadow-fluent hover:border-[#c7e0f4] transition-all"
        >
          {/* Category Header */}
          <div className="flex items-center justify-between gap-2 p-3.5 border-b border-[#f3f2f1] bg-[#faf9f8]">
            <div className="flex items-center gap-2.5">
              <span className="p-1.5 bg-white rounded-sm border border-[#edebe9] print:hidden">
                {getIcon(skillGroup.category)}
              </span>
              <h3 className="font-bold text-[#201f1e] text-[14px]">{skillGroup.category}</h3>
            </div>
            <span className="text-[11px] font-medium text-[#605e5c]">
              {skillGroup.skills.length} skills
            </span>
          </div>

          {/* Skills list: each skill is a full-width row so that long descriptions wrap cleanly */}
          <ul className="p-4 flex flex-col gap-2">
            {skillGroup.skills.map((skill) => (
              <li key={skill}>
                <button
                  type="button"
                  onClick={() => onSkillClick(skill)}
                  className="w-full flex items-start justify-between gap-3 text-left px-3 py-2 rounded-sm bg-[#f3f2f1] border border-[#e1dfdd] text-[13px] font-medium text-[#201f1e] leading-snug hover:bg-[#eff6fc] hover:border-[#0078d4] hover:text-[#005a9e] transition-all cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0078d4]"
                  title={`Click to see details for ${skill}`}
                >
                  <span>{skill}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
};

export default React.memo(SkillsGrid);
