import { describe, it, expect } from 'vitest';
import * as fflate from 'fflate';
import {
  validateAndParseFile,
  type ParseResult,
  type ExtractedLink,
} from '../src/utils/documentParsers';
import {
  parseLinkedInFiles,
  type LinkedInImportNotice,
  type DuplicateFileConflict,
} from '../src/utils/linkedInArchiveParser';

// Helper to construct File objects for integration testing
function createMockFile(content: string | Uint8Array, name: string, type = 'text/plain'): File {
  const blobPart = typeof content === 'string' ? content : (content as Uint8Array<ArrayBuffer>);
  return new File([blobPart], name, { type });
}

function createValidDocx(paragraphs: string[]): File {
  const pTags = paragraphs.map(p => `<w:p><w:r><w:t>${p}</w:t></w:r></w:p>`).join('');
  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>${pTags}</w:body>
</w:document>`;

  const docxBytes = fflate.zipSync({
    'word/document.xml': fflate.strToU8(documentXml),
    '[Content_Types].xml': fflate.strToU8('<Types/>'),
  });

  return createMockFile(docxBytes, 'sample_resume.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
}

/**
 * Model the Step 1.2 Intake State Machine used by Stage1Flow.tsx
 * to verify actual input control interactions, method toggling,
 * source isolation, replace/remove, and reset behavior.
 */
class IntakeStateMachine {
  source: 'both' | 'cv' | 'linkedin' = 'both';

  // CV source state
  cvMethod: 'paste' | 'upload' = 'upload';
  cvPastedText = '';
  cvFileText = '';
  cvFileName = '';
  cvLinks: ExtractedLink[] = [];
  cvWarning: string | null = null;
  cvError: string | null = null;
  cvLoading = false;

  // LinkedIn source state (B1 + B2.1)
  linkedinMethod: 'paste' | 'upload' | 'folder' | 'multi_csv' | 'zip' = 'paste';
  linkedinPastedText = '';
  linkedinFileText = '';
  linkedinFileName = '';
  linkedinWarning: string | null = null;
  linkedinError: string | null = null;
  linkedinLoading = false;
  linkedinNotices: LinkedInImportNotice[] = [];
  linkedinConflicts: DuplicateFileConflict[] | null = null;
  linkedinLinks: ExtractedLink[] = [];
  txId = 0;

  // Active combined values for downstream preview
  getActiveCvText(): string {
    return this.cvMethod === 'upload' ? this.cvFileText : this.cvPastedText;
  }

  getActiveLinkedInText(): string {
    return this.linkedinMethod !== 'paste' ? this.linkedinFileText : this.linkedinPastedText;
  }

  getCombinedText(): string {
    const parts: string[] = [];
    const cv = this.getActiveCvText();
    const li = this.getActiveLinkedInText();

    if ((this.source === 'both' || this.source === 'cv') && cv) {
      parts.push(`=== CV / RESUME (${this.cvMethod.toUpperCase()}) ===\n${cv}`);
    }
    if ((this.source === 'both' || this.source === 'linkedin') && li) {
      parts.push(`=== LINKEDIN DATA (${this.linkedinMethod.toUpperCase()}) ===\n${li}`);
    }
    return parts.join('\n\n');
  }

  getAllCareerLinks(): ExtractedLink[] {
    return [...this.cvLinks, ...this.linkedinLinks];
  }

  async uploadCvFile(file: File) {
    this.cvLoading = true;
    const res: ParseResult = await validateAndParseFile(file, 'cv');
    this.cvLoading = false;
    if (res.success && res.text) {
      this.cvFileText = res.text;
      this.cvFileName = res.fileName || file.name;
      this.cvLinks = res.links || [];
      this.cvWarning = res.warning || null;
      this.cvError = null;
    } else {
      this.cvError = res.error || 'Failed to read file.';
      this.cvFileText = '';
      this.cvLinks = [];
      this.cvFileName = file.name;
    }
  }

  async uploadLinkedInFile(file: File) {
    this.linkedinLoading = true;
    const res: ParseResult = await validateAndParseFile(file, 'linkedin');
    this.linkedinLoading = false;
    if (res.success && res.text) {
      this.linkedinFileText = res.text;
      this.linkedinFileName = res.fileName || file.name;
      this.linkedinWarning = res.warning || null;
      this.linkedinError = null;
    } else {
      this.linkedinError = res.error || 'Failed to read file.';
      this.linkedinFileText = '';
      this.linkedinFileName = file.name;
    }
  }

  removeCvFile() {
    this.cvFileText = '';
    this.cvFileName = '';
    this.cvLinks = [];
    this.cvWarning = null;
    this.cvError = null;
  }

  removeLinkedInFile() {
    this.linkedinFileText = '';
    this.linkedinFileName = '';
    this.linkedinWarning = null;
    this.linkedinError = null;
    this.linkedinNotices = [];
    this.linkedinLinks = [];
    this.linkedinConflicts = null;
  }

  convertCvFileToPaste() {
    this.cvPastedText = this.cvFileText;
    this.cvLinks = [];
    this.cvMethod = 'paste';
  }

  convertLinkedInFileToPaste() {
    this.linkedinPastedText = this.linkedinFileText;
    this.linkedinMethod = 'paste';
  }

  switchCvMethod(target: 'paste' | 'upload') {
    if (this.cvMethod === 'upload' && target === 'paste' && this.cvFileText && !this.cvPastedText) {
      this.cvPastedText = this.cvFileText;
      this.cvLinks = [];
    }
    this.cvMethod = target;
  }

  switchLinkedInMethod(target: 'paste' | 'upload' | 'folder' | 'multi_csv' | 'zip') {
    if (this.linkedinMethod !== 'paste' && target === 'paste' && this.linkedinFileText && !this.linkedinPastedText) {
      this.linkedinPastedText = this.linkedinFileText;
    }
    this.linkedinMethod = target;
  }

  async uploadLinkedInArchive(
    files: File[],
    options?: { chosenFiles?: Record<string, string>; shouldCancelMidway?: boolean }
  ) {
    this.txId += 1;
    const currentTx = this.txId;
    this.linkedinLoading = true;
    this.linkedinError = null;

    let cancelled = false;
    const res = await parseLinkedInFiles(files, {
      chosenFiles: options?.chosenFiles,
      isCancelled: () => {
        if (options?.shouldCancelMidway || this.txId !== currentTx) {
          cancelled = true;
          return true;
        }
        return false;
      },
    });

    if (this.txId !== currentTx || cancelled) {
      this.linkedinLoading = false;
      return;
    }

    this.linkedinLoading = false;
    if (res.status === 'conflict_requires_choice' && res.conflicts) {
      this.linkedinConflicts = res.conflicts;
      return;
    }

    if (res.success && res.formattedText) {
      this.linkedinFileText = res.formattedText;
      this.linkedinFileName = res.sourceProvenance;
      this.linkedinNotices = res.notices;
      this.linkedinLinks = res.links || [];
      this.linkedinConflicts = null;
      if (res.status === 'imported_with_warnings') {
        const warnCount = res.notices.filter((n) => n.severity === 'warning').length;
        this.linkedinWarning = `Imported with ${warnCount} warning(s).`;
      } else {
        this.linkedinWarning = null;
      }
    } else {
      this.linkedinError = res.error || 'Failed to process LinkedIn export.';
    }
  }

  cancelLinkedInImport() {
    this.txId += 1;
    this.linkedinLoading = false;
    this.linkedinConflicts = null;
  }

  resetAll() {
    this.source = 'both';
    this.cvMethod = 'upload';
    this.cvPastedText = '';
    this.cvFileText = '';
    this.cvFileName = '';
    this.cvLinks = [];
    this.cvWarning = null;
    this.cvError = null;
    this.linkedinMethod = 'paste';
    this.linkedinPastedText = '';
    this.linkedinFileText = '';
    this.linkedinFileName = '';
    this.linkedinWarning = null;
    this.linkedinError = null;
    this.linkedinNotices = [];
    this.linkedinLinks = [];
    this.linkedinConflicts = null;
    this.txId += 1;
  }
}

describe('Intake Workflow & Control Integration (Increment B1)', () => {
  it('1. Both-source combination: CV (DOCX) + LinkedIn (pasted text) succeeds independently', async () => {
    const intake = new IntakeStateMachine();
    intake.source = 'both';
    intake.cvMethod = 'upload';
    intake.linkedinMethod = 'paste';

    // CV Uploads DOCX
    const docx = createValidDocx(['Product Manager with 7 years fintech experience.', 'Led payment platform team.']);
    await intake.uploadCvFile(docx);

    expect(intake.cvError).toBeNull();
    expect(intake.cvFileText).toContain('Product Manager with 7 years fintech experience.');
    expect(intake.cvWarning).toContain('DOCX formatting');

    // LinkedIn uses pasted text
    intake.linkedinPastedText = 'LinkedIn Summary: Passionate about zero-friction checkout UX.';

    const combined = intake.getCombinedText();
    expect(combined).toContain('=== CV / RESUME (UPLOAD) ===');
    expect(combined).toContain('Product Manager with 7 years fintech experience.');
    expect(combined).toContain('=== LINKEDIN DATA (PASTE) ===');
    expect(combined).toContain('LinkedIn Summary: Passionate about zero-friction checkout UX.');
  });

  it('2. Both-source combination: CV (pasted text) + LinkedIn (TXT file upload) succeeds independently', async () => {
    const intake = new IntakeStateMachine();
    intake.source = 'both';
    intake.cvMethod = 'paste';
    intake.linkedinMethod = 'upload';

    intake.cvPastedText = 'Pasted CV details: Senior Software Engineer.';
    const txtFile = createMockFile('Exported profile summary: Tech lead in distributed systems.', 'linkedin_bio.txt');
    await intake.uploadLinkedInFile(txtFile);

    expect(intake.linkedinError).toBeNull();
    expect(intake.linkedinFileText).toContain('Exported profile summary');

    const combined = intake.getCombinedText();
    expect(combined).toContain('=== CV / RESUME (PASTE) ===');
    expect(combined).toContain('Senior Software Engineer');
    expect(combined).toContain('=== LINKEDIN DATA (UPLOAD) ===');
    expect(combined).toContain('Exported profile summary');
  });

  it('3. Source failure isolation: when LinkedIn file fails, CV document remains intact', async () => {
    const intake = new IntakeStateMachine();
    intake.source = 'both';
    intake.cvMethod = 'upload';
    intake.linkedinMethod = 'upload';

    // Successfully upload CV DOCX
    const docx = createValidDocx(['Staff Data Scientist: machine learning workflows.']);
    await intake.uploadCvFile(docx);
    expect(intake.cvFileText).toContain('Staff Data Scientist');

    // Attempt invalid LinkedIn file (unsupported format or empty)
    const badLinkedIn = createMockFile('', 'empty_linkedin.txt');
    await intake.uploadLinkedInFile(badLinkedIn);

    // LinkedIn has error, but CV is strictly preserved
    expect(intake.linkedinError).toContain('empty');
    expect(intake.cvFileText).toContain('Staff Data Scientist');
    expect(intake.cvError).toBeNull();

    // LinkedIn failure recovery: user switches to paste or uploads valid text
    intake.switchLinkedInMethod('paste');
    intake.linkedinPastedText = 'Manual LinkedIn recovery notes';
    expect(intake.getActiveLinkedInText()).toBe('Manual LinkedIn recovery notes');
    expect(intake.getActiveCvText()).toContain('Staff Data Scientist');
  });

  it('4. Switching methods preserves input across paste and upload without silent loss', async () => {
    const intake = new IntakeStateMachine();

    // User uploads CV
    const docx = createValidDocx(['Principal Architect with AWS expertise.']);
    await intake.uploadCvFile(docx);

    // Click "Edit as pasted text"
    intake.convertCvFileToPaste();
    expect(intake.cvMethod).toBe('paste');
    expect(intake.cvPastedText).toContain('Principal Architect with AWS expertise.');

    // User edits pasted text
    intake.cvPastedText += ' Additional certification added.';

    // Switch back to upload mode: original uploaded file text is still stored
    intake.switchCvMethod('upload');
    expect(intake.cvFileText).toContain('Principal Architect with AWS expertise.');

    // Switch back to paste mode: edited text is preserved
    intake.switchCvMethod('paste');
    expect(intake.cvPastedText).toContain('Additional certification added.');
  });

  it('5. Replace and Remove controls update single source cleanly without affecting the other', async () => {
    const intake = new IntakeStateMachine();
    intake.cvMethod = 'upload';
    intake.linkedinMethod = 'upload';

    const cv1 = createValidDocx(['Initial CV content.']);
    const li1 = createMockFile('Initial LinkedIn content.', 'li.txt');

    await intake.uploadCvFile(cv1);
    await intake.uploadLinkedInFile(li1);

    expect(intake.cvFileText).toContain('Initial CV content');
    expect(intake.linkedinFileText).toContain('Initial LinkedIn content');

    // Replace CV with a new file
    const cv2 = createValidDocx(['Updated CV content v2.']);
    await intake.uploadCvFile(cv2);

    expect(intake.cvFileText).toContain('Updated CV content v2');
    expect(intake.linkedinFileText).toContain('Initial LinkedIn content'); // LinkedIn untouched

    // Remove LinkedIn file
    intake.removeLinkedInFile();
    expect(intake.linkedinFileText).toBe('');
    expect(intake.linkedinFileName).toBe('');
    expect(intake.cvFileText).toContain('Updated CV content v2'); // CV untouched
  });

  it('6. Unsupported formats & malformed files provide specific, cautious errors', async () => {
    const intake = new IntakeStateMachine();

    // PDF upload to CV
    const pdfFile = createMockFile('%PDF-1.4', 'cv.pdf', 'application/pdf');
    await intake.uploadCvFile(pdfFile);
    expect(intake.cvError).toContain('PDF upload is scheduled for a future increment');

    // ZIP upload to LinkedIn
    const zipFile = createMockFile('PK', 'profile.zip', 'application/zip');
    await intake.uploadLinkedInFile(zipFile);
    expect(intake.linkedinError).toContain('Increment B2');

    // Malformed DOCX (invalid zip bytes)
    const brokenDocx = createMockFile(new Uint8Array([1, 2, 3, 4]), 'broken.docx');
    await intake.uploadCvFile(brokenDocx);
    expect(intake.cvError).toContain('Unable to read DOCX archive');
  });

  it('7. Reset restores clean initial state across all sources and methods', async () => {
    const intake = new IntakeStateMachine();
    intake.source = 'both';
    intake.cvPastedText = 'Some CV';
    intake.cvFileText = 'Extracted CV';
    intake.cvFileName = 'cv.docx';
    intake.linkedinPastedText = 'Some LinkedIn';
    intake.linkedinFileText = 'Extracted LinkedIn';
    intake.resetAll();

    expect(intake.cvPastedText).toBe('');
    expect(intake.cvFileText).toBe('');
    expect(intake.cvFileName).toBe('');
    expect(intake.linkedinPastedText).toBe('');
    expect(intake.linkedinFileText).toBe('');
    expect(intake.linkedinFileName).toBe('');
    expect(intake.getCombinedText()).toBe('');
  });

  it('8. Representative complex DOCX upload-to-preview: extracts tables, content controls, and spacers with clean preview', async () => {
    const intake = new IntakeStateMachine();
    intake.source = 'both';
    intake.cvMethod = 'upload';
    intake.linkedinMethod = 'paste';

    // Complex de-identified DOCX structure (mimicking Microsoft Word / LibreOffice export)
    const complexXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:w14="http://schemas.microsoft.com/office/word/2010/wordml">
  <w:body>
    <w:p><w:r><w:t>Morgan Vance</w:t></w:r></w:p>
    <w:p><w:r><w:t>Senior Cloud &amp; Platform Engineer</w:t></w:r></w:p>
    <w:p w14:paraId="spacer1"/>
    <w:p><w:r><w:t>PROFESSIONAL SUMMARY</w:t></w:r></w:p>
    <w:p><w:r><w:t>Platform engineer with 8+ years experience architecting multi-region Kubernetes clusters.</w:t></w:r></w:p>
    <w:p w14:paraId="spacer2"/>
    <w:tbl>
      <w:tr>
        <w:tc><w:p><w:r><w:t>Apex Cloud Solutions</w:t></w:r></w:p></w:tc>
        <w:tc><w:p><w:r><w:t>Lead Infrastructure Architect</w:t></w:r></w:p></w:tc>
        <w:tc><w:p><w:r><w:t>2021 - Present</w:t></w:r></w:p></w:tc>
      </w:tr>
    </w:tbl>
    <w:sdt>
      <w:sdtContent>
        <w:p><w:r><w:t>- Migrated 60+ legacy services to Amazon EKS with 99.99% uptime.</w:t></w:r></w:p>
      </w:sdtContent>
    </w:sdt>
    <w:p w14:paraId="spacer3"/>
    <w:p><w:r><w:t>CORE TECHNICAL SKILLS</w:t></w:r></w:p>
    <w:p><w:r><w:t>Kubernetes, Terraform, AWS, Docker, Go, Python</w:t></w:r></w:p>
  </w:body>
</w:document>`;

    const docxZip = fflate.zipSync({
      'word/document.xml': fflate.strToU8(complexXml),
      '[Content_Types].xml': fflate.strToU8('<Types/>'),
    });

    const file = createMockFile(docxZip, 'morgan_vance_resume.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    await intake.uploadCvFile(file);

    expect(intake.cvError).toBeNull();
    expect(intake.cvFileName).toBe('morgan_vance_resume.docx');
    expect(intake.cvFileText).toContain('Morgan Vance');
    expect(intake.cvFileText).toContain('Senior Cloud & Platform Engineer');
    expect(intake.cvFileText).toContain('Apex Cloud Solutions');
    expect(intake.cvFileText).toContain('Lead Infrastructure Architect');
    expect(intake.cvFileText).toContain('Migrated 60+ legacy services to Amazon EKS');
    expect(intake.cvFileText).toContain('Kubernetes, Terraform, AWS');
    expect(intake.cvWarning).toContain('Plain text extracted');

    // Verify preview combination safely renders extracted content
    intake.linkedinPastedText = 'LinkedIn Profile: https://linkedin.com/in/morgan-vance';
    const combined = intake.getCombinedText();
    expect(combined).toContain('=== CV / RESUME (UPLOAD) ===');
    expect(combined).toContain('Morgan Vance');
    expect(combined).toContain('=== LINKEDIN DATA (PASTE) ===');
  });

  it('9. Stale links isolation: file replacement, removal, method switching, and reset cleanly clear and refresh link inventory', async () => {
    const intake = new IntakeStateMachine();

    // 1. Upload DOCX with links
    const docWithLinksXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    <w:p>
      <w:hyperlink r:id="rId1"><w:r><w:t>GitHub Repo</w:t></w:r></w:hyperlink>
    </w:p>
  </w:body>
</w:document>`;
    const relsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="https://github.com/my-repo" TargetMode="External"/>
</Relationships>`;

    const docxZip1 = fflate.zipSync({
      'word/document.xml': fflate.strToU8(docWithLinksXml),
      'word/_rels/document.xml.rels': fflate.strToU8(relsXml),
      '[Content_Types].xml': fflate.strToU8('<Types/>'),
    });

    const file1 = createMockFile(docxZip1, 'doc_with_links.docx');
    await intake.uploadCvFile(file1);

    expect(intake.cvLinks.length).toBe(1);
    expect(intake.cvLinks[0].url).toBe('https://github.com/my-repo');

    // 2. Replace with plain text file (no embedded relationships)
    const txtFile = createMockFile('Plain text resume without links', 'resume.txt');
    await intake.uploadCvFile(txtFile);

    // Verify stale links from file 1 are purged
    expect(intake.cvLinks.length).toBe(0);

    // 3. Re-upload doc with links
    await intake.uploadCvFile(file1);
    expect(intake.cvLinks.length).toBe(1);

    // 4. Switch to paste mode
    intake.convertCvFileToPaste();
    expect(intake.cvLinks.length).toBe(0);

    // 5. Re-upload doc with links and remove
    await intake.uploadCvFile(file1);
    expect(intake.cvLinks.length).toBe(1);
    intake.removeCvFile();
    expect(intake.cvLinks.length).toBe(0);

    // 6. Reset all
    await intake.uploadCvFile(file1);
    expect(intake.cvLinks.length).toBe(1);
    intake.resetAll();
    expect(intake.cvLinks.length).toBe(0);
  });

  describe('Increment B2.1: Folder & Multiple-CSV Integration', () => {
    it('10. Folder intake parses Positions, Skills, Profile, Education while ignoring non-career files', async () => {
      const intake = new IntakeStateMachine();
      intake.switchLinkedInMethod('folder');

      const folderFiles = [
        createMockFile('Company Name,Title\nAcme Corp,Staff Engineer\n', 'Positions.csv'),
        createMockFile('Name\nTypeScript\nRust\n', 'Skills.csv'),
        createMockFile('Headline,Summary\nLead Dev,Building systems\n', 'Profile.csv'),
        createMockFile('School Name,Degree Name\nMIT,B.S. CS\n', 'Education.csv'),
        createMockFile('Conversation ID,Sender\n101,John\n', 'Messages.csv'),
        createMockFile('First Name,Last Name\nAlice,Smith\n', 'Connections.csv'),
      ];

      await intake.uploadLinkedInArchive(folderFiles);

      expect(intake.linkedinError).toBeNull();
      expect(intake.linkedinFileText).toContain('Staff Engineer');
      expect(intake.linkedinFileText).toContain('Acme Corp');
      expect(intake.linkedinFileText).toContain('TypeScript');
      expect(intake.linkedinFileText).toContain('MIT');
      expect(intake.linkedinFileText).not.toContain('Conversation ID');
      expect(intake.linkedinFileText).not.toContain('Alice');
      expect(intake.linkedinNotices.some((n) => n.message.includes('non-career files ignored'))).toBe(true);
      expect(intake.getActiveLinkedInText()).toBe(intake.linkedinFileText);
    });

    it('11. Multiple CSV intake parses correctly and merges with CV (DOCX) text and hyperlinks', async () => {
      const intake = new IntakeStateMachine();

      // Upload CV DOCX with a portfolio link
      const docx = createValidDocx(['Jane Doe - Software Architect', 'Built scalable cloud platforms.']);
      await intake.uploadCvFile(docx);
      expect(intake.cvFileText).toContain('Jane Doe');

      // Select multiple CSVs for LinkedIn
      intake.switchLinkedInMethod('multi_csv');
      const csvs = [
        createMockFile('Company Name,Title,Started On\nStripe,Senior Infrastructure Engineer,2021\n', 'Positions.csv'),
        createMockFile('Name\nGo\nKubernetes\nDistributed Systems\n', 'Skills.csv'),
      ];

      await intake.uploadLinkedInArchive(csvs);

      expect(intake.linkedinError).toBeNull();
      expect(intake.linkedinFileText).toContain('Stripe');
      expect(intake.linkedinFileText).toContain('Senior Infrastructure Engineer');

      // Check merged preview
      const combined = intake.getCombinedText();
      expect(combined).toContain('=== CV / RESUME (UPLOAD) ===');
      expect(combined).toContain('Jane Doe - Software Architect');
      expect(combined).toContain('=== LINKEDIN DATA (MULTI_CSV) ===');
      expect(combined).toContain('Stripe');
    });

    it('12. Cancellation during LinkedIn import aborts processing and leaves previous LinkedIn text and CV intact', async () => {
      const intake = new IntakeStateMachine();

      // Established successful state
      intake.linkedinPastedText = 'Initial LinkedIn pasted profile';
      intake.linkedinMethod = 'paste';
      const docx = createValidDocx(['Initial CV content']);
      await intake.uploadCvFile(docx);

      // Trigger folder import with cancel midway
      intake.switchLinkedInMethod('folder');
      const folderFiles = [
        createMockFile('Company Name,Title\nNew Corp,Principal Engineer\n', 'Positions.csv'),
      ];

      await intake.uploadLinkedInArchive(folderFiles, { shouldCancelMidway: true });

      // In-flight cancellation leaves existing state completely untouched!
      expect(intake.linkedinLoading).toBe(false);
      expect(intake.linkedinFileText).toBe(''); // wasn't committed
      expect(intake.cvFileText).toContain('Initial CV content'); // CV unaffected
    });

    it('13. Differing duplicate files prompt for selection and resolve accurately without silent overwriting', async () => {
      const intake = new IntakeStateMachine();
      intake.switchLinkedInMethod('folder');

      const dupFiles = [
        createMockFile('Company Name,Title\nAlpha Inc,Frontend Lead\n', 'folder1/Positions.csv'),
        createMockFile('Company Name,Title\nBeta LLC,Backend Lead\n', 'folder2/Positions.csv'),
        createMockFile('Name\nReact\n', 'Skills.csv'),
      ];

      // Initial pass detects conflict and halts without silent pick
      await intake.uploadLinkedInArchive(dupFiles);
      expect(intake.linkedinConflicts).not.toBeNull();
      expect(intake.linkedinConflicts!.length).toBe(1);
      expect(intake.linkedinConflicts![0].canonicalTarget).toBe('positions');
      expect(intake.linkedinFileText).toBe(''); // not imported yet

      // User selects folder2/Positions.csv
      await intake.uploadLinkedInArchive(dupFiles, {
        chosenFiles: { positions: 'folder2/Positions.csv' },
      });

      expect(intake.linkedinConflicts).toBeNull();
      expect(intake.linkedinFileText).toContain('Beta LLC');
      expect(intake.linkedinFileText).not.toContain('Alpha Inc');
    });

    it('14. Missing optional sections (e.g. no Education.csv) still produce a valid import without failing', async () => {
      const intake = new IntakeStateMachine();
      intake.switchLinkedInMethod('folder');

      // Only Positions.csv and Skills.csv provided
      const partialFiles = [
        createMockFile('Company Name,Title\nTechCorp,Engineer\n', 'Positions.csv'),
        createMockFile('Name\nPython\nSQL\n', 'Skills.csv'),
      ];

      await intake.uploadLinkedInArchive(partialFiles);

      expect(intake.linkedinError).toBeNull();
      expect(intake.linkedinFileText).toContain('TechCorp');
      expect(intake.linkedinFileText).toContain('Python');
      expect(intake.linkedinWarning).toBeNull(); // Clean complete import!
    });

    it('15. Skipped malformed rows label the result as imported_with_warnings and record notices', async () => {
      const intake = new IntakeStateMachine();
      intake.switchLinkedInMethod('folder');

      // Row 2 is missing company name (warning), Row 3 is missing both (skipped)
      const malformedFiles = [
        createMockFile('Company Name,Title\nValid Corp,Valid Title\n,Only Title\n,\n', 'Positions.csv'),
      ];

      await intake.uploadLinkedInArchive(malformedFiles);

      expect(intake.linkedinError).toBeNull();
      expect(intake.linkedinWarning).toContain('Imported with');
      expect(intake.linkedinNotices.some((n) => n.severity === 'warning')).toBe(true);
      expect(intake.linkedinFileText).toContain('Valid Corp');
    });

    it('16. Resource limit exceeded (>10MB allowlist) reports limit error and preserves existing CV and LinkedIn state', async () => {
      const intake = new IntakeStateMachine();

      // Establish existing working state
      intake.linkedinFileText = 'Preserved prior LinkedIn data';
      intake.linkedinFileName = 'PriorPositions.csv';
      intake.cvFileText = 'Preserved CV data';
      intake.cvFileName = 'resume.docx';

      // Create synthetic oversized file (>10MB single role description)
      const oversizedText = 'Company Name,Title,Description\nBigCorp,Engineer,' + 'x'.repeat(11 * 1024 * 1024) + '\n';
      const hugeFile = createMockFile(oversizedText, 'Positions.csv');

      await intake.uploadLinkedInArchive([hugeFile]);

      // Error reported explicitly with limit description
      expect(intake.linkedinError).toContain('safeguard limit');
      // Previous state remains intact!
      expect(intake.linkedinFileText).toBe('Preserved prior LinkedIn data');
      expect(intake.cvFileText).toBe('Preserved CV data');
    });

    it('17. Switching methods between folder, CSV, upload, and paste preserves extracted text and controls without data loss', async () => {
      const intake = new IntakeStateMachine();

      // Import via folder
      intake.switchLinkedInMethod('folder');
      const files = [
        createMockFile('Company Name,Title\nStartup Inc,CTO\n', 'Positions.csv'),
      ];
      await intake.uploadLinkedInArchive(files);
      expect(intake.linkedinFileText).toContain('Startup Inc');

      // Switch to paste mode
      intake.switchLinkedInMethod('paste');
      expect(intake.linkedinPastedText).toContain('Startup Inc');

      // Modify pasted text
      intake.linkedinPastedText += '\nAdditional pasted note';
      expect(intake.getActiveLinkedInText()).toContain('Additional pasted note');

      // Switch to multi_csv mode: file text remains available
      intake.switchLinkedInMethod('multi_csv');
      expect(intake.linkedinFileText).toContain('Startup Inc');

      // Reset restores clean initial state across all controls
      intake.resetAll();
      expect(intake.linkedinFileText).toBe('');
      expect(intake.linkedinPastedText).toBe('');
      expect(intake.linkedinNotices.length).toBe(0);
      expect(intake.linkedinConflicts).toBeNull();
      expect(intake.linkedinLinks.length).toBe(0);
    });

    it('18. Merges CV document links and LinkedIn Profile.csv Websites into separate career links inventory, preserving provenance and clickability', async () => {
      const intake = new IntakeStateMachine();
      intake.source = 'both';
      intake.cvMethod = 'upload';
      intake.linkedinMethod = 'folder';

      // 1. Upload CV DOCX containing link
      const cvDocx = createValidDocx(['Senior Engineer Portfolio link: https://cv-portfolio.dev']);
      await intake.uploadCvFile(cvDocx);
      expect(intake.cvLinks.length).toBe(1);
      expect(intake.cvLinks[0].url).toBe('https://cv-portfolio.dev/');

      // 2. Upload LinkedIn archive with Profile.csv Websites
      const profHeaders = 'First Name,Last Name,Maiden Name,Address,Birth Date,Headline,Summary,Industry,Zip Code,Geo Location,Twitter Handles,Websites,Instant Messengers';
      const profRow = `"Sam","Taylor","","","","Principal Architect","Summary text","Tech","","London","","[PORTFOLIO:https://sam-architect.dev,BLOG:https://samblog.io]",""`;
      const profCsv = `${profHeaders}\n${profRow}`;
      const archiveFiles = [createMockFile(profCsv, 'Profile.csv', 'Archive/Profile.csv')];
      await intake.uploadLinkedInArchive(archiveFiles);

      expect(intake.linkedinLinks.length).toBe(2);

      // 3. Verify unified career links inventory
      const careerLinks = intake.getAllCareerLinks();
      expect(careerLinks.length).toBe(3);

      const cvLink = careerLinks.find((l) => l.url === 'https://cv-portfolio.dev/');
      expect(cvLink).toBeDefined();
      expect(cvLink?.isClickable).toBe(true);

      const liPortfolio = careerLinks.find((l) => l.url === 'https://sam-architect.dev/');
      expect(liPortfolio).toBeDefined();
      expect(liPortfolio?.label).toBe('Portfolio');
      expect(liPortfolio?.isClickable).toBe(true);
      expect(liPortfolio?.provenance).toBe('From Profile.csv (Websites)');

      const liBlog = careerLinks.find((l) => l.url === 'https://samblog.io/');
      expect(liBlog).toBeDefined();
      expect(liBlog?.label).toBe('Blog');
      expect(liBlog?.isClickable).toBe(true);

      // 4. Source isolation: removing LinkedIn does not affect CV links
      intake.removeLinkedInFile();
      expect(intake.linkedinLinks.length).toBe(0);
      expect(intake.cvLinks.length).toBe(1);
      expect(intake.getAllCareerLinks().length).toBe(1);
    });

    it('19. Career-section coverage extension: Folder containing Projects, Volunteering, Certifications alongside Positions and Profile ingests seamlessly while isolating CV text/links and retaining previous import on failure', async () => {
      const intake = new IntakeStateMachine();
      intake.source = 'both';
      intake.cvMethod = 'upload';
      intake.linkedinMethod = 'folder';

      // 1. Setup valid CV
      const cvDocx = createValidDocx(['Staff Engineer Portfolio: https://staff-eng.io']);
      await intake.uploadCvFile(cvDocx);

      // 2. Setup LinkedIn folder with 5 supported CSVs
      const profCsv =
        'First Name,Last Name,Maiden Name,Address,Birth Date,Headline,Summary,Industry,Zip Code,Geo Location,Twitter Handles,Websites,Instant Messengers\n' +
        '"Robin","Lee","","","","Principal Distributed Systems Architect","Expert in Raft and Paxos consensus engines.","Software","","Dublin","","[GITHUB:https://github.com/robinlee]",""';
      const posCsv =
        'Company Name,Title,Description,Location,Started On,Finished On\n' +
        '"CloudScale","Staff Architect","Led distributed database team","Dublin","Jan 2021","Present"';
      const projCsv =
        'Title,Description,Url,Started On,Finished On\n' +
        '"Consensus Engine","High-throughput Raft engine","https://github.com/robinlee/consensus","Mar 2022","Dec 2022"';
      const volCsv =
        'Organization,Role,Cause,Started On,Finished On,Description\n' +
        '"Open Mentorship","Tech Lead","Science and Technology","Jan 2020","Present","Mentoring career switchers"';
      const certCsv =
        'Name,Authority,Started On,Finished On,License Number,Url\n' +
        '"Kubernetes Certified Architect","CNCF","2022","2025","KCA-9988","https://cncf.io/verify/9988"';

      const folderFiles = [
        createMockFile(profCsv, 'Profile.csv', 'LinkedInExport/Profile.csv'),
        createMockFile(posCsv, 'Positions.csv', 'LinkedInExport/Positions.csv'),
        createMockFile(projCsv, 'Projects.csv', 'LinkedInExport/Projects.csv'),
        createMockFile(volCsv, 'Volunteering.csv', 'LinkedInExport/Volunteering.csv'),
        createMockFile(certCsv, 'Certifications.csv', 'LinkedInExport/Certifications.csv'),
      ];

      await intake.uploadLinkedInArchive(folderFiles);

      // Verify complete career coverage in formatted preview
      expect(intake.linkedinFileText).toContain('=== LINKEDIN PROFILE OVERVIEW ===');
      expect(intake.linkedinFileText).toContain('Expert in Raft and Paxos consensus engines.');
      expect(intake.linkedinFileText).toContain('=== WORK EXPERIENCE (1 roles) ===');
      expect(intake.linkedinFileText).toContain('=== PROJECTS (1 entries) ===');
      expect(intake.linkedinFileText).toContain('Consensus Engine');
      expect(intake.linkedinFileText).toContain('=== VOLUNTEER EXPERIENCE (1 roles) ===');
      expect(intake.linkedinFileText).toContain('Tech Lead at Open Mentorship (Cause: Science and Technology)');
      expect(intake.linkedinFileText).toContain('=== LICENSES & CERTIFICATIONS (1 credentials) ===');
      expect(intake.linkedinFileText).toContain('Kubernetes Certified Architect');

      // Invariant: License number withheld from preview text
      expect(intake.linkedinFileText).not.toContain('KCA-9988');

      // Verify link inventory collects URLs from Websites, Projects, and Certifications
      expect(intake.linkedinLinks.length).toBe(3);
      const allLinks = intake.getAllCareerLinks();
      expect(allLinks.length).toBe(4); // 1 CV link + 3 LinkedIn links

      // Save successful state for failed replacement test
      const previousSuccessfulText = intake.linkedinFileText;
      const previousSuccessfulLinks = [...intake.linkedinLinks];

      // 3. Failed replacement test (e.g. invalid archive without supported profile files)
      const invalidFiles = [createMockFile('junk data', 'Connections.csv', 'LinkedInExport/Connections.csv')];
      await intake.uploadLinkedInArchive(invalidFiles);

      // Invariant: Failed replacement retains previous successful import and links intact
      expect(intake.linkedinError).toContain('No supported LinkedIn profile files detected');
      expect(intake.linkedinFileText).toBe(previousSuccessfulText);
      expect(intake.linkedinLinks).toEqual(previousSuccessfulLinks);
      expect(intake.cvFileText).toContain('Staff Engineer Portfolio');
      expect(intake.cvLinks.length).toBe(1);
    });
  });
});
