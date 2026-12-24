import React from 'react';
import { ResumeData } from '../../../types';

const SECTION_HEADING =
  'text-sm font-bold uppercase tracking-wider border-b border-gray-300 mb-2 pb-1 print:break-after-avoid-page';

interface PrintableResumeProps {
  data: ResumeData;
  onDownloadPDF?: () => void;
}

const PrintableResume: React.FC<PrintableResumeProps> = ({ data, onDownloadPDF }) => {
  const {
    name,
    title,
    contact,
    summary,
    skills,
    experience,
    education,
    certifications,
    certificationsNote,
    languages,
  } = data;

  const phone =
    contact.phone && !/upon request/i.test(contact.phone) ? contact.phone : undefined;

  return (
    <div className="bg-white text-black">
      {/* Download Banner - Not included in PDF or print */}
      {onDownloadPDF && (
        <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3 p-3 bg-[#eff6fc] border border-[#c7e0f4] rounded-sm">
          <div className="text-xs text-[#323130] max-w-md leading-relaxed">
            <strong className="text-[#005a9e]">ATS-Optimized Format:</strong> Download PDF creates
            a text-based file that applicant tracking systems can read. Ctrl+P also works from any
            tab.
          </div>
          <button
            type="button"
            onClick={onDownloadPDF}
            className="bg-[#0078d4] hover:bg-[#005a9e] text-white text-sm font-semibold py-2 px-5 rounded-sm transition-colors inline-flex items-center gap-2 shadow-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            Download PDF
          </button>
        </div>
      )}

      {/* Main Resume Content */}
      <div id="printable-resume" className="mx-auto max-w-[210mm] print:max-w-none">
        {/* Header */}
        <div className="border-b-2 border-gray-800 pb-4 mb-5 print:break-after-avoid-page print:break-inside-avoid-page">
          <h2 className="text-3xl font-bold uppercase tracking-tight mb-1">{name}</h2>
          <p className="text-lg font-medium text-gray-700 mb-3">{title}</p>
          <div className="text-xs sm:text-sm text-gray-700 flex flex-wrap gap-x-4 gap-y-1">
            {contact.location && <span>Location: {contact.location}</span>}
            {contact.workAuthorization && <span>{contact.workAuthorization}</span>}
            {contact.email && <span>Email: {contact.email}</span>}
            {phone && <span>Phone: {phone}</span>}
            {contact.linkedin && <span>LinkedIn: {contact.linkedin}</span>}
            {contact.github && <span>GitHub: {contact.github}</span>}
            {contact.portfolio && <span>Portfolio: {contact.portfolio}</span>}
          </div>
        </div>

        {/* Summary */}
        <section className="mb-5">
          <h2 className={SECTION_HEADING}>Professional Summary</h2>
          <p className="text-sm leading-relaxed text-gray-800 print:break-inside-avoid-page">
            {summary}
          </p>
        </section>

        {/* Skills */}
        <section className="mb-5">
          <h2 className={SECTION_HEADING}>Technical Skills</h2>
          <div className="text-sm space-y-1">
            {skills.map((cat, i) => (
              <div key={i} className="print:break-inside-avoid-page">
                <span className="font-bold mr-2">{cat.category}:</span>
                <span className="text-gray-700">{cat.skills.join(', ')}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Experience */}
        <section className="mb-5">
          <h2 className={SECTION_HEADING}>Professional Experience</h2>
          <div className="space-y-4">
            {experience.map((job, idx) => (
              <div key={idx} className="print:break-inside-avoid-page">
                <div className="flex justify-between items-baseline gap-3 mb-1">
                  <h3 className="font-bold text-base">{job.title}</h3>
                  <span className="text-xs font-semibold whitespace-nowrap">{job.date}</span>
                </div>
                <div className="flex justify-between items-baseline gap-3 mb-2">
                  <span className="text-sm font-semibold italic text-gray-700">
                    {job.company}
                    {job.employmentType ? ` · ${job.employmentType}` : ''}
                  </span>
                  <span className="text-xs text-gray-500 whitespace-nowrap">{job.location}</span>
                </div>
                {job.intro && <p className="text-xs italic text-gray-600 mb-2">{job.intro}</p>}
                <ul className="list-disc ml-4 text-sm text-gray-800 space-y-1">
                  {job.responsibilities.map((resp, rIdx) => (
                    <li key={rIdx}>{resp}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Education & Certifications */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-5">
          <section className="print:break-inside-avoid-page">
            <h2 className={SECTION_HEADING}>Education</h2>
            {education.map((edu, idx) => (
              <div key={idx} className="mb-2 print:break-inside-avoid-page">
                <h3 className="font-bold text-sm">{edu.institution}</h3>
                <div className="text-sm">{edu.degree}</div>
                <div className="text-xs text-gray-500">{edu.year}</div>
              </div>
            ))}
          </section>

          <section>
            <h2 className={SECTION_HEADING}>Certifications</h2>
            {certificationsNote && (
              <p className="text-xs italic text-gray-600 mb-2 print:break-inside-avoid-page">
                {certificationsNote}
              </p>
            )}
            <ul className="list-disc ml-4 text-sm text-gray-800 space-y-1">
              {certifications.map((cert, idx) => (
                <li key={idx} className="print:break-inside-avoid-page">
                  {cert}
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Languages */}
        <section className="print:break-inside-avoid-page">
          <h2 className={SECTION_HEADING}>Languages</h2>
          <div className="text-sm text-gray-800">{languages.join(' • ')}</div>
        </section>
      </div>
    </div>
  );
};

export default PrintableResume;
