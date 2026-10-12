// Deterministic Source-Reference Validator & Conflict Auditor for Fact Bank Extraction (Milestone 3 / ADR-43)
// 1. Validates that every extracted fact/bullet/skill references real assigned source IDs.
// 2. Enforces that 'both' attribution is backed by chunks from BOTH CV and LinkedIn.
// 3. Flags discrepancies in titles, dates, and tenures without guessing or silent merging.
// 4. Integrates existing locally parsed career links without network fetching.

import type {
  SourceChunk,
  LiveFactBankResult,
  ExtractedFactPosition,
  ExtractedFactEducation,
  ExtractedFactCertification,
  ExtractedFactProject,
  ExtractedFactVolunteer,
  ExtractedFactSkill,
  ExtractedFactProfile,
  FactConflict,
  FactBankSourceSummary,
} from '../types/liveFactBank';
import type { ExtractedLink } from './documentParsers';

export interface RawLlmFactBankOutput {
  profile?: {
    headline?: string;
    aboutText?: string;
    sourceReferences?: string[];
  };
  positions?: Array<{
    title: string;
    employer: string;
    startDate?: string;
    endDate?: string;
    isCurrentRole?: boolean;
    location?: string;
    description?: string;
    bullets?: Array<{
      text: string;
      sourceReferences?: string[];
    }>;
    source?: 'cv' | 'linkedin' | 'both';
    sourceReferences?: string[];
  }>;
  education?: Array<{
    school: string;
    degree?: string;
    fieldOfStudy?: string;
    startDate?: string;
    endDate?: string;
    notes?: string;
    source?: 'cv' | 'linkedin' | 'both';
    sourceReferences?: string[];
  }>;
  certifications?: Array<{
    name: string;
    authority?: string;
    issueDate?: string;
    expiryDate?: string;
    url?: string;
    source?: 'cv' | 'linkedin' | 'both';
    sourceReferences?: string[];
  }>;
  projects?: Array<{
    title: string;
    startDate?: string;
    endDate?: string;
    description?: string;
    url?: string;
    source?: 'cv' | 'linkedin' | 'both';
    sourceReferences?: string[];
  }>;
  volunteering?: Array<{
    organization: string;
    role?: string;
    cause?: string;
    startDate?: string;
    endDate?: string;
    description?: string;
    source?: 'cv' | 'linkedin' | 'both';
    sourceReferences?: string[];
  }>;
  skills?: Array<{
    name: string;
    category?: 'tool_technology' | 'domain_competency' | 'methodology' | 'interpersonal';
    contextSnippet?: string;
    source?: 'cv' | 'linkedin' | 'both';
    sourceReferences?: string[];
  }>;
  conflicts?: Array<{
    entityType: 'position' | 'education' | 'certification' | 'project' | 'volunteering';
    title: string;
    issue: string;
    cvValue?: string;
    linkedInValue?: string;
  }>;
}

/**
 * Normalizes text for loose substring checking.
 */
function normalizeForSearch(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]/g, ' ').replace(/\s+/g, ' ').trim();
}

/**
 * Validates whether a set of source references exist in the supplied chunks
 * and whether the excerpt / entity content actually appears in those source chunks.
 */
function auditSourceReferences(
  refs: string[] | undefined,
  entityText: string,
  chunkMap: Map<string, SourceChunk>
): {
  validRefs: string[];
  isSourceBacked: boolean;
  derivedSource: 'cv' | 'linkedin' | 'both';
  auditNotice?: string;
} {
  if (!refs || refs.length === 0) {
    return {
      validRefs: [],
      isSourceBacked: false,
      derivedSource: 'cv',
      auditNotice: 'Unreferenced in source payload: Model provided no source IDs.',
    };
  }

  const validRefs: string[] = [];
  let hasCvRef = false;
  let hasLiRef = false;
  let foundInChunkContent = false;
  const searchNeedle = normalizeForSearch(entityText);

  for (const refId of refs) {
    const chunk = chunkMap.get(refId);
    if (chunk) {
      validRefs.push(refId);
      if (chunk.source === 'cv') hasCvRef = true;
      if (chunk.source === 'linkedin') hasLiRef = true;

      // Verify that at least a distinctive token or phrase from the entity appears in this chunk
      if (searchNeedle.length > 0) {
        const chunkNorm = normalizeForSearch(chunk.text);
        // Check for direct substring or key words
        if (chunkNorm.includes(searchNeedle.slice(0, Math.min(30, searchNeedle.length)))) {
          foundInChunkContent = true;
        } else {
          // Check if at least 2 significant words match
          const words = searchNeedle.split(' ').filter((w) => w.length > 3);
          const matchCount = words.filter((w) => chunkNorm.includes(w)).length;
          if (words.length > 0 && matchCount >= Math.min(2, words.length)) {
            foundInChunkContent = true;
          }
        }
      } else {
        foundInChunkContent = true;
      }
    }
  }

  if (validRefs.length === 0) {
    return {
      validRefs: [],
      isSourceBacked: false,
      derivedSource: 'cv',
      auditNotice: `Unresolved source references: Supplied IDs [${refs.join(', ')}] not found in active chunks.`,
    };
  }

  const derivedSource: 'cv' | 'linkedin' | 'both' =
    hasCvRef && hasLiRef ? 'both' : hasCvRef ? 'cv' : 'linkedin';

  if (!foundInChunkContent) {
    return {
      validRefs,
      isSourceBacked: false,
      derivedSource,
      auditNotice: 'Referenced chunk does not contain verifiable excerpt text.',
    };
  }

  return {
    validRefs,
    isSourceBacked: true,
    derivedSource,
  };
}

/**
 * Deterministically checks for discrepancies between CV and LinkedIn career entries.
 */
function detectDiscrepancies(
  positions: ExtractedFactPosition[],
  education: ExtractedFactEducation[]
): FactConflict[] {
  const conflicts: FactConflict[] = [];

  // 1. Position Title / Date Discrepancies
  // Group positions by normalized company name
  const byCompany = new Map<string, ExtractedFactPosition[]>();
  for (const pos of positions) {
    const normCo = normalizeForSearch(pos.employer);
    if (!normCo) continue;
    const existing = byCompany.get(normCo) || [];
    existing.push(pos);
    byCompany.set(normCo, existing);
  }

  for (const [co, list] of byCompany.entries()) {
    if (list.length >= 2) {
      const cvPos = list.find((p) => p.source === 'cv');
      const liPos = list.find((p) => p.source === 'linkedin');
      if (cvPos && liPos) {
        // Compare titles
        const normCvTitle = normalizeForSearch(cvPos.title);
        const normLiTitle = normalizeForSearch(liPos.title);
        if (normCvTitle && normLiTitle && normCvTitle !== normLiTitle) {
          conflicts.push({
            id: `conf_title_${co.replace(/\s+/g, '_')}`,
            entityType: 'position',
            title: `Job Title Discrepancy at ${cvPos.employer}`,
            issue: 'CV and LinkedIn list different job titles for this employer without promotion clarification.',
            cvValue: cvPos.title,
            linkedInValue: liPos.title,
            status: 'unresolved',
          });
        }

        // Compare dates
        const cvDates = `${cvPos.startDate || 'Unknown'} - ${cvPos.endDate || 'Unknown'}`;
        const liDates = `${liPos.startDate || 'Unknown'} - ${liPos.endDate || 'Unknown'}`;
        if (
          cvPos.startDate &&
          liPos.startDate &&
          normalizeForSearch(cvDates) !== normalizeForSearch(liDates)
        ) {
          conflicts.push({
            id: `conf_dates_${co.replace(/\s+/g, '_')}`,
            entityType: 'position',
            title: `Date Discrepancy at ${cvPos.employer}`,
            issue: 'Tenure dates differ between CV and LinkedIn records.',
            cvValue: cvDates,
            linkedInValue: liDates,
            status: 'unresolved',
          });
        }
      }
    }
  }

  // 2. Education Discrepancies
  const bySchool = new Map<string, ExtractedFactEducation[]>();
  for (const edu of education) {
    const normSchool = normalizeForSearch(edu.school);
    if (!normSchool) continue;
    const existing = bySchool.get(normSchool) || [];
    existing.push(edu);
    bySchool.set(normSchool, existing);
  }

  for (const [school, list] of bySchool.entries()) {
    if (list.length >= 2) {
      const cvEdu = list.find((e) => e.source === 'cv');
      const liEdu = list.find((e) => e.source === 'linkedin');
      if (cvEdu && liEdu) {
        if (
          cvEdu.degree &&
          liEdu.degree &&
          normalizeForSearch(cvEdu.degree) !== normalizeForSearch(liEdu.degree)
        ) {
          conflicts.push({
            id: `conf_edu_${school.replace(/\s+/g, '_')}`,
            entityType: 'education',
            title: `Degree Name Discrepancy at ${cvEdu.school}`,
            issue: 'Degree or major differs between CV and LinkedIn.',
            cvValue: cvEdu.degree,
            linkedInValue: liEdu.degree,
            status: 'unresolved',
          });
        }
      }
    }
  }

  return conflicts;
}

/**
 * Main auditing function for raw fact bank output.
 * Attaches source grounding, validates 'both' claims, preserves evidence precision,
 * flags conflicts, and includes locally extracted link inventory.
 */
export function auditFactBankGrounding(options: {
  raw: RawLlmFactBankOutput;
  sourceChunks: SourceChunk[];
  summary: FactBankSourceSummary;
  existingLinks: ExtractedLink[];
}): LiveFactBankResult {
  const { raw, sourceChunks, summary, existingLinks } = options;
  const chunkMap = new Map<string, SourceChunk>();
  for (const chunk of sourceChunks) {
    chunkMap.set(chunk.id, chunk);
  }

  // 1. Audit Profile
  let profile: ExtractedFactProfile | undefined = undefined;
  if (raw.profile && (raw.profile.headline || raw.profile.aboutText)) {
    const pAudit = auditSourceReferences(
      raw.profile.sourceReferences,
      raw.profile.aboutText || raw.profile.headline || '',
      chunkMap
    );
    profile = {
      headline: raw.profile.headline,
      aboutText: raw.profile.aboutText,
      sourceReferences: pAudit.validRefs,
      isSourceBacked: pAudit.isSourceBacked,
      auditNotice: pAudit.auditNotice,
    };
  }

  // 2. Audit Positions
  const positions: ExtractedFactPosition[] = [];
  if (raw.positions && Array.isArray(raw.positions)) {
    raw.positions.forEach((rawPos, idx) => {
      const posAudit = auditSourceReferences(
        rawPos.sourceReferences,
        `${rawPos.title} ${rawPos.employer}`,
        chunkMap
      );

      // Audit Bullets
      const auditedBullets = (rawPos.bullets || []).map((b, bIdx) => {
        const bAudit = auditSourceReferences(b.sourceReferences, b.text, chunkMap);
        return {
          id: `pos_${idx + 1}_b_${bIdx + 1}`,
          text: b.text,
          sourceReferences: bAudit.validRefs,
          isSourceBacked: bAudit.isSourceBacked,
          auditNotice: bAudit.auditNotice,
        };
      });

      // Strict 'both' check: must have references in both sources
      let finalSource: 'cv' | 'linkedin' | 'both' = rawPos.source || posAudit.derivedSource;
      if (finalSource === 'both' && posAudit.derivedSource !== 'both') {
        finalSource = posAudit.derivedSource;
      }

      positions.push({
        id: `pos_${idx + 1}`,
        title: rawPos.title,
        employer: rawPos.employer,
        startDate: rawPos.startDate,
        endDate: rawPos.endDate,
        isCurrentRole: rawPos.isCurrentRole,
        location: rawPos.location,
        description: rawPos.description,
        bullets: auditedBullets,
        source: finalSource,
        sourceReferences: posAudit.validRefs,
        isSourceBacked: posAudit.isSourceBacked,
        auditNotice: posAudit.auditNotice,
      });
    });
  }

  // 3. Audit Education
  const education: ExtractedFactEducation[] = [];
  if (raw.education && Array.isArray(raw.education)) {
    raw.education.forEach((rawEdu, idx) => {
      const eduAudit = auditSourceReferences(
        rawEdu.sourceReferences,
        `${rawEdu.school} ${rawEdu.degree || ''}`,
        chunkMap
      );

      let finalSource: 'cv' | 'linkedin' | 'both' = rawEdu.source || eduAudit.derivedSource;
      if (finalSource === 'both' && eduAudit.derivedSource !== 'both') {
        finalSource = eduAudit.derivedSource;
      }

      education.push({
        id: `edu_${idx + 1}`,
        school: rawEdu.school,
        degree: rawEdu.degree,
        fieldOfStudy: rawEdu.fieldOfStudy,
        startDate: rawEdu.startDate,
        endDate: rawEdu.endDate,
        notes: rawEdu.notes,
        source: finalSource,
        sourceReferences: eduAudit.validRefs,
        isSourceBacked: eduAudit.isSourceBacked,
        auditNotice: eduAudit.auditNotice,
      });
    });
  }

  // 4. Audit Certifications (Zero licenseNumber retained)
  const certifications: ExtractedFactCertification[] = [];
  if (raw.certifications && Array.isArray(raw.certifications)) {
    raw.certifications.forEach((rawCert, idx) => {
      const certAudit = auditSourceReferences(
        rawCert.sourceReferences,
        `${rawCert.name} ${rawCert.authority || ''}`,
        chunkMap
      );

      let finalSource: 'cv' | 'linkedin' | 'both' = rawCert.source || certAudit.derivedSource;
      if (finalSource === 'both' && certAudit.derivedSource !== 'both') {
        finalSource = certAudit.derivedSource;
      }

      certifications.push({
        id: `cert_${idx + 1}`,
        name: rawCert.name,
        authority: rawCert.authority,
        issueDate: rawCert.issueDate,
        expiryDate: rawCert.expiryDate,
        url: rawCert.url,
        source: finalSource,
        sourceReferences: certAudit.validRefs,
        isSourceBacked: certAudit.isSourceBacked,
        auditNotice: certAudit.auditNotice,
      });
    });
  }

  // 5. Audit Projects
  const projects: ExtractedFactProject[] = [];
  if (raw.projects && Array.isArray(raw.projects)) {
    raw.projects.forEach((rawProj, idx) => {
      const projAudit = auditSourceReferences(
        rawProj.sourceReferences,
        rawProj.title,
        chunkMap
      );

      let finalSource: 'cv' | 'linkedin' | 'both' = rawProj.source || projAudit.derivedSource;
      if (finalSource === 'both' && projAudit.derivedSource !== 'both') {
        finalSource = projAudit.derivedSource;
      }

      projects.push({
        id: `proj_${idx + 1}`,
        title: rawProj.title,
        startDate: rawProj.startDate,
        endDate: rawProj.endDate,
        description: rawProj.description,
        url: rawProj.url,
        source: finalSource,
        sourceReferences: projAudit.validRefs,
        isSourceBacked: projAudit.isSourceBacked,
        auditNotice: projAudit.auditNotice,
      });
    });
  }

  // 6. Audit Volunteering
  const volunteering: ExtractedFactVolunteer[] = [];
  if (raw.volunteering && Array.isArray(raw.volunteering)) {
    raw.volunteering.forEach((rawVol, idx) => {
      const volAudit = auditSourceReferences(
        rawVol.sourceReferences,
        `${rawVol.organization} ${rawVol.role || ''}`,
        chunkMap
      );

      let finalSource: 'cv' | 'linkedin' | 'both' = rawVol.source || volAudit.derivedSource;
      if (finalSource === 'both' && volAudit.derivedSource !== 'both') {
        finalSource = volAudit.derivedSource;
      }

      volunteering.push({
        id: `vol_${idx + 1}`,
        organization: rawVol.organization,
        role: rawVol.role,
        cause: rawVol.cause,
        startDate: rawVol.startDate,
        endDate: rawVol.endDate,
        description: rawVol.description,
        source: finalSource,
        sourceReferences: volAudit.validRefs,
        isSourceBacked: volAudit.isSourceBacked,
        auditNotice: volAudit.auditNotice,
      });
    });
  }

  // 7. Audit Skills (Structured Provenance)
  const skills: ExtractedFactSkill[] = [];
  if (raw.skills && Array.isArray(raw.skills)) {
    raw.skills.forEach((rawSkill, idx) => {
      const skillAudit = auditSourceReferences(
        rawSkill.sourceReferences,
        rawSkill.name,
        chunkMap
      );

      let finalSource: 'cv' | 'linkedin' | 'both' = rawSkill.source || skillAudit.derivedSource;
      if (finalSource === 'both' && skillAudit.derivedSource !== 'both') {
        finalSource = skillAudit.derivedSource;
      }

      skills.push({
        id: `skill_${idx + 1}`,
        name: rawSkill.name,
        category: rawSkill.category || 'domain_competency',
        contextSnippet: rawSkill.contextSnippet,
        source: finalSource,
        sourceReferences: skillAudit.validRefs,
        isSourceBacked: skillAudit.isSourceBacked,
        auditNotice: skillAudit.auditNotice,
      });
    });
  }

  // 8. Conflicts Detection & Reconciliation
  const detectedConflicts = detectDiscrepancies(positions, education);
  const llmConflicts: FactConflict[] = (raw.conflicts || []).map((c, idx) => ({
    id: `llm_conf_${idx + 1}`,
    entityType: c.entityType || 'position',
    title: c.title,
    issue: c.issue,
    cvValue: c.cvValue,
    linkedInValue: c.linkedInValue,
    status: 'unresolved',
  }));

  // Merge unique conflicts
  const conflictMap = new Map<string, FactConflict>();
  for (const c of [...detectedConflicts, ...llmConflicts]) {
    const key = `${c.entityType}_${normalizeForSearch(c.title)}`;
    if (!conflictMap.has(key)) {
      conflictMap.set(key, c);
    }
  }
  const conflicts = Array.from(conflictMap.values());

  return {
    profile,
    positions,
    education,
    certifications,
    projects,
    volunteering,
    skills,
    links: existingLinks,
    conflicts,
    sourceChunks,
    sourceSummary: summary,
    extractedAt: new Date().toISOString(),
    isOutdated: false,
    reviewStatus: 'unreviewed',
  };
}
