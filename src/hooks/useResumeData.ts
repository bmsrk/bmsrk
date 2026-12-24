import { ResumeApiResponse } from '../types';
import { transformApiResponse } from '../utils/dataTransformers';
import resumeApi from '../data/resume_data.json';

const resumeData = transformApiResponse(resumeApi as ResumeApiResponse);

export const useResumeData = () => {
  return { resumeData, loading: false, error: null };
};
