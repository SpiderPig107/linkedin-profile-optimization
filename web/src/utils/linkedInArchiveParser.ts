/**
 * LinkedIn Data Export Ingestion Engine (Increment B2.1: Folder & Multiple-CSV)
 *
 * Implements:
 * - Selective allowlist file extraction (Positions, Skills, Profile, Education).
 * - Discarding non-career files immediately from active memory without retention.
 * - Canonical field mapping via documented aliases with source precision preservation.
 * - Interactive disambiguation for differing duplicate files; automatic collapse for identical files.
 * - Resource safeguards (10 MB aggregate allowlist, 50 roles, 500 skills, 20 education).
 * - Honest status reporting ('complete' vs 'imported_with_warnings' vs 'conflict_requires_choice').
 * - Transactional cancellation support.
 */

import { parseRfc4180Csv, mapRecordWithAliases } from './csvParser';
import type { ExtractedLink } from './documentParsers';

export interface LinkedInPosition {
  company: string;
  title: string;
  description?: string;
  location?: string;
  startDate?: string;
  endDate?: string;
}

export interface LinkedInSkill {
  name: string;
}

export interface LinkedInProfile {
  headline?: string;
  summary?: string;
  industry?: string;
  geoLocation?: string;
  websites?: string;
}

export interface LinkedInEducation {
  school: string;
  degree?: string;
  fieldOfStudy?: string;
  startDate?: string;
  endDate?: string;
  notes?: string;
}

export interface LinkedInProject {
  title: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  url?: string;
}

export interface LinkedInVolunteering {
  organization?: string;
  role?: string;
  cause?: string;
  startDate?: string;
  endDate?: string;
  description?: string;
}

export interface LinkedInCertification {
  name: string;
  authority?: string;
  startDate?: string;
  endDate?: string;
  licenseNumber?: string;
  url?: string;
}

export interface LinkedInImportNotice {
  severity: 'info' | 'warning' | 'error';
  file: string;
  line?: number;
  message: string;
}

export interface DuplicateFileConflict {
  canonicalTarget: 'positions' | 'skills' | 'profile' | 'education' | 'projects' | 'volunteering' | 'certifications';
  filename: string;
  options: Array<{
    path: string;
    size: number;
    file: File;
  }>;
}

export interface LinkedInParseOptions {
  /** Map of canonical target to user-chosen file path during duplicate disambiguation. */
  chosenFiles?: Record<string, string>;
  /** Cancellation check callback. */
  isCancelled?: () => boolean;
  /** Explicit resource safeguards (configurable). */
  safeguards?: {
    maxAllowlistBytes?: number; // default 10MB
    maxPositions?: number; // default 50
    maxSkills?: number; // default 500
    maxEducation?: number; // default 20
    maxProjects?: number; // default 30
    maxVolunteering?: number; // default 30
    maxCertifications?: number; // default 50
  };
}

export interface LinkedInParseResult {
  success: boolean;
  status:
    | 'complete'
    | 'imported_with_warnings'
    | 'failed'
    | 'conflict_requires_choice'
    | 'cancelled';
  positions: LinkedInPosition[];
  skills: LinkedInSkill[];
  profile: LinkedInProfile | null;
  education: LinkedInEducation[];
  projects: LinkedInProject[];
  volunteering: LinkedInVolunteering[];
  certifications: LinkedInCertification[];
  links: ExtractedLink[];
  notices: LinkedInImportNotice[];
  conflicts?: DuplicateFileConflict[];
  supportedFilesFound: string[];
  ignoredFilesCount: number;
  sourceProvenance: string;
  formattedText: string;
  error?: string;
}

// Documented canonical aliases (supported mappings, not a guarantee for all historical export variations)
export const POSITIONS_ALIASES = {
  company: ['Company Name', 'Company', 'Employer'],
  title: ['Title', 'Job Title', 'Position'],
  description: ['Description', 'Summary', 'Responsibilities'],
  location: ['Location', 'Job Location'],
  startDate: ['Started On', 'Start Date', 'From'],
  endDate: ['Finished On', 'End Date', 'To'],
};

export const SKILLS_ALIASES = {
  skillName: ['Name', 'Skill', 'Skill Name'],
};

export const PROFILE_ALIASES = {
  headline: ['Headline', 'Professional Headline'],
  summary: ['Summary', 'About', 'Overview'],
  industry: ['Industry', 'Industry Name'],
  geoLocation: ['Geo Location', 'Location'],
  websites: ['Websites', 'Website'],
};

export const EDUCATION_ALIASES = {
  school: ['School Name', 'School', 'Institution'],
  degree: ['Degree Name', 'Degree'],
  fieldOfStudy: ['Field of Study', 'Major', 'Discipline'],
  startDate: ['Start Date', 'Started On'],
  endDate: ['End Date', 'Finished On'],
  notes: ['Notes', 'Activities'],
};

export const PROJECTS_ALIASES = {
  title: ['Title', 'Project Name', 'Name'],
  description: ['Description', 'Summary', 'Project Description'],
  startDate: ['Started On', 'Start Date', 'From'],
  endDate: ['Finished On', 'End Date', 'To'],
  url: ['Url', 'URL', 'Project Url', 'Link'],
};

export const VOLUNTEERING_ALIASES = {
  organization: ['Organization', 'Company Name', 'Company', 'Nonprofit'],
  role: ['Role', 'Title', 'Position'],
  cause: ['Cause', 'Domain'],
  startDate: ['Started On', 'Start Date', 'From'],
  endDate: ['Finished On', 'End Date', 'To'],
  description: ['Description', 'Summary', 'Responsibilities'],
};

export const CERTIFICATIONS_ALIASES = {
  name: ['Name', 'Title', 'Certification Name', 'License Name'],
  authority: ['Authority', 'Issuing Organization', 'Issuer', 'Organization'],
  startDate: ['Started On', 'Start Date', 'Issue Date', 'From'],
  endDate: ['Finished On', 'End Date', 'Expires On', 'Expiration Date', 'To'],
  licenseNumber: ['Number', 'License Number', 'Credential ID'],
  url: ['Url', 'URL', 'Credential URL', 'Verification URL'],
};

/**
 * Parses labeled portfolio and profile links from the LinkedIn Profile.csv Websites column.
 * Format examples: [PORTFOLIO:https://portfolio.com,BLOG:https://blog.com], [OTHER:https://...]
 * Validates destinations with URL parser; marks invalid entries non-clickable with warning; does not fetch links.
 */
export function parseLinkedInWebsites(rawWebsites: string): {
  links: ExtractedLink[];
  notices: LinkedInImportNotice[];
} {
  const links: ExtractedLink[] = [];
  const notices: LinkedInImportNotice[] = [];
  if (!rawWebsites || !rawWebsites.trim()) return { links, notices };

  const cleaned = rawWebsites.trim();
  const content = cleaned.startsWith('[') && cleaned.endsWith(']') ? cleaned.slice(1, -1) : cleaned;

  // Extract tokens: matches LABEL:URL or URL
  const tokenRegex = /(?:([A-Za-z0-9_ -]+):\s*)?(https?:\/\/[^\s,\]]+|[^,\]]+)/gi;
  let match: RegExpExecArray | null;
  let matchedCount = 0;

  while ((match = tokenRegex.exec(content)) !== null) {
    const rawLabel = match[1]?.trim();
    const candidate = match[2]?.trim();
    if (!candidate) continue;
    matchedCount++;

    if (candidate.startsWith('http://') || candidate.startsWith('https://')) {
      try {
        const parsedUrl = new URL(candidate);
        const labelFormatted = rawLabel
          ? rawLabel.charAt(0).toUpperCase() + rawLabel.slice(1).toLowerCase()
          : 'Website';
        links.push({
          id: `linkedin-site-${matchedCount}`,
          url: parsedUrl.href,
          label: labelFormatted,
          kind: 'external_http',
          isClickable: true,
          source: 'linkedin',
          occurrenceIndex: 1,
          provenance: 'From Profile.csv (Websites)',
        });
      } catch {
        links.push({
          id: `linkedin-site-${matchedCount}`,
          url: candidate,
          label: rawLabel || 'Website',
          kind: 'malformed',
          isClickable: false,
          source: 'linkedin',
          occurrenceIndex: 1,
          provenance: 'From Profile.csv (Websites)',
          notice: 'Malformed URL destination',
        });
        notices.push({
          severity: 'warning',
          file: 'Profile.csv',
          message: `Profile.csv (Websites): Malformed URL destination (${candidate}); kept non-clickable without guessing.`,
        });
      }
    } else {
      notices.push({
        severity: 'warning',
        file: 'Profile.csv',
        message: `Profile.csv (Websites): Ambiguous entry could not be parsed as HTTP/HTTPS URL (${candidate}); preserved as unlinked text without guessing.`,
      });
      links.push({
        id: `linkedin-site-${matchedCount}`,
        url: candidate,
        label: rawLabel || 'Website',
        kind: 'unresolved',
        isClickable: false,
        source: 'linkedin',
        occurrenceIndex: 1,
        provenance: 'From Profile.csv (Websites)',
        notice: 'Non-HTTP or ambiguous destination',
      });
    }
  }

  if (matchedCount === 0 && content.trim().length > 0) {
    notices.push({
      severity: 'warning',
      file: 'Profile.csv',
      message: `Profile.csv (Websites): Unrecognized entry format (${content.slice(0, 60)}); left unlinked without guessing.`,
    });
  }

  return { links, notices };
}

const ALLOWED_BASENAMES: Record<
  string,
  'positions' | 'skills' | 'profile' | 'education' | 'projects' | 'volunteering' | 'certifications'
> = {
  'positions.csv': 'positions',
  'skills.csv': 'skills',
  'profile.csv': 'profile',
  'education.csv': 'education',
  'projects.csv': 'projects',
  'volunteering.csv': 'volunteering',
  'volunteer.csv': 'volunteering',
  'volunteer experience.csv': 'volunteering',
  'certifications.csv': 'certifications',
  'licenses.csv': 'certifications',
  'licenses and certifications.csv': 'certifications',
};

/**
 * Computes a lightweight fast hash of file text contents to detect identical duplicates.
 */
function computeSimpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return `${str.length}_${hash}`;
}

/**
 * Ingests a list of File objects obtained via Folder selection (`webkitdirectory`)
 * or Multiple-CSV selection.
 */
export async function parseLinkedInFiles(
  files: File[],
  options: LinkedInParseOptions = {}
): Promise<LinkedInParseResult> {
  const isCancelled = options.isCancelled || (() => false);
  const safeguards = {
    maxAllowlistBytes: 10 * 1024 * 1024,
    maxPositions: 50,
    maxSkills: 500,
    maxEducation: 20,
    maxProjects: 30,
    maxVolunteering: 30,
    maxCertifications: 50,
    ...options.safeguards,
  };

  const notices: LinkedInImportNotice[] = [];
  const supportedFilesFound: string[] = [];
  let ignoredFilesCount = 0;

  if (isCancelled()) {
    return createCancelledResult();
  }

  // 1. Group files by canonical target allowlist
  const groupedFiles: Record<
    'positions' | 'skills' | 'profile' | 'education' | 'projects' | 'volunteering' | 'certifications',
    Array<{ path: string; file: File }>
  > = {
    positions: [],
    skills: [],
    profile: [],
    education: [],
    projects: [],
    volunteering: [],
    certifications: [],
  };

  for (const file of files) {
    const rawPath = file.webkitRelativePath || file.name;
    const basename = (rawPath.split('/').pop() || '').toLowerCase();

    if (ALLOWED_BASENAMES[basename]) {
      const target = ALLOWED_BASENAMES[basename];
      groupedFiles[target].push({ path: rawPath, file });
      if (!supportedFilesFound.includes(basename)) {
        supportedFilesFound.push(basename);
      }
    } else {
      // Ignored file: strictly excluded from reading into career records
      ignoredFilesCount++;
    }
  }

  if (ignoredFilesCount > 0) {
    notices.push({
      severity: 'info',
      file: 'archive',
      message: `${ignoredFilesCount} non-career files ignored in local memory (e.g. Messages, Connections). Ignored files are not read into career records or transmitted.`,
    });
  }

  if (supportedFilesFound.length === 0) {
    return {
      success: false,
      status: 'failed',
      positions: [],
      skills: [],
      profile: null,
      education: [],
      projects: [],
      volunteering: [],
      certifications: [],
      links: [],
      notices: [
        {
          severity: 'error',
          file: 'archive',
          message:
            'No supported LinkedIn profile files found. The selection must contain at least one supported CSV (Positions, Skills, Profile, Education, Projects, Volunteering, Certifications).',
        },
      ],
      supportedFilesFound: [],
      ignoredFilesCount,
      sourceProvenance: 'LinkedIn Selection',
      formattedText: '',
      error:
        'No supported LinkedIn profile files detected. Please ensure your folder or file selection includes at least one supported CSV (e.g. Positions, Skills, Profile, Education, Projects, Volunteering, Certifications).',
    };
  }

  // 2. Resolve duplicates per canonical target
  const resolvedTargetFiles: Partial<Record<'positions' | 'skills' | 'profile' | 'education' | 'projects' | 'volunteering' | 'certifications', { path: string; file: File }>> = {};
  const conflicts: DuplicateFileConflict[] = [];

  for (const [targetKey, fileList] of Object.entries(groupedFiles)) {
    const target = targetKey as 'positions' | 'skills' | 'profile' | 'education' | 'projects' | 'volunteering' | 'certifications';
    if (fileList.length === 0) continue;

    if (fileList.length === 1) {
      resolvedTargetFiles[target] = fileList[0];
    } else {
      // Multiple files with the same recognized name
      // Check if user already supplied a chosen file in options
      const chosenPath = options.chosenFiles?.[target];
      if (chosenPath) {
        const found = fileList.find((f) => f.path === chosenPath);
        if (found) {
          resolvedTargetFiles[target] = found;
          continue;
        }
      }

      // Check content identity across candidates
      const fileContents: Array<{ path: string; text: string; hash: string; file: File }> = [];
      for (const item of fileList) {
        if (isCancelled()) return createCancelledResult();
        const text = await item.file.text();
        fileContents.push({
          path: item.path,
          text,
          hash: computeSimpleHash(text),
          file: item.file,
        });
      }

      const allIdentical = fileContents.every((f) => f.hash === fileContents[0].hash);
      if (allIdentical) {
        resolvedTargetFiles[target] = { path: fileContents[0].path, file: fileContents[0].file };
        notices.push({
          severity: 'info',
          file: target,
          message: `Identical duplicate detected for ${target}.csv (${fileContents.map((f) => f.path).join(', ')}); collapsed into single source.`,
        });
      } else {
        // Differing files with same recognized name: require explicit user choice
        conflicts.push({
          canonicalTarget: target,
          filename: `${target}.csv`,
          options: fileContents.map((f) => ({
            path: f.path,
            size: f.file.size,
            file: f.file,
          })),
        });
      }
    }
  }

  // If differing duplicates require user disambiguation, halt and prompt user
  if (conflicts.length > 0) {
    return {
      success: false,
      status: 'conflict_requires_choice',
      positions: [],
      skills: [],
      profile: null,
      education: [],
      projects: [],
      volunteering: [],
      certifications: [],
      links: [],
      notices,
      conflicts,
      supportedFilesFound,
      ignoredFilesCount,
      sourceProvenance: 'LinkedIn Selection',
      formattedText: '',
      error: 'Multiple differing export files found with the same name. Please select which file to use.',
    };
  }

  // 3. Enforce expanded aggregate byte limit check across allowlisted files
  let totalAllowlistBytes = 0;
  for (const item of Object.values(resolvedTargetFiles)) {
    if (item) totalAllowlistBytes += item.file.size;
  }

  if (totalAllowlistBytes > safeguards.maxAllowlistBytes) {
    const limitMb = Math.round(safeguards.maxAllowlistBytes / (1024 * 1024));
    return {
      success: false,
      status: 'failed',
      positions: [],
      skills: [],
      profile: null,
      education: [],
      projects: [],
      volunteering: [],
      certifications: [],
      links: [],
      notices: [
        {
          severity: 'error',
          file: 'archive',
          message: `Supported files aggregate size (${(totalAllowlistBytes / (1024 * 1024)).toFixed(1)} MB) exceeds configured safety limit (${limitMb} MB).`,
        },
      ],
      supportedFilesFound,
      ignoredFilesCount,
      sourceProvenance: 'LinkedIn Selection',
      formattedText: '',
      error: `Aggregate size of supported profile files exceeds the ${limitMb} MB safeguard limit.`,
    };
  }

  // 4. Ingest and parse each resolved allowlist section
  let extractedPositions: LinkedInPosition[] = [];
  let extractedSkills: LinkedInSkill[] = [];
  let extractedProfile: LinkedInProfile | null = null;
  let extractedEducation: LinkedInEducation[] = [];
  let extractedProjects: LinkedInProject[] = [];
  let extractedVolunteering: LinkedInVolunteering[] = [];
  let extractedCertifications: LinkedInCertification[] = [];
  const extractedLinks: ExtractedLink[] = [];

  let hadWarningsOrSkippedRows = false;

  // --- Positions.csv ---
  if (resolvedTargetFiles.positions) {
    if (isCancelled()) return createCancelledResult();
    const posFile = resolvedTargetFiles.positions;
    const text = await posFile.file.text();
    const csvRes = parseRfc4180Csv(text);

    for (const err of csvRes.errors) {
      notices.push({
        severity: 'warning',
        file: posFile.path,
        line: err.line,
        message: err.message,
      });
      hadWarningsOrSkippedRows = true;
    }

    if (csvRes.records.length > safeguards.maxPositions) {
      return {
        success: false,
        status: 'failed',
        positions: [],
        skills: [],
        profile: null,
        education: [],
        projects: [],
        volunteering: [],
        certifications: [],
        links: [],
        notices: [
          {
            severity: 'error',
            file: posFile.path,
            message: `Positions.csv contains ${csvRes.records.length} roles, exceeding safeguard limit of ${safeguards.maxPositions}.`,
          },
        ],
        supportedFilesFound,
        ignoredFilesCount,
        sourceProvenance: posFile.path,
        formattedText: '',
        error: `Positions.csv contains ${csvRes.records.length} roles, exceeding safety ceiling (${safeguards.maxPositions}).`,
      };
    }

    for (const row of csvRes.records) {
      const { mapped, collisions } = mapRecordWithAliases(row, POSITIONS_ALIASES);
      for (const col of collisions) {
        notices.push({
          severity: 'warning',
          file: posFile.path,
          message: `Multiple differing columns mapped to position ${col.field} (${col.sourceColumns.join(', ')}). Retained "${col.values[0]}" (from ${col.sourceColumns[0]}); alternate value(s): ${col.values.slice(1).map((v, i) => `"${v}" (from ${col.sourceColumns[i + 1]})`).join(', ')} preserved for review.`,
        });
        hadWarningsOrSkippedRows = true;
      }

      if (mapped.company?.trim() || mapped.title?.trim()) {
        extractedPositions.push({
          company: (mapped.company || 'Unknown Company').trim(),
          title: (mapped.title || 'Untitled Role').trim(),
          description: mapped.description?.trim(),
          location: mapped.location?.trim(),
          startDate: mapped.startDate?.trim(), // date precision preserved
          endDate: mapped.endDate?.trim(),
        });
        if (!mapped.company?.trim() || !mapped.title?.trim()) {
          notices.push({
            severity: 'warning',
            file: posFile.path,
            message: `Position row missing ${!mapped.company?.trim() ? 'company name' : 'job title'}; ingested with placeholder.`,
          });
          hadWarningsOrSkippedRows = true;
        }
      } else {
        notices.push({
          severity: 'warning',
          file: posFile.path,
          message: 'Skipped empty position row missing both company and title.',
        });
        hadWarningsOrSkippedRows = true;
      }
    }
  }

  // --- Skills.csv ---
  if (resolvedTargetFiles.skills) {
    if (isCancelled()) return createCancelledResult();
    const skillsFile = resolvedTargetFiles.skills;
    const text = await skillsFile.file.text();
    const csvRes = parseRfc4180Csv(text);

    for (const err of csvRes.errors) {
      notices.push({
        severity: 'warning',
        file: skillsFile.path,
        line: err.line,
        message: err.message,
      });
      hadWarningsOrSkippedRows = true;
    }

    if (csvRes.records.length > safeguards.maxSkills) {
      return {
        success: false,
        status: 'failed',
        positions: [],
        skills: [],
        profile: null,
        education: [],
        projects: [],
        volunteering: [],
        certifications: [],
        links: [],
        notices: [
          {
            severity: 'error',
            file: skillsFile.path,
            message: `Skills.csv contains ${csvRes.records.length} skills, exceeding safeguard limit of ${safeguards.maxSkills}.`,
          },
        ],
        supportedFilesFound,
        ignoredFilesCount,
        sourceProvenance: skillsFile.path,
        formattedText: '',
        error: `Skills.csv contains ${csvRes.records.length} skills, exceeding safeguard limit (${safeguards.maxSkills}).`,
      };
    }

    for (const row of csvRes.records) {
      const { mapped } = mapRecordWithAliases(row, SKILLS_ALIASES);
      const name = (mapped.skillName || Object.values(row)[0] || '').trim();
      if (name) {
        extractedSkills.push({ name });
      }
    }
  }

  // --- Profile.csv ---
  if (resolvedTargetFiles.profile) {
    if (isCancelled()) return createCancelledResult();
    const profFile = resolvedTargetFiles.profile;
    const text = await profFile.file.text();
    const csvRes = parseRfc4180Csv(text, { normalizeTrailingEmptyFields: true });

    // Capture content-free diagnostics during actual import
    const diag = csvRes.diagnostics;
    notices.push({
      severity: 'info',
      file: profFile.path,
      message: `Profile.csv diagnostics: Delimiter='${diag.delimiter === '\t' ? '\\t' : diag.delimiter}' (confidence: ${diag.delimiterConfidence}), Headers=${diag.headerCount}, Raw Rows=${diag.rawRowCount}, Parsed Records=${diag.parsedRecordCount}.${
        diag.rowRejectionReasons.length > 0 ? ` Rejections: ${diag.rowRejectionReasons.join('; ')}` : ''
      }`,
    });

    for (const err of csvRes.errors) {
      notices.push({
        severity: 'warning',
        file: profFile.path,
        line: err.line,
        message: err.message,
      });
      hadWarningsOrSkippedRows = true;
    }

    // Non-destructive encoding detection (content-free advisory notice only; preserves original text 100%)
    if (/‚Äô|‚Ä¢|â€™|â€¢|Ã©/g.test(text)) {
      notices.push({
        severity: 'info',
        file: profFile.path,
        message: `Profile.csv: Multi-byte / legacy encoding sequences detected (e.g. ‚Äô, ‚Ä¢). Original text is preserved verbatim without automatic modification.`,
      });
    }

    if (csvRes.records.length > 0) {
      const primaryRow = csvRes.records[0];
      const { mapped, collisions } = mapRecordWithAliases(primaryRow, PROFILE_ALIASES);
      for (const col of collisions) {
        notices.push({
          severity: 'warning',
          file: profFile.path,
          message: `Multiple differing columns mapped to profile ${col.field} (${col.sourceColumns.join(', ')}). Retained primary value.`,
        });
        hadWarningsOrSkippedRows = true;
      }

      const rawSummary = mapped.summary !== undefined ? mapped.summary : undefined;
      const summaryCharCount = rawSummary ? rawSummary.length : 0;
      const isSummaryMapped = rawSummary !== undefined && rawSummary.trim().length > 0;

      // Content-free field mapping diagnostics
      notices.push({
        severity: 'info',
        file: profFile.path,
        message: `Profile.csv field mapping: Summary mapped=${isSummaryMapped} (${summaryCharCount} chars), Headline mapped=${Boolean(mapped.headline?.trim())}, Industry mapped=${Boolean(mapped.industry?.trim())}, Location mapped=${Boolean(mapped.geoLocation?.trim())}.`,
      });

      if (!isSummaryMapped) {
        notices.push({
          severity: 'warning',
          file: profFile.path,
          message: 'Profile.csv: Summary/About field is empty or could not be mapped. The About section will report that no summary text was extracted.',
        });
        hadWarningsOrSkippedRows = true;
      }

      // Websites link ingestion into separate career-link inventory
      if (mapped.websites) {
        const websitesRes = parseLinkedInWebsites(mapped.websites);
        extractedLinks.push(...websitesRes.links);
        notices.push(...websitesRes.notices);
        if (websitesRes.notices.some((n) => n.severity === 'warning')) {
          hadWarningsOrSkippedRows = true;
        }
      }

      extractedProfile = {
        headline: mapped.headline?.trim(),
        summary: rawSummary, // 100% full original text preserved without narrative editing
        industry: mapped.industry?.trim(),
        geoLocation: mapped.geoLocation?.trim(),
        websites: mapped.websites?.trim(),
      };
    } else {
      notices.push({
        severity: 'warning',
        file: profFile.path,
        message: 'Profile.csv: 0 data records parsed. About section could not be extracted.',
      });
      hadWarningsOrSkippedRows = true;
    }
  }

  // --- Education.csv ---
  if (resolvedTargetFiles.education) {
    if (isCancelled()) return createCancelledResult();
    const eduFile = resolvedTargetFiles.education;
    const text = await eduFile.file.text();
    const csvRes = parseRfc4180Csv(text);

    for (const err of csvRes.errors) {
      notices.push({
        severity: 'warning',
        file: eduFile.path,
        line: err.line,
        message: err.message,
      });
      hadWarningsOrSkippedRows = true;
    }

    if (csvRes.records.length > safeguards.maxEducation) {
      return {
        success: false,
        status: 'failed',
        positions: [],
        skills: [],
        profile: null,
        education: [],
        projects: [],
        volunteering: [],
        certifications: [],
        links: [],
        notices: [
          {
            severity: 'error',
            file: eduFile.path,
            message: `Education.csv contains ${csvRes.records.length} entries, exceeding safeguard limit of ${safeguards.maxEducation}.`,
          },
        ],
        supportedFilesFound,
        ignoredFilesCount,
        sourceProvenance: eduFile.path,
        formattedText: '',
        error: `Education.csv contains ${csvRes.records.length} records, exceeding safety ceiling (${safeguards.maxEducation}).`,
      };
    }

    for (const row of csvRes.records) {
      const { mapped, collisions } = mapRecordWithAliases(row, EDUCATION_ALIASES);
      for (const col of collisions) {
        notices.push({
          severity: 'warning',
          file: eduFile.path,
          message: `Multiple differing columns mapped to education ${col.field} (${col.sourceColumns.join(', ')}). Retained "${col.values[0]}" (from ${col.sourceColumns[0]}); alternate value(s): ${col.values.slice(1).map((v, i) => `"${v}" (from ${col.sourceColumns[i + 1]})`).join(', ')} preserved for review.`,
        });
        hadWarningsOrSkippedRows = true;
      }

      if (mapped.school) {
        extractedEducation.push({
          school: mapped.school.trim(),
          degree: mapped.degree?.trim(),
          fieldOfStudy: mapped.fieldOfStudy?.trim(),
          startDate: mapped.startDate?.trim(),
          endDate: mapped.endDate?.trim(),
          notes: mapped.notes?.trim(),
        });
      }
    }
  }

  // --- Projects.csv ---
  if (resolvedTargetFiles.projects) {
    if (isCancelled()) return createCancelledResult();
    const projFile = resolvedTargetFiles.projects;
    const text = await projFile.file.text();
    const csvRes = parseRfc4180Csv(text);

    for (const err of csvRes.errors) {
      notices.push({
        severity: 'warning',
        file: projFile.path,
        line: err.line,
        message: err.message,
      });
      hadWarningsOrSkippedRows = true;
    }

    if (csvRes.records.length > safeguards.maxProjects) {
      return {
        success: false,
        status: 'failed',
        positions: [],
        skills: [],
        profile: null,
        education: [],
        projects: [],
        volunteering: [],
        certifications: [],
        links: [],
        notices: [
          {
            severity: 'error',
            file: projFile.path,
            message: `Projects.csv contains ${csvRes.records.length} projects, exceeding safeguard limit of ${safeguards.maxProjects}.`,
          },
        ],
        supportedFilesFound,
        ignoredFilesCount,
        sourceProvenance: projFile.path,
        formattedText: '',
        error: `Projects.csv contains ${csvRes.records.length} projects, exceeding safeguard ceiling (${safeguards.maxProjects}).`,
      };
    }

    for (const row of csvRes.records) {
      const { mapped, collisions } = mapRecordWithAliases(row, PROJECTS_ALIASES);
      for (const col of collisions) {
        notices.push({
          severity: 'warning',
          file: projFile.path,
          message: `Multiple differing columns mapped to project ${col.field} (${col.sourceColumns.join(', ')}). Retained "${col.values[0]}" (from ${col.sourceColumns[0]}); alternate value(s): ${col.values.slice(1).map((v, i) => `"${v}" (from ${col.sourceColumns[i + 1]})`).join(', ')} preserved for review.`,
        });
        hadWarningsOrSkippedRows = true;
      }

      if (mapped.title?.trim() || mapped.description?.trim()) {
        const projectItem: LinkedInProject = {
          title: (mapped.title || 'Untitled Project').trim(),
          description: mapped.description?.trim() || undefined,
          startDate: mapped.startDate?.trim() || undefined,
          endDate: mapped.endDate?.trim() || undefined,
          url: mapped.url?.trim() || undefined,
        };
        extractedProjects.push(projectItem);

        if (!mapped.title?.trim()) {
          notices.push({
            severity: 'warning',
            file: projFile.path,
            message: 'Project row missing title; ingested with placeholder.',
          });
          hadWarningsOrSkippedRows = true;
        }

        // Project URL extraction without fetching or pinging
        if (projectItem.url) {
          if (projectItem.url.startsWith('http://') || projectItem.url.startsWith('https://')) {
            try {
              const parsedUrl = new URL(projectItem.url);
              extractedLinks.push({
                id: `linkedin-project-${extractedProjects.length}`,
                url: parsedUrl.href,
                label: `Project: ${projectItem.title}`,
                kind: 'external_http',
                isClickable: true,
                source: 'linkedin',
                occurrenceIndex: 1,
                provenance: `From ${projFile.path} (Url)`,
              });
            } catch {
              extractedLinks.push({
                id: `linkedin-project-${extractedProjects.length}`,
                url: projectItem.url,
                label: `Project: ${projectItem.title}`,
                kind: 'malformed',
                isClickable: false,
                source: 'linkedin',
                occurrenceIndex: 1,
                provenance: `From ${projFile.path} (Url)`,
              });
              notices.push({
                severity: 'warning',
                file: projFile.path,
                message: `Project link for "${projectItem.title}" has malformed destination (${projectItem.url.slice(0, 50)}); marked non-clickable without guessing.`,
              });
              hadWarningsOrSkippedRows = true;
            }
          } else {
            extractedLinks.push({
              id: `linkedin-project-${extractedProjects.length}`,
              url: projectItem.url,
              label: `Project: ${projectItem.title}`,
              kind: 'unresolved',
              isClickable: false,
              source: 'linkedin',
              occurrenceIndex: 1,
              provenance: `From ${projFile.path} (Url)`,
            });
            notices.push({
              severity: 'warning',
              file: projFile.path,
              message: `Project link for "${projectItem.title}" uses non-http destination (${projectItem.url.slice(0, 50)}); marked non-clickable without guessing.`,
            });
            hadWarningsOrSkippedRows = true;
          }
        }
      } else {
        notices.push({
          severity: 'warning',
          file: projFile.path,
          message: 'Skipped empty project row missing title and description.',
        });
        hadWarningsOrSkippedRows = true;
      }
    }
  }

  // --- Volunteering.csv ---
  if (resolvedTargetFiles.volunteering) {
    if (isCancelled()) return createCancelledResult();
    const volFile = resolvedTargetFiles.volunteering;
    const text = await volFile.file.text();
    const csvRes = parseRfc4180Csv(text);

    for (const err of csvRes.errors) {
      notices.push({
        severity: 'warning',
        file: volFile.path,
        line: err.line,
        message: err.message,
      });
      hadWarningsOrSkippedRows = true;
    }

    if (csvRes.records.length > safeguards.maxVolunteering) {
      return {
        success: false,
        status: 'failed',
        positions: [],
        skills: [],
        profile: null,
        education: [],
        projects: [],
        volunteering: [],
        certifications: [],
        links: [],
        notices: [
          {
            severity: 'error',
            file: volFile.path,
            message: `Volunteering.csv contains ${csvRes.records.length} roles, exceeding safeguard limit of ${safeguards.maxVolunteering}.`,
          },
        ],
        supportedFilesFound,
        ignoredFilesCount,
        sourceProvenance: volFile.path,
        formattedText: '',
        error: `Volunteering.csv contains ${csvRes.records.length} roles, exceeding safeguard ceiling (${safeguards.maxVolunteering}).`,
      };
    }

    for (const row of csvRes.records) {
      const { mapped, collisions } = mapRecordWithAliases(row, VOLUNTEERING_ALIASES);
      for (const col of collisions) {
        notices.push({
          severity: 'warning',
          file: volFile.path,
          message: `Multiple differing columns mapped to volunteering ${col.field} (${col.sourceColumns.join(', ')}). Retained "${col.values[0]}" (from ${col.sourceColumns[0]}); alternate value(s): ${col.values.slice(1).map((v, i) => `"${v}" (from ${col.sourceColumns[i + 1]})`).join(', ')} preserved for review.`,
        });
        hadWarningsOrSkippedRows = true;
      }

      const hasOrg = Boolean(mapped.organization?.trim());
      const hasRole = Boolean(mapped.role?.trim());
      const hasDesc = Boolean(mapped.description?.trim());
      const hasCause = Boolean(mapped.cause?.trim());

      if (hasOrg || hasRole || hasDesc || hasCause) {
        // Crucial: Cause is strictly kept separate; never substitute cause for missing organization
        extractedVolunteering.push({
          organization: mapped.organization?.trim() || undefined,
          role: mapped.role?.trim() || undefined,
          cause: mapped.cause?.trim() || undefined,
          startDate: mapped.startDate?.trim() || undefined,
          endDate: mapped.endDate?.trim() || undefined,
          description: mapped.description?.trim() || undefined,
        });

        if (!hasOrg && (hasRole || hasDesc)) {
          notices.push({
            severity: 'warning',
            file: volFile.path,
            message: 'Volunteer row missing organization name; preserved role and details without substituting cause.',
          });
          hadWarningsOrSkippedRows = true;
        }
      } else {
        notices.push({
          severity: 'warning',
          file: volFile.path,
          message: 'Skipped empty volunteer row missing organization, role, and details.',
        });
        hadWarningsOrSkippedRows = true;
      }
    }
  }

  // --- Certifications.csv ---
  if (resolvedTargetFiles.certifications) {
    if (isCancelled()) return createCancelledResult();
    const certFile = resolvedTargetFiles.certifications;
    const text = await certFile.file.text();
    const csvRes = parseRfc4180Csv(text);

    for (const err of csvRes.errors) {
      notices.push({
        severity: 'warning',
        file: certFile.path,
        line: err.line,
        message: err.message,
      });
      hadWarningsOrSkippedRows = true;
    }

    if (csvRes.records.length > safeguards.maxCertifications) {
      return {
        success: false,
        status: 'failed',
        positions: [],
        skills: [],
        profile: null,
        education: [],
        projects: [],
        volunteering: [],
        certifications: [],
        links: [],
        notices: [
          {
            severity: 'error',
            file: certFile.path,
            message: `Certifications.csv contains ${csvRes.records.length} credentials, exceeding safeguard limit of ${safeguards.maxCertifications}.`,
          },
        ],
        supportedFilesFound,
        ignoredFilesCount,
        sourceProvenance: certFile.path,
        formattedText: '',
        error: `Certifications.csv contains ${csvRes.records.length} credentials, exceeding safeguard ceiling (${safeguards.maxCertifications}).`,
      };
    }

    for (const row of csvRes.records) {
      const { mapped, collisions } = mapRecordWithAliases(row, CERTIFICATIONS_ALIASES);
      for (const col of collisions) {
        notices.push({
          severity: 'warning',
          file: certFile.path,
          message: `Multiple differing columns mapped to certification ${col.field} (${col.sourceColumns.join(', ')}). Retained "${col.values[0]}" (from ${col.sourceColumns[0]}); alternate value(s): ${col.values.slice(1).map((v, i) => `"${v}" (from ${col.sourceColumns[i + 1]})`).join(', ')} preserved for review.`,
        });
        hadWarningsOrSkippedRows = true;
      }

      if (mapped.name?.trim() || mapped.authority?.trim()) {
        const certItem: LinkedInCertification = {
          name: (mapped.name || 'Unnamed Certification').trim(),
          authority: mapped.authority?.trim() || undefined,
          startDate: mapped.startDate?.trim() || undefined,
          endDate: mapped.endDate?.trim() || undefined,
          licenseNumber: mapped.licenseNumber?.trim() || undefined, // Stored discretely for audit; withheld from AI narrative
          url: mapped.url?.trim() || undefined,
        };
        extractedCertifications.push(certItem);

        if (!mapped.name?.trim()) {
          notices.push({
            severity: 'warning',
            file: certFile.path,
            message: 'Certification row missing credential name; ingested with placeholder.',
          });
          hadWarningsOrSkippedRows = true;
        }

        // Credential URL extraction without fetching or claiming verification
        if (certItem.url) {
          if (certItem.url.startsWith('http://') || certItem.url.startsWith('https://')) {
            try {
              const parsedUrl = new URL(certItem.url);
              extractedLinks.push({
                id: `linkedin-cert-${extractedCertifications.length}`,
                url: parsedUrl.href,
                label: `Credential: ${certItem.name}`,
                kind: 'external_http',
                isClickable: true,
                source: 'linkedin',
                occurrenceIndex: 1,
                provenance: `From ${certFile.path} (Credential URL)`,
              });
            } catch {
              extractedLinks.push({
                id: `linkedin-cert-${extractedCertifications.length}`,
                url: certItem.url,
                label: `Credential: ${certItem.name}`,
                kind: 'malformed',
                isClickable: false,
                source: 'linkedin',
                occurrenceIndex: 1,
                provenance: `From ${certFile.path} (Credential URL)`,
              });
              notices.push({
                severity: 'warning',
                file: certFile.path,
                message: `Credential URL for "${certItem.name}" has malformed destination (${certItem.url.slice(0, 50)}); marked non-clickable without guessing.`,
              });
              hadWarningsOrSkippedRows = true;
            }
          } else {
            extractedLinks.push({
              id: `linkedin-cert-${extractedCertifications.length}`,
              url: certItem.url,
              label: `Credential: ${certItem.name}`,
              kind: 'unresolved',
              isClickable: false,
              source: 'linkedin',
              occurrenceIndex: 1,
              provenance: `From ${certFile.path} (Credential URL)`,
            });
            notices.push({
              severity: 'warning',
              file: certFile.path,
              message: `Credential URL for "${certItem.name}" uses non-http destination (${certItem.url.slice(0, 50)}); marked non-clickable without guessing.`,
            });
            hadWarningsOrSkippedRows = true;
          }
        }
      } else {
        notices.push({
          severity: 'warning',
          file: certFile.path,
          message: 'Skipped empty certification row missing name and authority.',
        });
        hadWarningsOrSkippedRows = true;
      }
    }
  }

  // 5. Build structured formatted preview text
  const formattedText = formatLinkedInRecords({
    positions: extractedPositions,
    skills: extractedSkills,
    profile: extractedProfile,
    education: extractedEducation,
    projects: extractedProjects,
    volunteering: extractedVolunteering,
    certifications: extractedCertifications,
    ignoredFilesCount,
  });

  const provenance =
    files.length === 1 && !files[0].webkitRelativePath
      ? `File: ${files[0].name}`
      : `Folder selection (${files.length} items evaluated, ${ignoredFilesCount} non-career files ignored)`;

  return {
    success: true,
    status: hadWarningsOrSkippedRows ? 'imported_with_warnings' : 'complete',
    positions: extractedPositions,
    skills: extractedSkills,
    profile: extractedProfile,
    education: extractedEducation,
    projects: extractedProjects,
    volunteering: extractedVolunteering,
    certifications: extractedCertifications,
    links: extractedLinks,
    notices,
    supportedFilesFound,
    ignoredFilesCount,
    sourceProvenance: provenance,
    formattedText,
  };
}

/**
 * Formats parsed records into clean human-readable text for downstream preview and inspection.
 * Note: Credential IDs/License numbers are deliberately withheld to prevent unsolicited transmission to AI models.
 */
export function formatLinkedInRecords(data: {
  positions: LinkedInPosition[];
  skills: LinkedInSkill[];
  profile: LinkedInProfile | null;
  education: LinkedInEducation[];
  projects?: LinkedInProject[];
  volunteering?: LinkedInVolunteering[];
  certifications?: LinkedInCertification[];
  ignoredFilesCount: number;
}): string {
  const parts: string[] = [];

  if (data.profile) {
    parts.push('=== LINKEDIN PROFILE OVERVIEW ===');
    if (data.profile.headline) parts.push(`Headline: ${data.profile.headline}`);
    if (data.profile.industry) parts.push(`Industry: ${data.profile.industry}`);
    if (data.profile.geoLocation) parts.push(`Location: ${data.profile.geoLocation}`);
    if (data.profile.summary && data.profile.summary.trim()) {
      parts.push(`\nSummary:\n${data.profile.summary}`);
    } else {
      parts.push('\nSummary: [Empty or not provided in Profile.csv]');
    }
  } else {
    parts.push('=== LINKEDIN PROFILE OVERVIEW ===\n[Profile.csv was not provided in selection]');
  }

  if (data.positions.length > 0) {
    parts.push(`\n=== WORK EXPERIENCE (${data.positions.length} roles) ===`);
    data.positions.forEach((pos, idx) => {
      const dateSpan =
        pos.startDate || pos.endDate ? ` [${pos.startDate || '?'} - ${pos.endDate || 'Present'}]` : '';
      const loc = pos.location ? ` (${pos.location})` : '';
      parts.push(`\n${idx + 1}. ${pos.title} at ${pos.company}${loc}${dateSpan}`);
      if (pos.description) {
        parts.push(`   ${pos.description.replace(/\n/g, '\n   ')}`);
      }
    });
  }

  if (data.skills.length > 0) {
    parts.push(`\n=== SKILLS INVENTORY (${data.skills.length} skills imported) ===`);
    parts.push(data.skills.map((s) => s.name).join(', '));
  }

  if (data.education.length > 0) {
    parts.push(`\n=== EDUCATION (${data.education.length} entries) ===`);
    data.education.forEach((edu, idx) => {
      const degreeStr = [edu.degree, edu.fieldOfStudy].filter(Boolean).join(' in ');
      const dateSpan =
        edu.startDate || edu.endDate ? ` [${edu.startDate || '?'} - ${edu.endDate || '?'}]` : '';
      parts.push(`${idx + 1}. ${edu.school}${degreeStr ? ` — ${degreeStr}` : ''}${dateSpan}`);
      if (edu.notes) parts.push(`   Notes: ${edu.notes}`);
    });
  }

  if (data.projects && data.projects.length > 0) {
    parts.push(`\n=== PROJECTS (${data.projects.length} entries) ===`);
    data.projects.forEach((proj, idx) => {
      const dateSpan =
        proj.startDate || proj.endDate ? ` [${proj.startDate || '?'} - ${proj.endDate || '?'}]` : '';
      parts.push(`\n${idx + 1}. ${proj.title}${dateSpan}`);
      if (proj.description) {
        parts.push(`   ${proj.description.replace(/\n/g, '\n   ')}`);
      }
      if (proj.url) {
        parts.push(`   Link: ${proj.url}`);
      }
    });
  }

  if (data.volunteering && data.volunteering.length > 0) {
    parts.push(`\n=== VOLUNTEER EXPERIENCE (${data.volunteering.length} roles) ===`);
    data.volunteering.forEach((vol, idx) => {
      const dateSpan =
        vol.startDate || vol.endDate ? ` [${vol.startDate || '?'} - ${vol.endDate || 'Present'}]` : '';
      const orgStr = vol.organization ? ` at ${vol.organization}` : '';
      const roleStr = vol.role ? vol.role : 'Volunteer';
      const causeStr = vol.cause ? ` (Cause: ${vol.cause})` : '';
      parts.push(`\n${idx + 1}. ${roleStr}${orgStr}${causeStr}${dateSpan}`);
      if (vol.description) {
        parts.push(`   ${vol.description.replace(/\n/g, '\n   ')}`);
      }
    });
  }

  if (data.certifications && data.certifications.length > 0) {
    parts.push(`\n=== LICENSES & CERTIFICATIONS (${data.certifications.length} credentials) ===`);
    data.certifications.forEach((cert, idx) => {
      const dateSpan =
        cert.startDate || cert.endDate ? ` [${cert.startDate || '?'} - ${cert.endDate || 'No Expiration'}]` : '';
      const authStr = cert.authority ? ` — Issued by ${cert.authority}` : '';
      parts.push(`\n${idx + 1}. ${cert.name}${authStr}${dateSpan}`);
      if (cert.url) {
        parts.push(`   Credential URL: ${cert.url}`);
      }
      // Note: cert.licenseNumber is deliberately omitted from formatted narrative
    });
  }

  parts.push(
    `\n--- [Coverage Note: Profile overview, positions, skills, education, projects, volunteering, and certifications ingested. Honors, publications, and recommendations are deferred in current increment. ${data.ignoredFilesCount} non-career archive files were safely ignored.] ---`
  );

  return parts.join('\n');
}

function createCancelledResult(): LinkedInParseResult {
  return {
    success: false,
    status: 'cancelled',
    positions: [],
    skills: [],
    profile: null,
    education: [],
    projects: [],
    volunteering: [],
    certifications: [],
    links: [],
    notices: [{ severity: 'info', file: 'archive', message: 'Import was cancelled by the user.' }],
    supportedFilesFound: [],
    ignoredFilesCount: 0,
    sourceProvenance: 'Cancelled',
    formattedText: '',
    error: 'Import operation was cancelled.',
  };
}
