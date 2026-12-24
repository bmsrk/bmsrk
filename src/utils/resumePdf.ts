import {
  HighlightArea,
  Job,
  JobHighlight,
  ResumeData,
  SkillCategory,
} from '../types/resume.types';

// A4 page size in points, followed by the layout constants shared by every block.
const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN = 46;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;
// Text wraps a few points short of the rule so that it never touches the right margin.
const TEXT_WIDTH = CONTENT_WIDTH - 4;

const NAME_SIZE = 18;
const TITLE_SIZE = 10.8;
const CONTACT_SIZE = 8.8;
const HEADING_SIZE = 10.6;
const ENTRY_SIZE = 10.2;
const META_SIZE = 9.6;
const BODY_SIZE = 9.5;
const TECH_SIZE = 8.6;
const LINE_HEIGHT = 1.34;
const BULLET_INDENT = 13;
// Job entries up to this height (points) move to the next page whole instead of being split.
const WHOLE_ENTRY_MAX = 200;

type Rgb = readonly [number, number, number];

const INK: Rgb = [32, 31, 30];
const MUTED: Rgb = [86, 84, 82];
const ACCENT: Rgb = [0, 90, 158];

/**
 * The slice of the jsPDF API used here. jsPDF is loaded from a CDN script as
 * `window.jspdf.jsPDF`, so it has no type definition in this project.
 */
interface PdfDocument {
  setFont(family: string, style: string): void;
  setFontSize(size: number): void;
  setTextColor(red: number, green: number, blue: number): void;
  setDrawColor(red: number, green: number, blue: number): void;
  setFillColor(red: number, green: number, blue: number): void;
  setLineWidth(width: number): void;
  line(x1: number, y1: number, x2: number, y2: number): void;
  circle(x: number, y: number, radius: number, style: string): void;
  getTextWidth(text: string): number;
  splitTextToSize(text: string, maxWidth: number): string | string[];
  text(text: string, x: number, y: number, options?: { align?: string }): void;
  addPage(): void;
  setPage(page: number): void;
  getNumberOfPages(): number;
  setProperties(properties: Record<string, string>): void;
  save(filename: string): void;
}

type PdfDocumentConstructor = new (options: Record<string, unknown>) => PdfDocument;

interface TextRun {
  text: string;
  bold?: boolean;
}

interface PlacedWord {
  text: string;
  width: number;
  space: number;
  bold: boolean;
}

/** Words of one style that are drawn as a single text operation. */
interface PlacedSegment {
  text: string;
  bold: boolean;
  offset: number;
}

interface ParagraphOptions {
  runs: TextRun[];
  size: number;
  color?: Rgb;
  indent?: number;
  /** Draws a bullet in the margin of the first line. */
  bullet?: boolean;
  /** Draws a dash in the margin of the first line, for a bullet that continues the previous one. */
  dash?: boolean;
  /** Right-aligned label drawn on the first line (dates, location). */
  alignRight?: string;
  gapBefore?: number;
  gapAfter?: number;
  /** Minimum number of lines that must stay together on one page. */
  keepLines?: number;
  /** Height below those lines that has to stay on the same page as well, for a block that belongs to them. */
  keepAfter?: number;
}

// jsPDF's built-in fonts only encode Latin-1, so typographic characters are mapped to ASCII.
const ASCII_FALLBACKS: Record<string, string> = {
  '\u2010': '-',
  '\u2011': '-',
  '\u2012': '-',
  '\u2013': '-',
  '\u2014': '-',
  '\u2212': '-',
  '\u2018': "'",
  '\u2019': "'",
  '\u201a': "'",
  '\u201b': "'",
  '\u201c': '"',
  '\u201d': '"',
  '\u201e': '"',
  '\u2022': '-',
  '\u00b7': '-',
  '\u2026': '...',
  '\u203a': '>',
  '\u2039': '<',
  '\u2192': '->',
  '\u00d7': 'x',
  '\u20ac': 'EUR',
};

const toLatin1 = (value: string): string =>
  Array.from(value)
    .map((char) => {
      const replacement = ASCII_FALLBACKS[char] ?? char;
      return replacement.charCodeAt(0) <= 255 ? replacement : '';
    })
    .join('')
    .replace(/\s+/g, ' ')
    .trim();

const lineHeight = (size: number): number => size * LINE_HEIGHT;

const toStringList = (value: string | string[]): string[] => (Array.isArray(value) ? value : [value]);

const resolvePdfConstructor = (): PdfDocumentConstructor | null => {
  const jspdf = (window as unknown as { jspdf?: { jsPDF?: PdfDocumentConstructor } }).jspdf;
  return jspdf?.jsPDF ?? null;
};

/** Lays out styled text on A4 pages, starting a new page whenever a block does not fit. */
class PdfWriter {
  private cursorY = MARGIN;
  private appliedStyle = '';

  constructor(private readonly doc: PdfDocument) {}

  private applyStyle(size: number, bold: boolean, color: Rgb): void {
    const key = `${size}/${bold ? 'bold' : 'normal'}/${color.join(',')}`;
    if (key === this.appliedStyle) return;
    this.doc.setFont('helvetica', bold ? 'bold' : 'normal');
    this.doc.setFontSize(size);
    this.doc.setTextColor(color[0], color[1], color[2]);
    this.appliedStyle = key;
  }

  private measure(text: string, size: number, bold: boolean, color: Rgb): number {
    this.applyStyle(size, bold, color);
    return this.doc.getTextWidth(text);
  }

  /** Splits styled runs into lines of words that fit inside `maxWidth`. */
  private layout(runs: TextRun[], size: number, color: Rgb, maxWidth: number): PlacedWord[][] {
    const lines: PlacedWord[][] = [];
    let line: PlacedWord[] = [];
    let lineWidth = 0;

    runs.forEach((run) => {
      const bold = run.bold === true;
      const space = this.measure(' ', size, bold, color);

      toLatin1(run.text)
        .split(' ')
        .filter((word) => word.length > 0)
        .forEach((source) => {
          // Hard-break a token that is wider than the whole line (a long URL, for example).
          const pieces =
            this.measure(source, size, bold, color) > maxWidth
              ? toStringList(this.doc.splitTextToSize(source, maxWidth))
              : [source];

          pieces.forEach((text) => {
            const width = this.measure(text, size, bold, color);
            if (line.length > 0 && lineWidth + space + width > maxWidth) {
              lines.push(line);
              line = [];
              lineWidth = 0;
            } else if (line.length > 0) {
              lineWidth += space;
            }
            line.push({ text, width, space, bold });
            lineWidth += width;
          });
        });
    });

    if (line.length > 0) lines.push(line);
    return lines;
  }

  /**
   * Groups the words of a line into one text operation per style. Spaces inside an
   * operation are real characters, so text extractors read the words correctly; a
   * style change ends the previous text with a space for the same reason.
   */
  private segments(line: PlacedWord[]): PlacedSegment[] {
    const segments: PlacedSegment[] = [];
    let offset = 0;

    line.forEach((word) => {
      const last = segments[segments.length - 1];
      if (!last) {
        segments.push({ text: word.text, bold: word.bold, offset });
      } else if (last.bold === word.bold) {
        last.text += ` ${word.text}`;
      } else {
        last.text += ' ';
        segments.push({ text: word.text, bold: word.bold, offset });
      }
      offset += word.width + word.space;
    });

    return segments;
  }

  /** Number of lines the given text takes at this size and indent. */
  countLines(runs: TextRun[], size: number, indent = 0): number {
    return this.layout(runs, size, INK, TEXT_WIDTH - indent).length;
  }

  /** Starts a new page when the next `height` points do not fit below the cursor. */
  reserve(height: number): void {
    if (this.cursorY > MARGIN && this.cursorY + height > PAGE_HEIGHT - MARGIN) {
      this.doc.addPage();
      this.cursorY = MARGIN;
    }
  }

  gap(height: number): void {
    if (this.cursorY > MARGIN) this.cursorY += height;
  }

  rule(color: Rgb, thickness: number, gapAfter: number): void {
    const y = this.cursorY + thickness / 2;
    this.doc.setDrawColor(color[0], color[1], color[2]);
    this.doc.setLineWidth(thickness);
    this.doc.line(MARGIN, y, PAGE_WIDTH - MARGIN, y);
    this.cursorY += thickness + gapAfter;
  }

  /** `extraHeight` is kept on the same page as the heading, for blocks taller than two lines. */
  heading(text: string, extraHeight = 0): void {
    const height = lineHeight(HEADING_SIZE);
    this.gap(5);
    // Keep the heading on the same page as its rule and the start of its content.
    this.reserve(height + 10 + 2 * lineHeight(BODY_SIZE) + extraHeight);
    this.applyStyle(HEADING_SIZE, true, ACCENT);
    this.doc.text(toLatin1(text), MARGIN, this.cursorY + HEADING_SIZE * 0.84);
    this.cursorY += height + 1;
    this.rule(ACCENT, 0.6, 7);
  }

  paragraph(options: ParagraphOptions): void {
    const color = options.color ?? INK;
    const indent = options.indent ?? 0;
    const size = options.size;
    const right = options.alignRight ? toLatin1(options.alignRight) : '';
    const rightWidth = right ? this.measure(right, size - 0.7, false, MUTED) + 16 : 0;
    const lines = this.layout(options.runs, size, color, TEXT_WIDTH - indent - rightWidth);
    if (lines.length === 0) return;

    const height = lineHeight(size);
    const keep = Math.min(lines.length, Math.max(1, options.keepLines ?? 1));

    this.cursorY += options.gapBefore ?? 0;
    this.reserve(keep * height + (options.keepAfter ?? 0));

    lines.forEach((line, index) => {
      this.reserve(height);
      const baseline = this.cursorY + size * 0.84;

      if (index === 0 && options.bullet) {
        this.doc.setFillColor(ACCENT[0], ACCENT[1], ACCENT[2]);
        this.doc.circle(MARGIN + 1.8, this.cursorY + size * 0.55, 1.5, 'F');
      }

      if (index === 0 && options.dash) {
        this.doc.setDrawColor(ACCENT[0], ACCENT[1], ACCENT[2]);
        this.doc.setLineWidth(0.8);
        this.doc.line(MARGIN + 1, this.cursorY + size * 0.55, MARGIN + 7, this.cursorY + size * 0.55);
      }

      this.segments(line).forEach((segment) => {
        this.applyStyle(size, segment.bold, color);
        this.doc.text(segment.text, MARGIN + indent + segment.offset, baseline);
      });

      if (index === 0 && right) {
        this.applyStyle(size - 0.7, false, MUTED);
        this.doc.text(right, PAGE_WIDTH - MARGIN - 2, baseline, { align: 'right' });
      }

      this.cursorY += height;
    });

    this.cursorY += options.gapAfter ?? 0;
  }
}

/** Joins groups of runs with a separator, skipping the empty groups. */
const joinRuns = (groups: (TextRun[] | null)[], separator: string): TextRun[] =>
  groups
    .filter((group): group is TextRun[] => group !== null)
    .flatMap((group, index) => (index === 0 ? group : [{ text: separator }, ...group]));

const labeled = (label: string, value: string | undefined): TextRun[] | null =>
  value ? [{ text: `${label}: `, bold: true }, { text: value }] : null;

const renderHeader = (writer: PdfWriter, data: ResumeData): void => {
  const { contact } = data;
  const phone =
    contact.phone && !/upon request/i.test(contact.phone) ? contact.phone : undefined;

  writer.paragraph({ runs: [{ text: data.name, bold: true }], size: NAME_SIZE, gapAfter: 1 });
  writer.paragraph({
    runs: [{ text: data.title }],
    size: TITLE_SIZE,
    color: ACCENT,
    gapAfter: 4,
    keepLines: 2,
  });
  writer.paragraph({
    runs: joinRuns(
      [labeled('Location', contact.location), contact.workAuthorization ? [{ text: contact.workAuthorization }] : null, labeled('Email', contact.email), labeled('Phone', phone)],
      '   |   '
    ),
    size: CONTACT_SIZE,
    color: MUTED,
    gapAfter: 1.5,
    keepLines: 2,
  });
  writer.paragraph({
    runs: joinRuns(
      [labeled('LinkedIn', contact.linkedin), labeled('GitHub', contact.github), labeled('Portfolio', contact.portfolio)],
      '   |   '
    ),
    size: CONTACT_SIZE,
    color: MUTED,
    gapAfter: 6,
    keepLines: 2,
  });
  writer.rule(INK, 1.1, 4);
};

const renderSkills = (writer: PdfWriter, skills: SkillCategory[]): void => {
  writer.heading('Technical Skills');
  skills.forEach((group) => {
    writer.paragraph({
      runs: [
        { text: `${group.category}: `, bold: true },
        { text: group.skills.join(', ') },
      ],
      size: BODY_SIZE,
      gapAfter: 2,
      keepLines: 2,
    });
  });
};

/** Bold lead-in printed before each work highlight. */
const AREA_LABELS: Record<HighlightArea, string> = {
  architecture: 'Architecture',
  development: 'Development',
  alm: 'ALM / CI-CD',
  integration: 'Azure & API integration',
  performance: 'Performance & troubleshooting',
  leadership: 'Technical leadership',
};

const highlightRuns = (highlight: JobHighlight): TextRun[] => [
  { text: `${AREA_LABELS[highlight.area]}: `, bold: true },
  { text: highlight.text },
];

/** One printed bullet of a job. */
interface JobBullet {
  runs: TextRun[];
  /** True when the bullet continues the area labelled by the bullet before it. */
  continuation: boolean;
}

/**
 * Bullets of a job. Tagged highlights are grouped by area so that each area is
 * labelled once per job: the first bullet carries the label and the following
 * ones are printed as continuations. Plain responsibilities are printed as they are.
 */
const jobBullets = (job: Job): JobBullet[] => {
  if (!job.highlights || job.highlights.length === 0) {
    return job.responsibilities.map((text) => ({ runs: [{ text }], continuation: false }));
  }

  const grouped: JobHighlight[] = [];
  job.highlights.forEach((highlight) => {
    // Place the bullet right after the last one of its area.
    let index = grouped.length - 1;
    while (index >= 0 && grouped[index]?.area !== highlight.area) index -= 1;
    if (index === -1) {
      grouped.push(highlight);
    } else {
      grouped.splice(index + 1, 0, highlight);
    }
  });

  const labelled = new Set<HighlightArea>();
  return grouped.map((highlight) => {
    const continuation = labelled.has(highlight.area);
    labelled.add(highlight.area);
    return {
      runs: continuation ? [{ text: highlight.text }] : highlightRuns(highlight),
      continuation,
    };
  });
};

/** Height kept on one page when a job starts: title, company, intro and first bullet lines. */
const entryKeepHeight = (writer: PdfWriter, job: Job): number =>
  lineHeight(ENTRY_SIZE) +
  lineHeight(META_SIZE) +
  (job.intro ? writer.countLines([{ text: job.intro }], BODY_SIZE) * lineHeight(BODY_SIZE) : 0) +
  Math.min(2, writer.countLines(jobBullets(job)[0]?.runs ?? [], BODY_SIZE, BULLET_INDENT)) *
    lineHeight(BODY_SIZE);

const technologiesRuns = (job: Job): TextRun[] | null =>
  job.technologies && job.technologies.length > 0
    ? [{ text: 'Technologies: ', bold: true }, { text: job.technologies.join(', ') }]
    : null;

/** Height of a job entry from its title to its Technologies line, as drawn below. */
const entryHeight = (writer: PdfWriter, job: Job, techHeight: number): number =>
  lineHeight(ENTRY_SIZE) +
  0.5 +
  lineHeight(META_SIZE) +
  2.5 +
  (job.intro ? writer.countLines([{ text: job.intro }], BODY_SIZE) * lineHeight(BODY_SIZE) + 2.5 : 0) +
  jobBullets(job).reduce(
    (height, bullet) =>
      height + writer.countLines(bullet.runs, BODY_SIZE, BULLET_INDENT) * lineHeight(BODY_SIZE) + 1.2,
    0
  ) +
  techHeight;

const renderExperience = (writer: PdfWriter, jobs: Job[]): void => {
  const first = jobs[0];
  writer.heading(
    'Professional Experience',
    first ? Math.max(0, entryKeepHeight(writer, first) - 2 * lineHeight(BODY_SIZE)) : 0
  );
  jobs.forEach((job, index) => {
    writer.gap(index === 0 ? 0 : 7);
    const company = job.employmentType ? `${job.company} (${job.employmentType})` : job.company;
    const bullets = jobBullets(job);
    const technologies = technologiesRuns(job);

    // The Technologies line has to stay on the same page as the last bullet.
    const techHeight = technologies
      ? 1 + writer.countLines(technologies, TECH_SIZE, BULLET_INDENT) * lineHeight(TECH_SIZE)
      : 0;

    // Short entries move to the next page whole; taller ones keep their opening lines together.
    const whole = entryHeight(writer, job, techHeight);
    writer.reserve(whole <= WHOLE_ENTRY_MAX ? whole : entryKeepHeight(writer, job));

    writer.paragraph({
      runs: [{ text: job.title, bold: true }],
      size: ENTRY_SIZE,
      alignRight: job.date,
      gapAfter: 0.5,
    });
    writer.paragraph({
      runs: [{ text: company, bold: true }],
      size: META_SIZE,
      alignRight: job.location,
      gapAfter: 2.5,
    });
    if (job.intro) {
      writer.paragraph({
        runs: [{ text: job.intro }],
        size: BODY_SIZE,
        color: MUTED,
        gapAfter: 2.5,
        keepLines: 2,
      });
    }
    bullets.forEach((bullet, position) => {
      writer.paragraph({
        runs: bullet.runs,
        size: BODY_SIZE,
        indent: BULLET_INDENT,
        bullet: !bullet.continuation,
        dash: bullet.continuation,
        gapAfter: 1.2,
        keepLines: 2,
        keepAfter: technologies && position === bullets.length - 1 ? techHeight : 0,
      });
    });

    if (technologies) {
      writer.paragraph({
        runs: technologies,
        size: TECH_SIZE,
        color: MUTED,
        indent: BULLET_INDENT,
        gapBefore: 1,
        keepLines: 2,
      });
    }
  });
};

const renderCertifications = (
  writer: PdfWriter,
  certifications: string[],
  note?: string
): void => {
  // One paragraph: the note as a bold lead-in, then the certifications separated by semicolons.
  writer.heading('Certifications', lineHeight(BODY_SIZE));
  writer.paragraph({
    runs: [
      ...(note ? [{ text: `${note}: `, bold: true } as TextRun] : []),
      { text: certifications.join('; ') },
    ],
    size: BODY_SIZE,
    keepLines: 3,
  });
};

const renderEducation = (
  writer: PdfWriter,
  education: ResumeData['education']
): void => {
  writer.heading('Education', lineHeight(META_SIZE) + 8);
  education.forEach((edu) => {
    writer.reserve(lineHeight(META_SIZE) + lineHeight(BODY_SIZE) + 8);
    writer.paragraph({
      runs: [{ text: edu.institution, bold: true }],
      size: META_SIZE,
      alignRight: edu.year,
      gapAfter: 0.5,
    });
    writer.paragraph({ runs: [{ text: edu.degree }], size: BODY_SIZE, gapAfter: 3 });
  });
};

const addPageNumbers = (doc: PdfDocument, name: string): void => {
  const total = doc.getNumberOfPages();
  for (let page = 1; page <= total; page += 1) {
    doc.setPage(page);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
    doc.text(`${name} - Page ${page} of ${total}`, PAGE_WIDTH - MARGIN, PAGE_HEIGHT - 24, {
      align: 'right',
    });
  }
};

/**
 * Writes the resume as a real text PDF: selectable, searchable and readable by
 * applicant tracking systems. Throws when jsPDF is not loaded or fails, so the
 * caller can fall back to the browser's print dialog.
 */
export const exportResumePdf = (data: ResumeData): void => {
  const PdfConstructor = resolvePdfConstructor();
  if (!PdfConstructor) {
    throw new Error('jsPDF is not loaded');
  }

  const doc = new PdfConstructor({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
    compress: true,
  });

  try {
    doc.setProperties({
      title: `${data.name} - Resume`,
      subject: data.title,
      author: data.name,
      keywords: data.skills.flatMap((group) => group.skills).join(', '),
      creator: 'Dynamics 365 Portfolio',
    });
  } catch {
    // Document metadata is optional; the PDF is still valid without it.
  }

  const writer = new PdfWriter(doc);
  renderHeader(writer, data);
  writer.heading('Professional Summary', lineHeight(BODY_SIZE));
  writer.paragraph({ runs: [{ text: data.summary }], size: BODY_SIZE, keepLines: 3 });
  renderSkills(writer, data.skills);
  renderExperience(writer, data.experience);
  renderCertifications(writer, data.certifications, data.certificationsNote);
  renderEducation(writer, data.education);

  writer.heading('Languages');
  writer.paragraph({ runs: [{ text: data.languages.join('   |   ') }], size: BODY_SIZE });

  addPageNumbers(doc, data.name);
  doc.save(`${data.name.replace(/\s+/g, '_')}_Resume.pdf`);
};
