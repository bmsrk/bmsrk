import { HighlightArea, SkillMetadata } from './resume.types';

export interface PersonalApiResponse {
  name: string;
  title: string;
  location: string;
  email: string;
  phone: string;
  linkedin: string;
  github?: string;
  portfolio: string;
  work_authorization?: string;
}

export interface JobHighlightApiResponse {
  area: HighlightArea;
  text: string;
}

export interface JobApiResponse {
  company: string;
  position: string;
  employment_type?: string;
  start_date: string;
  end_date: string;
  location: string;
  description?: string;
  /** Plain bullet list; used only when `highlights` is absent. */
  achievements?: string[];
  highlights?: JobHighlightApiResponse[];
  technologies: string[];
}

export interface EducationApiResponse {
  institution: string;
  degree: string;
  graduation_year: string;
}

export interface CertificationApiResponse {
  name: string;
  issuer?: string;
  date?: string;
}

export interface LanguageApiResponse {
  language: string;
  proficiency: string;
}

export interface ProjectApiResponse {
  project_name: string;
  role: string;
  client_industry: string;
  location?: string;
  year: string;
  description: string;
  challenge?: string;
  solution?: string;
  technologies: string[];
  key_results: string[];
}

export interface ResumeApiResponse {
  personal: PersonalApiResponse;
  professional_summary: string;
  about_me?: string[];
  core_competencies: string[];
  technical_skills: Record<string, string[]>;
  professional_experience: JobApiResponse[];
  education: EducationApiResponse[];
  certifications: CertificationApiResponse[];
  certifications_note?: string;
  languages: LanguageApiResponse[];
  key_projects: ProjectApiResponse[];
  skill_metadata?: Record<string, SkillMetadata>;
}
