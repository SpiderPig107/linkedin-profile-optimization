import * as fflate from 'fflate';
import * as mammoth from 'mammoth';
import { DOMParser as XmldomParser } from '@xmldom/xmldom';

function getDomParser(): DOMParser {
  if (typeof globalThis.DOMParser !== 'undefined') {
    return new globalThis.DOMParser();
  }
  return new XmldomParser() as unknown as DOMParser;
}

export type LinkKind =
  | 'external_http'
  | 'mailto'
  | 'tel'
  | 'internal_bookmark'
  | 'unsafe_scheme'
  | 'unresolved'
  | 'malformed';

export interface ExtractedLink {
  id: string;
  label: string;
  url: string;
  kind: LinkKind;
  isClickable: boolean; // strictly true ONLY for valid http/https URLs parsed by new URL()
  source: 'embedded_hyperlink' | 'raw_text_url' | 'linkedin';
  occurrenceIndex: number;
  notice?: string;
  provenance?: string;
}

export interface ParseResult {
  success: boolean;
  text?: string;
  charCount?: number;
  fileName?: string;
  error?: string;
  warning?: string;
  links?: ExtractedLink[];
}

/**
 * Parses plain text files (.txt, .md).
 */
export async function parsePlainTextFile(file: File): Promise<ParseResult> {
  if (file.size === 0) {
    return {
      success: false,
      fileName: file.name,
      error: 'The selected text file is empty (0 bytes).',
    };
  }

  try {
    const text = await file.text();
    if (!text.trim()) {
      return {
        success: false,
        fileName: file.name,
        error: 'The selected text file contains only whitespace.',
      };
    }

    return {
      success: true,
      text,
      charCount: text.length,
      fileName: file.name,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown read error';
    return {
      success: false,
      fileName: file.name,
      error: `Failed to read plain text file: ${message}`,
    };
  }
}

/**
 * Helper to unescape XML character entities.
 */
function unescapeXml(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(parseInt(dec, 10)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
}

/**
 * Extracts plain text from raw Word document XML with preserved paragraph and table separation.
 * Used strictly as a fallback if the primary mammoth extractor produces no readable text.
 */
function extractFromWordXmlFallback(xmlText: string): string {
  const blocks: string[] = [];

  // Match any paragraph (<w:p>) or table row (<w:tr>)
  const blockRegex = /<w:(?:p|tr)(?: [^>]*)?>(.*?)<\/w:(?:p|tr)>/gs;
  const textRunRegex = /<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g;

  let blockMatch: RegExpExecArray | null;
  while ((blockMatch = blockRegex.exec(xmlText)) !== null) {
    const blockContent = blockMatch[1];
    let blockText = '';
    let tMatch: RegExpExecArray | null;
    while ((tMatch = textRunRegex.exec(blockContent)) !== null) {
      blockText += tMatch[1];
    }
    const cleaned = unescapeXml(blockText).trim();
    if (cleaned) {
      blocks.push(cleaned);
    }
  }

  // If no block matched (e.g. custom template wrappers), collect all text runs directly
  if (blocks.length === 0) {
    let allRunsText = '';
    let tMatch: RegExpExecArray | null;
    while ((tMatch = textRunRegex.exec(xmlText)) !== null) {
      allRunsText += tMatch[1] + ' ';
    }
    const cleanedAll = unescapeXml(allRunsText).trim();
    if (cleanedAll) {
      blocks.push(cleanedAll);
    }
  }

  return blocks.join('\n\n');
}

const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const R_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const REL_DOC_NS = 'http://schemas.openxmlformats.org/package/2006/relationships';
const HYPERLINK_TYPE = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink';

/**
 * Namespace-aware OpenXML link extractor.
 * Extracts embedded hyperlinks from word/document.xml and word/_rels/document.xml.rels,
 * plus raw URLs in visible text without duplicating already-captured links.
 */
export function extractDocxLinks(
  unzipped: Record<string, Uint8Array>,
  extractedText: string
): { links: ExtractedLink[]; coverageNotice: string } {
  const coverageNotice =
    'Link extraction covers main document body and tables. Links in headers, footers, footnotes, endnotes, or detached text boxes are not covered.';
  const links: ExtractedLink[] = [];
  const labelCounts = new Map<string, number>();

  // 1. Parse word/_rels/document.xml.rels using namespace-aware DOMParser
  const relsKey = Object.keys(unzipped).find(
    (k) => k.toLowerCase() === 'word/_rels/document.xml.rels'
  );
  const relMap = new Map<string, { target: string; isExternal: boolean }>();
  let relsMissing = false;

  if (relsKey && unzipped[relsKey]) {
    try {
      const relsXml = new TextDecoder('utf-8').decode(unzipped[relsKey]);
      const relsDoc = getDomParser().parseFromString(relsXml, 'application/xml');
      let relElements = relsDoc.getElementsByTagNameNS(REL_DOC_NS, 'Relationship');
      if (!relElements || relElements.length === 0) {
        relElements = relsDoc.getElementsByTagName('Relationship');
      }
      for (let i = 0; i < relElements.length; i++) {
        const el = relElements[i];
        const type = el.getAttribute('Type') || '';
        // Validate relationship type matches OpenXML hyperlink specification
        if (type === HYPERLINK_TYPE || type.toLowerCase().endsWith('/hyperlink')) {
          const id = el.getAttribute('Id') || '';
          const target = el.getAttribute('Target') || '';
          const targetMode = el.getAttribute('TargetMode') || '';
          if (id) {
            relMap.set(id, {
              target,
              isExternal: targetMode.toLowerCase() === 'external',
            });
          }
        }
      }
    } catch {
      relsMissing = true;
    }
  } else {
    relsMissing = true;
  }

  // 2. Parse word/document.xml using namespace-aware DOMParser
  const docKey = Object.keys(unzipped).find(
    (k) => k.toLowerCase() === 'word/document.xml'
  );

  if (docKey && unzipped[docKey]) {
    try {
      const docXml = new TextDecoder('utf-8').decode(unzipped[docKey]);
      const doc = getDomParser().parseFromString(docXml, 'application/xml');
      let linkElements = doc.getElementsByTagNameNS(W_NS, 'hyperlink');
      if (!linkElements || linkElements.length === 0) {
        linkElements = doc.getElementsByTagName('w:hyperlink');
      }

      // Respect resource limits (up to 100 links per document)
      const maxLinks = Math.min(linkElements.length, 100);
      for (let i = 0; i < maxLinks; i++) {
        const el = linkElements[i];
        const rId =
          el.getAttributeNS(R_NS, 'id') ||
          el.getAttribute('r:id') ||
          el.getAttribute('id') ||
          '';
        const anchor =
          el.getAttributeNS(W_NS, 'anchor') ||
          el.getAttribute('w:anchor') ||
          el.getAttribute('anchor') ||
          '';

        let tElements = el.getElementsByTagNameNS(W_NS, 't');
        if (!tElements || tElements.length === 0) {
          tElements = el.getElementsByTagName('w:t');
        }
        let label = '';
        for (let j = 0; j < tElements.length; j++) {
          label += tElements[j].textContent || '';
        }
        label = label.trim() || 'Untitled link';
        const occ = (labelCounts.get(label) || 0) + 1;
        labelCounts.set(label, occ);

        // Internal bookmark detection
        if (anchor || (!rId && anchor)) {
          links.push({
            id: `link-${links.length + 1}`,
            label,
            url: `#${anchor}`,
            kind: 'internal_bookmark',
            isClickable: false,
            source: 'embedded_hyperlink',
            occurrenceIndex: occ,
            notice: 'Internal document bookmark',
          });
          continue;
        }

        // Unresolved relationship target detection
        if (!rId || !relMap.has(rId)) {
          links.push({
            id: `link-${links.length + 1}`,
            label,
            url: '',
            kind: 'unresolved',
            isClickable: false,
            source: 'embedded_hyperlink',
            occurrenceIndex: occ,
            notice: relsMissing
              ? 'Relationship file missing'
              : 'Unresolved relationship target',
          });
          continue;
        }

        const rel = relMap.get(rId)!;
        const target = rel.target;

        if (target.startsWith('mailto:')) {
          links.push({
            id: `link-${links.length + 1}`,
            label,
            url: target,
            kind: 'mailto',
            isClickable: false,
            source: 'embedded_hyperlink',
            occurrenceIndex: occ,
            notice: 'Contact email (mailto) · Kept in separate link inventory',
          });
        } else if (target.startsWith('tel:')) {
          links.push({
            id: `link-${links.length + 1}`,
            label,
            url: target,
            kind: 'tel',
            isClickable: false,
            source: 'embedded_hyperlink',
            occurrenceIndex: occ,
            notice: 'Contact phone (tel) · Kept in separate link inventory',
          });
        } else {
          // Validate with URL parser
          try {
            const parsed = new URL(target);
            if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
              links.push({
                id: `link-${links.length + 1}`,
                label,
                url: parsed.href,
                kind: 'external_http',
                isClickable: true,
                source: 'embedded_hyperlink',
                occurrenceIndex: occ,
                notice: `External web link (${parsed.protocol.replace(':', '')})`,
              });
            } else if (
              ['javascript:', 'data:', 'vbscript:', 'file:'].includes(parsed.protocol)
            ) {
              links.push({
                id: `link-${links.length + 1}`,
                label,
                url: target,
                kind: 'unsafe_scheme',
                isClickable: false,
                source: 'embedded_hyperlink',
                occurrenceIndex: occ,
                notice: `Blocked unsafe scheme (${parsed.protocol}) · Non-clickable`,
              });
            } else {
              links.push({
                id: `link-${links.length + 1}`,
                label,
                url: target,
                kind: 'unresolved',
                isClickable: false,
                source: 'embedded_hyperlink',
                occurrenceIndex: occ,
                notice: `Unsupported protocol (${parsed.protocol}) · Non-clickable`,
              });
            }
          } catch {
            if (target.startsWith('#')) {
              links.push({
                id: `link-${links.length + 1}`,
                label,
                url: target,
                kind: 'internal_bookmark',
                isClickable: false,
                source: 'embedded_hyperlink',
                occurrenceIndex: occ,
                notice: 'Internal document bookmark',
              });
            } else {
              links.push({
                id: `link-${links.length + 1}`,
                label,
                url: target,
                kind: 'malformed',
                isClickable: false,
                source: 'embedded_hyperlink',
                occurrenceIndex: occ,
                notice: 'Malformed or non-standard URL · Non-clickable',
              });
            }
          }
        }
      }
    } catch {
      // Graceful error isolation
    }
  }

  // 3. Scan extracted visible text for raw URLs that were not embedded hyperlinks
  if (extractedText) {
    const rawUrlRegex = /(https?:\/\/[^\s<>"'{}|\\^`]+)/g;
    let match: RegExpExecArray | null;
    while ((match = rawUrlRegex.exec(extractedText)) !== null) {
      let rawUrl = match[1];
      rawUrl = rawUrl.replace(/[.,;:)]+$/, '');
      if (!rawUrl) continue;

      // Do NOT re-add if already captured from an embedded hyperlink
      const alreadyCaptured = links.some(
        (l) => l.url.toLowerCase() === rawUrl.toLowerCase()
      );
      if (!alreadyCaptured) {
        try {
          const parsed = new URL(rawUrl);
          if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
            links.push({
              id: `link-${links.length + 1}`,
              label: rawUrl,
              url: parsed.href,
              kind: 'external_http',
              isClickable: true,
              source: 'raw_text_url',
              occurrenceIndex: 1,
              notice: `Raw URL found in document text (${parsed.protocol.replace(':', '')})`,
            });
          }
        } catch {
          // Ignore invalid matches
        }
      }
    }
  }

  return { links, coverageNotice };
}

/**
 * Parses Word (.docx) files.
 * Uses mammoth as the primary extractor for industry-standard OpenXML support (paragraphs, tables, content controls).
 * Falls back to in-memory XML extraction only if mammoth yields no text, preventing duplicated text.
 * Extracts embedded hyperlinks and raw text URLs with namespace-aware DOMParser.
 */
export async function parseDocxFile(file: File): Promise<ParseResult> {
  if (file.size === 0) {
    return {
      success: false,
      fileName: file.name,
      error: 'The selected DOCX file is empty (0 bytes).',
    };
  }

  let arrayBuffer: ArrayBuffer;
  try {
    arrayBuffer = await file.arrayBuffer();
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown read error';
    return {
      success: false,
      fileName: file.name,
      error: `Failed to read DOCX file: ${message}`,
    };
  }

  // ---------------------------------------------------------------------------
  // Layer 1: Primary extraction via mammoth (handles paragraphs, tables, content controls)
  // ---------------------------------------------------------------------------
  let primaryText = '';
  try {
    const options: { arrayBuffer: ArrayBuffer; buffer?: any } = { arrayBuffer };
    const globalBuffer = (globalThis as any).Buffer;
    if (typeof globalBuffer !== 'undefined' && typeof globalBuffer.from === 'function') {
      options.buffer = globalBuffer.from(arrayBuffer);
    }
    const mammothExtract = mammoth.extractRawText || (mammoth as any).default?.extractRawText;
    if (typeof mammothExtract === 'function') {
      const res = await mammothExtract(options);
      if (res && typeof res.value === 'string' && res.value.trim().length > 0) {
        primaryText = res.value.trim();
      }
    }
  } catch {
    // Mammoth encountered an error; proceed to Layer 2 fallback without duplication
  }

  // Unzip archive for OpenXML relationship & link extraction and fallback handling
  let unzipped: Record<string, Uint8Array> | null = null;
  try {
    const bytes = new Uint8Array(arrayBuffer);
    unzipped = fflate.unzipSync(bytes);
  } catch {
    // If unzipping failed and primary text was also empty, report corrupt archive
    if (!primaryText) {
      return {
        success: false,
        fileName: file.name,
        error:
          'Unable to read DOCX archive. The file may be corrupted, password-protected, or in an invalid format.',
      };
    }
  }

  // If primaryText succeeded, extract links and return cleanly
  if (primaryText) {
    let extractedLinks: ExtractedLink[] = [];
    if (unzipped) {
      const linkResult = extractDocxLinks(unzipped, primaryText);
      extractedLinks = linkResult.links;
    }

    return {
      success: true,
      text: primaryText,
      charCount: primaryText.length,
      fileName: file.name,
      links: extractedLinks,
      warning:
        'Plain text extracted. DOCX formatting, tables, and styling are simplified. Check text for completeness before proceeding.',
    };
  }

  // ---------------------------------------------------------------------------
  // Layer 2: Fallback in-memory extraction via fflate + OpenXML stream inspection
  // Executed ONLY if primary extractor yielded zero text, preventing text duplication
  // ---------------------------------------------------------------------------
  try {
    if (!unzipped) {
      return {
        success: false,
        fileName: file.name,
        error:
          'Unable to read DOCX archive. The file may be corrupted, password-protected, or in an invalid format.',
      };
    }

    const docXmlKey = Object.keys(unzipped).find(
      (k) => k.toLowerCase() === 'word/document.xml'
    );

    if (!docXmlKey || !unzipped[docXmlKey]) {
      return {
        success: false,
        fileName: file.name,
        error: 'Invalid DOCX structure: missing word/document.xml text content.',
      };
    }

    const xmlBytes = unzipped[docXmlKey];
    let xmlText = new TextDecoder('utf-8').decode(xmlBytes);
    // If UTF-8 produced replacement characters, attempt UTF-16LE decoding
    if (xmlText.includes('\uFFFD') && xmlBytes.length > 2) {
      try {
        const utf16Candidate = new TextDecoder('utf-16le').decode(xmlBytes);
        if (!utf16Candidate.includes('\uFFFD')) {
          xmlText = utf16Candidate;
        }
      } catch {
        // Retain original utf-8
      }
    }

    const fallbackText = extractFromWordXmlFallback(xmlText);

    if (fallbackText) {
      const linkResult = extractDocxLinks(unzipped, fallbackText);
      return {
        success: true,
        text: fallbackText,
        charCount: fallbackText.length,
        fileName: file.name,
        links: linkResult.links,
        warning:
          'Plain text extracted. DOCX formatting, tables, and styling are simplified. Check text for completeness before proceeding.',
      };
    }

    // Both primary and fallback extractors yielded 0 characters
    return {
      success: false,
      fileName: file.name,
      error:
        'Unable to extract readable text from this DOCX file. The document layout or formatting may not be supported. You can use "Paste text" below to paste your resume content directly.',
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown read error';
    return {
      success: false,
      fileName: file.name,
      error: `Failed to process DOCX file: ${message}`,
    };
  }
}

/**
 * Validates extension and executes appropriate local parser.
 */
export async function validateAndParseFile(
  file: File,
  sourceType: 'cv' | 'linkedin'
): Promise<ParseResult> {
  const extension = file.name.split('.').pop()?.toLowerCase() || '';

  if (sourceType === 'cv') {
    if (extension === 'txt' || extension === 'text' || extension === 'md') {
      return parsePlainTextFile(file);
    }
    if (extension === 'docx') {
      return parseDocxFile(file);
    }
    if (extension === 'pdf') {
      return {
        success: false,
        fileName: file.name,
        error:
          'PDF upload is scheduled for a future increment. In Increment B1, please upload a TXT or DOCX file, or paste your resume text.',
      };
    }
    if (extension === 'zip') {
      return {
        success: false,
        fileName: file.name,
        error:
          'ZIP archives are not supported for CVs. Please upload a TXT or DOCX file, or paste text.',
      };
    }
    return {
      success: false,
      fileName: file.name,
      error: `Unsupported file format (.${extension}). CV intake currently supports TXT and DOCX files.`,
    };
  }

  // LinkedIn source
  if (extension === 'txt' || extension === 'text') {
    return parsePlainTextFile(file);
  }
  if (extension === 'zip') {
    return {
      success: false,
      fileName: file.name,
      error:
        'LinkedIn ZIP archive import is scheduled for Increment B2. In Increment B1, please paste profile text or upload a TXT file.',
    };
  }
  if (extension === 'pdf' || extension === 'docx') {
    return {
      success: false,
      fileName: file.name,
      error:
        `LinkedIn profile intake does not accept .${extension} files. In Increment B1, please paste your profile text or upload a TXT file.`,
    };
  }

  return {
    success: false,
    fileName: file.name,
    error: `Unsupported file format (.${extension}). LinkedIn intake currently supports TXT files or pasted text.`,
  };
}
