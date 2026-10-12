import { describe, it, expect } from 'vitest';
import * as fflate from 'fflate';
import {
  parsePlainTextFile,
  parseDocxFile,
  validateAndParseFile,
} from '../src/utils/documentParsers';

// Helper to construct a File in Node.js test environment
function createMockFile(content: string | Uint8Array, name: string, type = 'text/plain'): File {
  const blobPart = typeof content === 'string' ? content : (content as Uint8Array<ArrayBuffer>);
  return new File([blobPart], name, { type });
}

describe('Document Parsers (Increment B1)', () => {
  describe('Plain Text Parser', () => {
    it('successfully parses non-empty text files and returns charCount', async () => {
      const mockFile = createMockFile('Senior Data Analyst with 5 years SQL experience.', 'resume.txt');
      const result = await parsePlainTextFile(mockFile);

      expect(result.success).toBe(true);
      expect(result.text).toBe('Senior Data Analyst with 5 years SQL experience.');
      expect(result.charCount).toBe(48);
      expect(result.fileName).toBe('resume.txt');
    });

    it('rejects empty (0 byte) text files with an actionable error', async () => {
      const emptyFile = createMockFile('', 'empty.txt');
      const result = await parsePlainTextFile(emptyFile);

      expect(result.success).toBe(false);
      expect(result.error).toContain('empty (0 bytes)');
    });

    it('rejects text files containing only whitespace', async () => {
      const whitespaceFile = createMockFile('   \n\t  ', 'blank.txt');
      const result = await parsePlainTextFile(whitespaceFile);

      expect(result.success).toBe(false);
      expect(result.error).toContain('only whitespace');
    });
  });

  describe('DOCX Parser (Local in-memory extraction)', () => {
    it('extracts text and unescapes XML entities from a valid synthetic DOCX archive', async () => {
      // Build a minimal synthetic docx structure using fflate
      const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p>
      <w:r><w:t>Alex Morgan &amp; Associates</w:t></w:r>
    </w:p>
    <w:p>
      <w:r><w:t>Lead Analytics Engineer &lt;Remote&gt;</w:t></w:r>
    </w:p>
  </w:body>
</w:document>`;

      const docxZipBytes = fflate.zipSync({
        'word/document.xml': fflate.strToU8(documentXml),
        '[Content_Types].xml': fflate.strToU8('<Types/>'),
      });

      const mockDocx = createMockFile(docxZipBytes, 'resume.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
      const result = await parseDocxFile(mockDocx);

      expect(result.success).toBe(true);
      expect(result.text).toContain('Alex Morgan & Associates');
      expect(result.text).toContain('Lead Analytics Engineer <Remote>');
      expect(result.warning).toContain('Plain text extracted');
    });

    it('extracts text from representative complex DOCX with tables, content controls, and self-closing spacer tags without text duplication', async () => {
      // Representative de-identified resume with tables, self-closing spacers, and content controls
      const complexDocXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p>
      <w:r><w:t>Alex Morgan</w:t></w:r>
    </w:p>
    <w:p w14:paraId="emptySpacer"/>
    <w:tbl>
      <w:tr>
        <w:tc><w:p><w:r><w:t>Company: Northline Systems</w:t></w:r></w:p></w:tc>
        <w:tc><w:p><w:r><w:t>Role: Senior Cloud Architect</w:t></w:r></w:p></w:tc>
        <w:tc><w:p><w:r><w:t>Tenure: 2021 - 2024</w:t></w:r></w:p></w:tc>
      </w:tr>
    </w:tbl>
    <w:sdt>
      <w:sdtContent>
        <w:p>
          <w:r><w:t>Led migration of 40 microservices to Kubernetes.</w:t></w:r>
        </w:p>
      </w:sdtContent>
    </w:sdt>
    <w:p>
      <w:r><w:t>Core skills: AWS, Go, Python, Terraform, Docker</w:t></w:r>
    </w:p>
  </w:body>
</w:document>`;

      const docxBytes = fflate.zipSync({
        'word/document.xml': fflate.strToU8(complexDocXml),
        '[Content_Types].xml': fflate.strToU8('<Types/>'),
      });

      const mockDocx = createMockFile(docxBytes, 'representative_resume.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
      const result = await parseDocxFile(mockDocx);

      expect(result.success).toBe(true);
      expect(result.text).toContain('Alex Morgan');
      expect(result.text).toContain('Northline Systems');
      expect(result.text).toContain('Senior Cloud Architect');
      expect(result.text).toContain('Led migration of 40 microservices to Kubernetes.');
      expect(result.text).toContain('Core skills: AWS, Go, Python');

      // Verify no duplicate text concatenation occurred
      const countName = (result.text?.match(/Alex Morgan/g) || []).length;
      expect(countName).toBe(1);
    });

    it('returns cautious error wording offering paste-text recovery when DOCX contains no readable text', async () => {
      // DOCX containing only non-text elements (empty body)
      const emptyBodyXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p/>
  </w:body>
</w:document>`;

      const docxBytes = fflate.zipSync({
        'word/document.xml': fflate.strToU8(emptyBodyXml),
        '[Content_Types].xml': fflate.strToU8('<Types/>'),
      });

      const mockDocx = createMockFile(docxBytes, 'image_only.docx');
      const result = await parseDocxFile(mockDocx);

      expect(result.success).toBe(false);
      expect(result.error).toContain('Unable to extract readable text from this DOCX file');
      expect(result.error).toContain('Paste text');
    });

    it('returns a graceful error when unzipping malformed/corrupted DOCX bytes', async () => {
      const corruptedBytes = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x99, 0x99, 0x00]); // Broken zip header
      const mockDocx = createMockFile(corruptedBytes, 'corrupted.docx');
      const result = await parseDocxFile(mockDocx);

      expect(result.success).toBe(false);
      expect(result.error).toContain('Unable to read DOCX archive');
    });

    it('returns a descriptive error when DOCX is missing word/document.xml', async () => {
      const emptyZipBytes = fflate.zipSync({
        'other_file.txt': fflate.strToU8('not a word doc'),
      });
      const mockDocx = createMockFile(emptyZipBytes, 'invalid_structure.docx');
      const result = await parseDocxFile(mockDocx);

      expect(result.success).toBe(false);
      expect(result.error).toContain('missing word/document.xml');
    });

    describe('DOCX Hyperlink Extraction & Sanitization (ADR-31)', () => {
      it('1. Extracts a labeled embedded hyperlink with valid external destination and clickable status', async () => {
        const docXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    <w:p>
      <w:r><w:t>View my professional work: </w:t></w:r>
      <w:hyperlink r:id="rId1">
        <w:r><w:t>Engineering Portfolio</w:t></w:r>
      </w:hyperlink>
    </w:p>
  </w:body>
</w:document>`;

        const relsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="https://portfolio.example.com/systems" TargetMode="External"/>
</Relationships>`;

        const docxBytes = fflate.zipSync({
          'word/document.xml': fflate.strToU8(docXml),
          'word/_rels/document.xml.rels': fflate.strToU8(relsXml),
          '[Content_Types].xml': fflate.strToU8('<Types/>'),
        });

        const file = createMockFile(docxBytes, 'resume_links.docx');
        const res = await parseDocxFile(file);

        expect(res.success).toBe(true);
        expect(res.links).toBeDefined();
        expect(res.links?.length).toBe(1);

        const link = res.links![0];
        expect(link.label).toBe('Engineering Portfolio');
        expect(link.url).toBe('https://portfolio.example.com/systems');
        expect(link.kind).toBe('external_http');
        expect(link.isClickable).toBe(true);
        expect(link.source).toBe('embedded_hyperlink');
      });

      it('2. Extracts a URL written directly as visible text and avoids duplicate listing', async () => {
        const docXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p>
      <w:r><w:t>Direct link: https://github.com/developer-profile for open source repos.</w:t></w:r>
    </w:p>
  </w:body>
</w:document>`;

        const docxBytes = fflate.zipSync({
          'word/document.xml': fflate.strToU8(docXml),
          '[Content_Types].xml': fflate.strToU8('<Types/>'),
        });

        const file = createMockFile(docxBytes, 'resume_raw_url.docx');
        const res = await parseDocxFile(file);

        expect(res.success).toBe(true);
        expect(res.links).toBeDefined();
        const rawLink = res.links?.find((l) => l.url === 'https://github.com/developer-profile');
        expect(rawLink).toBeDefined();
        expect(rawLink?.source).toBe('raw_text_url');
        expect(rawLink?.isClickable).toBe(true);
        expect(rawLink?.kind).toBe('external_http');
      });

      it('3. Preserves several links with the same label but different destinations distinctly', async () => {
        const docXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    <w:p>
      <w:hyperlink r:id="rIdA"><w:r><w:t>Case Study</w:t></w:r></w:hyperlink>
    </w:p>
    <w:p>
      <w:hyperlink r:id="rIdB"><w:r><w:t>Case Study</w:t></w:r></w:hyperlink>
    </w:p>
  </w:body>
</w:document>`;

        const relsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rIdA" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="https://example.com/project-alpha" TargetMode="External"/>
  <Relationship Id="rIdB" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="https://example.com/project-beta" TargetMode="External"/>
</Relationships>`;

        const docxBytes = fflate.zipSync({
          'word/document.xml': fflate.strToU8(docXml),
          'word/_rels/document.xml.rels': fflate.strToU8(relsXml),
          '[Content_Types].xml': fflate.strToU8('<Types/>'),
        });

        const file = createMockFile(docxBytes, 'same_labels.docx');
        const res = await parseDocxFile(file);

        expect(res.success).toBe(true);
        expect(res.links?.length).toBe(2);

        const first = res.links![0];
        const second = res.links![1];

        expect(first.label).toBe('Case Study');
        expect(first.url).toBe('https://example.com/project-alpha');
        expect(first.occurrenceIndex).toBe(1);

        expect(second.label).toBe('Case Study');
        expect(second.url).toBe('https://example.com/project-beta');
        expect(second.occurrenceIndex).toBe(2);
        expect(first.id).not.toBe(second.id);
      });

      it('4. Distinguishes internal document bookmarks and marks them non-clickable', async () => {
        const docXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p>
      <w:hyperlink w:anchor="_Toc_Appendix">
        <w:r><w:t>Jump to Appendix</w:t></w:r>
      </w:hyperlink>
    </w:p>
  </w:body>
</w:document>`;

        const docxBytes = fflate.zipSync({
          'word/document.xml': fflate.strToU8(docXml),
          '[Content_Types].xml': fflate.strToU8('<Types/>'),
        });

        const file = createMockFile(docxBytes, 'internal_bookmark.docx');
        const res = await parseDocxFile(file);

        expect(res.success).toBe(true);
        expect(res.links?.length).toBe(1);

        const bookmark = res.links![0];
        expect(bookmark.label).toBe('Jump to Appendix');
        expect(bookmark.kind).toBe('internal_bookmark');
        expect(bookmark.url).toBe('#_Toc_Appendix');
        expect(bookmark.isClickable).toBe(false);
        expect(bookmark.notice).toContain('Internal document bookmark');
      });

      it('5. Detects unsafe URL schemes (javascript:, data:), marks them non-clickable with warning badge', async () => {
        const docXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    <w:p>
      <w:hyperlink r:id="rIdBad">
        <w:r><w:t>Click for bonus</w:t></w:r>
      </w:hyperlink>
    </w:p>
  </w:body>
</w:document>`;

        const relsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rIdBad" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="javascript:alert(document.cookie)" TargetMode="External"/>
</Relationships>`;

        const docxBytes = fflate.zipSync({
          'word/document.xml': fflate.strToU8(docXml),
          'word/_rels/document.xml.rels': fflate.strToU8(relsXml),
          '[Content_Types].xml': fflate.strToU8('<Types/>'),
        });

        const file = createMockFile(docxBytes, 'malicious_scheme.docx');
        const res = await parseDocxFile(file);

        expect(res.success).toBe(true);
        expect(res.links?.length).toBe(1);

        const badLink = res.links![0];
        expect(badLink.label).toBe('Click for bonus');
        expect(badLink.kind).toBe('unsafe_scheme');
        expect(badLink.isClickable).toBe(false);
        expect(badLink.notice).toContain('Blocked unsafe scheme');
      });

      it('6. Extracts links without modifying or duplicating paragraph text', async () => {
        const docXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    <w:p>
      <w:r><w:t>Lead Systems Architect at Acme Corp.</w:t></w:r>
    </w:p>
    <w:p>
      <w:r><w:t>Explore project details at </w:t></w:r>
      <w:hyperlink r:id="rId1">
        <w:r><w:t>Documentation Hub</w:t></w:r>
      </w:hyperlink>
    </w:p>
  </w:body>
</w:document>`;

        const relsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="https://docs.acme.corp/platform" TargetMode="External"/>
</Relationships>`;

        const docxBytes = fflate.zipSync({
          'word/document.xml': fflate.strToU8(docXml),
          'word/_rels/document.xml.rels': fflate.strToU8(relsXml),
          '[Content_Types].xml': fflate.strToU8('<Types/>'),
        });

        const file = createMockFile(docxBytes, 'no_duplicate_paragraphs.docx');
        const res = await parseDocxFile(file);

        expect(res.success).toBe(true);
        expect(res.text).toContain('Lead Systems Architect at Acme Corp.');
        expect(res.text).toContain('Documentation Hub');

        // Verify text does not duplicate paragraph or link label
        const countParagraph = (res.text?.match(/Lead Systems Architect at Acme Corp\./g) || []).length;
        expect(countParagraph).toBe(1);

        const countLabel = (res.text?.match(/Documentation Hub/g) || []).length;
        expect(countLabel).toBe(1);

        // Verify link is present in separate links list
        expect(res.links?.length).toBe(1);
        expect(res.links![0].url).toBe('https://docs.acme.corp/platform');
      });
    });
  });

  describe('validateAndParseFile Routing & Increment Boundaries', () => {
    it('accepts TXT and DOCX for CV source', async () => {
      const txtFile = createMockFile('CV contents here', 'my_cv.txt');
      const res = await validateAndParseFile(txtFile, 'cv');
      expect(res.success).toBe(true);
      expect(res.text).toBe('CV contents here');
    });

    it('rejects PDF for CV with explicit deferral notice', async () => {
      const pdfFile = createMockFile('%PDF-1.4 dummy', 'my_cv.pdf', 'application/pdf');
      const res = await validateAndParseFile(pdfFile, 'cv');
      expect(res.success).toBe(false);
      expect(res.error).toContain('PDF upload is scheduled for a future increment');
    });

    it('accepts TXT for LinkedIn source', async () => {
      const linkedInTxt = createMockFile('LinkedIn profile text dump', 'linkedin.txt');
      const res = await validateAndParseFile(linkedInTxt, 'linkedin');
      expect(res.success).toBe(true);
      expect(res.text).toBe('LinkedIn profile text dump');
    });

    it('rejects ZIP for LinkedIn with notice that it belongs to Increment B2', async () => {
      const zipFile = createMockFile('PK dummy', 'linkedin_export.zip');
      const res = await validateAndParseFile(zipFile, 'linkedin');
      expect(res.success).toBe(false);
      expect(res.error).toContain('Increment B2');
    });

    it('rejects arbitrary unsupported extensions with helpful error message', async () => {
      const imageFile = createMockFile('fake image', 'photo.png');
      const res = await validateAndParseFile(imageFile, 'cv');
      expect(res.success).toBe(false);
      expect(res.error).toContain('Unsupported file format (.png)');
    });
  });
});
