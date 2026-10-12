// Fact Bank Intake Preparer & Sanitizer (Milestone 3 / ADR-43)
// 1. Assigns deterministic local source IDs before dispatch.
// 2. Strips raw account files, messages, connections, and credential IDs/license numbers.
// 3. Formats inspectable chunk boundaries for LLM provenance citation.

import type { LinkedInParseResult } from './linkedInArchiveParser';
import type { SourceChunk, FactBankSourceSummary } from '../types/liveFactBank';

export interface PrepareFactBankInput {
  cvText?: string;
  cvSourceLabel?: string;
  linkedInParsed?: LinkedInParseResult | null;
  linkedInPastedText?: string;
  linkedInSourceLabel?: string;
  modelUsed: string;
}

export interface PreparedFactBankPayload {
  sourceChunks: SourceChunk[];
  formattedPromptPayload: string;
  summary: FactBankSourceSummary;
}

/**
 * Splits plain text into paragraphs or logical sections while preserving raw text verbatim.
 */
function chunkPlainText(
  text: string,
  source: 'cv' | 'linkedin',
  prefix: string,
  baseLabel: string
): SourceChunk[] {
  const trimmed = text.trim();
  if (!trimmed) return [];

  // Split on double newlines while preserving whitespace inside blocks
  const rawParagraphs = trimmed.split(/\n\s*\n+/);
  const chunks: SourceChunk[] = [];
  let chunkIdx = 1;
  let currentBuffer = '';

  for (const para of rawParagraphs) {
    const cleanPara = para.trim();
    if (!cleanPara) continue;

    // If buffer + cleanPara exceeds 1200 characters, flush the buffer
    if (currentBuffer.length > 0 && (currentBuffer.length + cleanPara.length) > 1200) {
      chunks.push({
        id: `${prefix}_${chunkIdx++}`,
        source,
        section: 'text',
        label: `${baseLabel} (Section ${chunkIdx - 1})`,
        text: currentBuffer.trim(),
      });
      currentBuffer = cleanPara;
    } else {
      currentBuffer = currentBuffer ? `${currentBuffer}\n\n${cleanPara}` : cleanPara;
    }
  }

  if (currentBuffer.trim()) {
    chunks.push({
      id: `${prefix}_${chunkIdx++}`,
      source,
      section: 'text',
      label: `${baseLabel} (Section ${chunkIdx - 1})`,
      text: currentBuffer.trim(),
    });
  }

  return chunks;
}

/**
 * Prepares and sanitizes candidate career sources into structured local chunks
 * with unambiguous source IDs. Enforces privacy boundaries by stripping private records.
 */
export function prepareFactBankPayload(input: PrepareFactBankInput): PreparedFactBankPayload {
  const chunks: SourceChunk[] = [];
  let cvCharCount = 0;
  let linkedInRecordCount = 0;

  // 1. Chunk CV / Resume Text
  if (input.cvText && input.cvText.trim().length > 0) {
    const cleanCv = input.cvText.trim();
    cvCharCount = cleanCv.length;
    const cvChunks = chunkPlainText(cleanCv, 'cv', 'src_cv_c', 'CV Excerpt');
    chunks.push(...cvChunks);
  }

  // 2. Chunk LinkedIn Data (Prefer parsed structured files over raw paste)
  if (input.linkedInParsed && input.linkedInParsed.success) {
    const li = input.linkedInParsed;

    // Profile (About / Headline)
    if (li.profile && (li.profile.headline || li.profile.summary)) {
      linkedInRecordCount += 1;
      const parts: string[] = [];
      if (li.profile.headline) parts.push(`Headline: ${li.profile.headline}`);
      if (li.profile.summary) parts.push(`Summary/About:\n${li.profile.summary}`);
      if (li.profile.industry) parts.push(`Industry: ${li.profile.industry}`);
      if (li.profile.geoLocation) parts.push(`Location: ${li.profile.geoLocation}`);
      chunks.push({
        id: 'src_li_profile',
        source: 'linkedin',
        section: 'profile',
        label: 'LinkedIn Profile Summary',
        text: parts.join('\n'),
      });
    }

    // Positions
    if (li.positions && li.positions.length > 0) {
      linkedInRecordCount += li.positions.length;
      li.positions.forEach((pos, idx) => {
        const id = `src_li_pos_${idx + 1}`;
        const lines: string[] = [
          `Title: ${pos.title}`,
          `Company: ${pos.company}`,
        ];
        if (pos.startDate || pos.endDate) {
          lines.push(`Dates: ${pos.startDate || 'Unknown'} - ${pos.endDate || 'Present'}`);
        }
        if (pos.location) lines.push(`Location: ${pos.location}`);
        if (pos.description) lines.push(`Description:\n${pos.description}`);
        chunks.push({
          id,
          source: 'linkedin',
          section: 'position',
          label: `LinkedIn Role: ${pos.company} (${pos.title})`,
          text: lines.join('\n'),
        });
      });
    }

    // Education
    if (li.education && li.education.length > 0) {
      linkedInRecordCount += li.education.length;
      li.education.forEach((edu, idx) => {
        const id = `src_li_edu_${idx + 1}`;
        const lines: string[] = [`School: ${edu.school}`];
        if (edu.degree) lines.push(`Degree: ${edu.degree}`);
        if (edu.fieldOfStudy) lines.push(`Field of Study: ${edu.fieldOfStudy}`);
        if (edu.startDate || edu.endDate) {
          lines.push(`Dates: ${edu.startDate || 'Unknown'} - ${edu.endDate || 'Unknown'}`);
        }
        if (edu.notes) lines.push(`Coursework/Notes: ${edu.notes}`);
        chunks.push({
          id,
          source: 'linkedin',
          section: 'education',
          label: `LinkedIn Education: ${edu.school}`,
          text: lines.join('\n'),
        });
      });
    }

    // Certifications (CRITICAL: licenseNumber is deliberately stripped)
    if (li.certifications && li.certifications.length > 0) {
      linkedInRecordCount += li.certifications.length;
      li.certifications.forEach((cert, idx) => {
        const id = `src_li_cert_${idx + 1}`;
        const lines: string[] = [`Certification Name: ${cert.name}`];
        if (cert.authority) lines.push(`Authority: ${cert.authority}`);
        if (cert.startDate) lines.push(`Issue Date: ${cert.startDate}`);
        if (cert.endDate) lines.push(`Expiry Date: ${cert.endDate}`);
        if (cert.url) lines.push(`URL: ${cert.url}`);
        // licenseNumber / credential ID is EXCLUDED from AI input by design
        chunks.push({
          id,
          source: 'linkedin',
          section: 'certification',
          label: `LinkedIn Certification: ${cert.name}`,
          text: lines.join('\n'),
        });
      });
    }

    // Projects
    if (li.projects && li.projects.length > 0) {
      linkedInRecordCount += li.projects.length;
      li.projects.forEach((proj, idx) => {
        const id = `src_li_proj_${idx + 1}`;
        const lines: string[] = [`Project Title: ${proj.title}`];
        if (proj.startDate || proj.endDate) {
          lines.push(`Dates: ${proj.startDate || 'Unknown'} - ${proj.endDate || 'Unknown'}`);
        }
        if (proj.description) lines.push(`Description: ${proj.description}`);
        if (proj.url) lines.push(`URL: ${proj.url}`);
        chunks.push({
          id,
          source: 'linkedin',
          section: 'project',
          label: `LinkedIn Project: ${proj.title}`,
          text: lines.join('\n'),
        });
      });
    }

    // Volunteering
    if (li.volunteering && li.volunteering.length > 0) {
      linkedInRecordCount += li.volunteering.length;
      li.volunteering.forEach((vol, idx) => {
        const id = `src_li_vol_${idx + 1}`;
        const lines: string[] = [`Organization: ${vol.organization || 'Unknown'}`];
        if (vol.role) lines.push(`Role: ${vol.role}`);
        if (vol.cause) lines.push(`Cause: ${vol.cause}`);
        if (vol.startDate || vol.endDate) {
          lines.push(`Dates: ${vol.startDate || 'Unknown'} - ${vol.endDate || 'Unknown'}`);
        }
        if (vol.description) lines.push(`Description: ${vol.description}`);
        chunks.push({
          id,
          source: 'linkedin',
          section: 'volunteering',
          label: `LinkedIn Volunteer: ${vol.organization || 'Volunteer Experience'}`,
          text: lines.join('\n'),
        });
      });
    }

    // Skills
    if (li.skills && li.skills.length > 0) {
      linkedInRecordCount += li.skills.length;
      const skillsList = li.skills.map((s) => s.name).join(', ');
      chunks.push({
        id: 'src_li_skills',
        source: 'linkedin',
        section: 'skills',
        label: 'LinkedIn Skills Inventory',
        text: `Skills: ${skillsList}`,
      });
    }
  } else if (input.linkedInPastedText && input.linkedInPastedText.trim().length > 0) {
    const cleanLi = input.linkedInPastedText.trim();
    linkedInRecordCount += 1;
    const liChunks = chunkPlainText(cleanLi, 'linkedin', 'src_li_c', 'LinkedIn Excerpt');
    chunks.push(...liChunks);
  }

  // Build formatted text payload
  const formattedBlocks: string[] = [];
  for (const chunk of chunks) {
    formattedBlocks.push(
      `--- [SOURCE_CHUNK id="${chunk.id}" source="${chunk.source}" section="${chunk.section}" label="${chunk.label}"] ---\n${chunk.text}\n--- [END_SOURCE_CHUNK id="${chunk.id}"] ---`
    );
  }
  const formattedPromptPayload = formattedBlocks.join('\n\n');

  const summary: FactBankSourceSummary = {
    cvIncluded: cvCharCount > 0,
    cvCharCount,
    cvSourceLabel: input.cvSourceLabel || (cvCharCount > 0 ? 'CV Document' : 'None'),
    linkedInIncluded: linkedInRecordCount > 0,
    linkedInRecordCount,
    linkedInSourceLabel: input.linkedInSourceLabel || (linkedInRecordCount > 0 ? 'LinkedIn Export / Text' : 'None'),
    modelUsed: input.modelUsed,
    sanitizedPayloadCharCount: formattedPromptPayload.length,
    excludedSections: [
      'Account.csv & security settings',
      'Messages & InMails (Messages.csv)',
      'Connections & contacts (Connections.csv)',
      'Invitations & address book syncs',
      'Credential license numbers & certificate IDs',
    ],
  };

  return {
    sourceChunks: chunks,
    formattedPromptPayload,
    summary,
  };
}
