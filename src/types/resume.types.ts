export interface ContactInfo {
  location: string;
  email: string;
  phone: string;
  linkedin: string;
  github?: string;
  portfolio: string;
  workAuthorization?: string;
}

export interface SkillCategory {
  category: string;
  skills: string[];
}

export interface Achievement {
  title: string;
  description: string;
}

/** The six areas a work highlight can be tagged with. */
export type HighlightArea =
  | 'architecture'
  | 'development'
  | 'alm'
  | 'integration'
  | 'performance'
  | 'leadership';

export interface JobHighlight {
  area: HighlightArea;
  text: string;
}

export interface Job {
  company: string;
  title: string;
  employmentType?: string;
  date: string;
  location: string;
  intro?: string;
  responsibilities: string[];
  highlights?: JobHighlight[];
  technologies?: string[];
}

export interface Education {
  institution: string;
  degree: string;
  year: string;
}

export interface Project {
  id: string;
  title: string;
  role: string;
  customer?: string;
  location?: string;
  date: string;
  description: string;
  challenge?: string;
  solution?: string;
  technologies: string[];
  impact: string[];
}

export interface SkillMetadata {
  description: string;
  learn_url: string;
}

export interface ResumeData {
  name: string;
  title: string;
  contact: ContactInfo;
  summary: string;
  aboutMe?: string[];
  skills: SkillCategory[];
  achievements: Achievement[];
  experience: Job[];
  education: Education[];
  certifications: string[];
  certificationsNote?: string;
  languages: string[];
  projects: Project[];
  skill_metadata?: Record<string, SkillMetadata>;
}
