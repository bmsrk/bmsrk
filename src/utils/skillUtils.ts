import { Project, SkillMetadata } from '../types';
import { getCompetencyDescription as getStaticCompetencyDescription } from '../constants/competencyDescriptions';
import {
  getSkillDescription as getStaticSkillDescription,
  getSkillUrl as getStaticSkillUrl,
} from '../constants/skillUrls';

/**
 * Normalize a skill string into searchable lowercase tokens (handles parenthetical lists)
 */
const extractSkillTokens = (skill: string): string[] => {
  const normalized = skill.toLowerCase();
  const base = normalized.replace(/\(.*?\)/g, '').trim();
  const insideParens = Array.from(normalized.matchAll(/\((.*?)\)/g))
    .flatMap((m) => (m[1] ? m[1].split(',') : []))
    .map((s) => s.trim())
    .filter(Boolean);

  const tokens = [normalized, base, ...insideParens]
    .flatMap((t) => t.split(/\band\b|&|\/|,/i))
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);

  return Array.from(new Set(tokens));
};

/**
 * Check whether a skill label (including composite labels like "Power Platform (Power Apps, ...)")
 * matches a project's technology list.
 */
export const doesSkillMatchProject = (skill: string, project: Project): boolean => {
  const tokens = extractSkillTokens(skill);
  const projectTechs = project.technologies.map((t) => t.toLowerCase());

  return projectTechs.some((tech) =>
    tokens.some((token) => tech === token || tech.includes(token) || token.includes(tech))
  );
};

/**
 * Get skill description from metadata, falling back to static skill & competency maps
 */
export const getSkillDescription = (
  skill: string,
  skillMetadata?: Record<string, SkillMetadata>
): string => {
  if (skillMetadata?.[skill]?.description) {
    return skillMetadata[skill].description;
  }

  // Try matching base name before parentheses (e.g., "Power Platform (...)" -> "Power Platform")
  const baseSkill = skill.replace(/\s*\(.*?\)\s*/g, '').trim();
  if (skillMetadata?.[baseSkill]?.description) {
    return skillMetadata[baseSkill].description;
  }

  const staticSkill = getStaticSkillDescription(baseSkill);
  if (!staticSkill.startsWith('Documentation and resources for ')) {
    return staticSkill;
  }

  return getStaticCompetencyDescription(baseSkill);
};

/**
 * Get skill learn URL from metadata, falling back to static Microsoft Learn URLs
 */
export const getSkillUrl = (
  skill: string,
  skillMetadata?: Record<string, SkillMetadata>
): string => {
  if (skillMetadata?.[skill]?.learn_url) {
    return skillMetadata[skill].learn_url;
  }

  const baseSkill = skill.replace(/\s*\(.*?\)\s*/g, '').trim();
  if (skillMetadata?.[baseSkill]?.learn_url) {
    return skillMetadata[baseSkill].learn_url;
  }

  return getStaticSkillUrl(baseSkill);
};

/**
 * Get competency/skill description (unified function)
 */
export const getCompetencyDescription = (
  title: string,
  skillMetadata?: Record<string, SkillMetadata>
): string => {
  return getSkillDescription(title, skillMetadata);
};
