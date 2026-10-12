import { describe, it, expect } from 'vitest';
import { parseLinkedInFiles } from '../src/utils/linkedInArchiveParser';

function createMockFile(content: string, name: string, path?: string): File {
  const file = new File([content], name, { type: 'text/csv' });
  if (path) {
    Object.defineProperty(file, 'webkitRelativePath', {
      value: path,
      writable: false,
    });
  }
  return file;
}

describe('LinkedIn Archive Parser (Increment B2.1: Folder & Multi-CSV)', () => {
  it('successfully parses representative folder export containing all 4 supported sections', async () => {
    const posCsv = `Company Name,Title,Started On,Finished On,Location,Description\nNorthline Systems,Lead Architect,Jan 2021,Present,"London, UK","Led 14 engineers in AWS migration."\nAcme Cloud,Senior DevOps,2018,2020,"Remote","Automated CI/CD."`;
    const skillsCsv = `Name\nKubernetes\nTerraform\nGo\nAWS\nPython`;
    const profCsv = `Headline,Summary,Industry,Geo Location\nStaff Platform Engineer,10 years cloud infra experience,Software,United Kingdom`;
    const eduCsv = `School Name,Degree Name,Field of Study,Start Date,End Date\nImperial College,B.Eng,Computer Science,2014,2018`;

    // Also include a sensitive non-career file that MUST be ignored
    const messagesCsv = `Conversation ID,From,Content\n1001,Recruiter,"Hey let's talk about role"`;

    const files = [
      createMockFile(posCsv, 'Positions.csv', 'LinkedInDataExport_2026/Positions.csv'),
      createMockFile(skillsCsv, 'Skills.csv', 'LinkedInDataExport_2026/Skills.csv'),
      createMockFile(profCsv, 'Profile.csv', 'LinkedInDataExport_2026/Profile.csv'),
      createMockFile(eduCsv, 'Education.csv', 'LinkedInDataExport_2026/Education.csv'),
      createMockFile(messagesCsv, 'Messages.csv', 'LinkedInDataExport_2026/Messages.csv'),
    ];

    const res = await parseLinkedInFiles(files);

    expect(res.success).toBe(true);
    expect(res.status).toBe('complete');
    expect(res.positions.length).toBe(2);
    expect(res.positions[0].company).toBe('Northline Systems');
    expect(res.positions[0].startDate).toBe('Jan 2021'); // Date precision preserved
    expect(res.positions[0].endDate).toBe('Present');

    expect(res.skills.length).toBe(5);
    expect(res.skills.map((s) => s.name)).toEqual(['Kubernetes', 'Terraform', 'Go', 'AWS', 'Python']);

    expect(res.profile?.headline).toBe('Staff Platform Engineer');
    expect(res.education.length).toBe(1);
    expect(res.education[0].school).toBe('Imperial College');

    // Messages.csv was ignored and discarded
    expect(res.ignoredFilesCount).toBe(1);
    expect(res.formattedText).not.toContain('Recruiter');
    expect(res.formattedText).toContain('=== WORK EXPERIENCE (2 roles) ===');
    expect(res.formattedText).toContain('=== SKILLS INVENTORY (5 skills imported) ===');
  });

  it('successfully parses multiple-CSV selection with partial sections (Positions + Skills only)', async () => {
    const posCsv = `Company Name,Title,Started On,Finished On\nDatabricks,Solutions Architect,2022,Present`;
    const skillsCsv = `Name\nApache Spark\nPython\nDelta Lake`;

    const files = [
      createMockFile(posCsv, 'Positions.csv'),
      createMockFile(skillsCsv, 'Skills.csv'),
    ];

    const res = await parseLinkedInFiles(files);

    expect(res.success).toBe(true);
    expect(res.positions.length).toBe(1);
    expect(res.skills.length).toBe(3);
    expect(res.profile).toBeNull();
    expect(res.education.length).toBe(0);
    expect(res.supportedFilesFound).toEqual(['positions.csv', 'skills.csv']);
    expect(res.formattedText).toContain('Databricks');
  });

  it('fails with clear error if no supported profile file is found in selection', async () => {
    const connectionsCsv = `First Name,Last Name,URL\nJohn,Doe,https://linkedin.com/in/johndoe`;
    const files = [createMockFile(connectionsCsv, 'Connections.csv')];

    const res = await parseLinkedInFiles(files);

    expect(res.success).toBe(false);
    expect(res.status).toBe('failed');
    expect(res.error).toContain('No supported LinkedIn profile files detected');
    expect(res.ignoredFilesCount).toBe(1);
  });

  it('collapses identical duplicate files automatically with an info notice', async () => {
    const posCsv = `Company Name,Title\nAcme,Developer`;
    const files = [
      createMockFile(posCsv, 'Positions.csv', 'root/Positions.csv'),
      createMockFile(posCsv, 'Positions.csv', 'root/backup/Positions.csv'), // exact same content
    ];

    const res = await parseLinkedInFiles(files);

    expect(res.success).toBe(true);
    expect(res.positions.length).toBe(1);
    const dupNotice = res.notices.find((n) => n.message.includes('Identical duplicate detected'));
    expect(dupNotice).toBeDefined();
    expect(dupNotice?.severity).toBe('info');
  });

  it('halts and requests user choice when differing duplicate files are found', async () => {
    const posCsv1 = `Company Name,Title\nAcme,Developer`;
    const posCsv2 = `Company Name,Title\nGlobex,Senior Lead Engineer\nInitech,Junior Dev`; // differing content!

    const files = [
      createMockFile(posCsv1, 'Positions.csv', 'root/Positions.csv'),
      createMockFile(posCsv2, 'Positions.csv', 'root/archive/Positions.csv'),
    ];

    const res = await parseLinkedInFiles(files);

    expect(res.success).toBe(false);
    expect(res.status).toBe('conflict_requires_choice');
    expect(res.conflicts?.length).toBe(1);
    expect(res.conflicts![0].canonicalTarget).toBe('positions');
    expect(res.conflicts![0].options.length).toBe(2);

    // Now re-run with user's choice passed via options
    const resolvedRes = await parseLinkedInFiles(files, {
      chosenFiles: { positions: 'root/archive/Positions.csv' },
    });

    expect(resolvedRes.success).toBe(true);
    expect(resolvedRes.positions.length).toBe(2);
    expect(resolvedRes.positions[0].company).toBe('Globex');
  });

  it('ingests >100 skills without silent truncation, keeping platform 100-limit separate', async () => {
    // Generate 120 skills
    const skillNames = Array.from({ length: 120 }, (_, i) => `Skill_${i + 1}`);
    const skillsCsv = `Name\n${skillNames.join('\n')}`;

    const files = [createMockFile(skillsCsv, 'Skills.csv')];
    const res = await parseLinkedInFiles(files);

    expect(res.success).toBe(true);
    expect(res.skills.length).toBe(120); // No silent 100 truncation!
    expect(res.formattedText).toContain('120 skills imported');
  });

  it('enforces configured safeguard limit when positions exceed threshold', async () => {
    // Generate 60 positions (safeguard is 50)
    const posRows = Array.from({ length: 60 }, (_, i) => `Company_${i},Role_${i}`);
    const posCsv = `Company Name,Title\n${posRows.join('\n')}`;

    const files = [createMockFile(posCsv, 'Positions.csv')];
    const res = await parseLinkedInFiles(files, { safeguards: { maxPositions: 50 } });

    expect(res.success).toBe(false);
    expect(res.status).toBe('failed');
    expect(res.error).toContain('exceeding safety ceiling');
  });

  it('reports imported_with_warnings when individual rows are skipped due to column mismatch', async () => {
    const posCsv = `Company Name,Title,Started On\nValid Co,Engineer,2020\nMalformedRowWithOnlyOneColumn\nSecond Co,Architect,2022`;
    const files = [createMockFile(posCsv, 'Positions.csv')];

    const res = await parseLinkedInFiles(files);

    expect(res.success).toBe(true);
    expect(res.status).toBe('imported_with_warnings');
    expect(res.positions.length).toBe(2); // Valid rows preserved
    expect(res.positions[0].company).toBe('Valid Co');
    expect(res.positions[1].company).toBe('Second Co');
    expect(res.notices.some((n) => n.severity === 'warning')).toBe(true);
  });

  it('aborts cleanly when cancellation is requested', async () => {
    const posCsv = `Company Name,Title\nAcme,Developer`;
    const files = [createMockFile(posCsv, 'Positions.csv')];

    const res = await parseLinkedInFiles(files, { isCancelled: () => true });

    expect(res.success).toBe(false);
    expect(res.status).toBe('cancelled');
    expect(res.positions.length).toBe(0);
  });

  it('parses representative synthetic de-identified 13-column Profile.csv fixture preserving full multiline Summary and mojibake without auto-rewriting', async () => {
    // Representative synthetic de-identified fixture matching exact 13 headers
    const profHeaders = 'First Name,Last Name,Maiden Name,Address,Birth Date,Headline,Summary,Industry,Zip Code,Geo Location,Twitter Handles,Websites,Instant Messengers';
    const summaryText = `Staff Systems Engineer with 12+ years experience across distributed systems.\n\nIreland‚Äôs cloud landscape leader.\nSpecialties: high-throughput pipelines ‚Ä¢ multi-region resilience.`;
    const profRow = `"Jane","Doe","","","","Principal Platform Architect","${summaryText}","Technology","","Dublin, Ireland","","[PORTFOLIO:https://janedoe.dev,BLOG:https://techblog.example.com,AMBIGUOUS:myportfolio.net]",""`;
    const profCsv = `${profHeaders}\n${profRow}`;

    const files = [createMockFile(profCsv, 'Profile.csv')];
    const res = await parseLinkedInFiles(files);

    expect(res.success).toBe(true);
    expect(res.profile).not.toBeNull();
    expect(res.profile?.headline).toBe('Principal Platform Architect');
    expect(res.profile?.geoLocation).toBe('Dublin, Ireland');
    // Full Summary preserved 100% without narrative rewrite
    expect(res.profile?.summary).toBe(summaryText);
    expect(res.profile?.summary).toContain('Ireland‚Äôs');
    expect(res.profile?.summary).toContain('‚Ä¢');

    // Content-free diagnostics captured
    const diagNotice = res.notices.find((n) => n.message.includes('Profile.csv diagnostics'));
    expect(diagNotice).toBeDefined();
    expect(diagNotice?.message).toContain("Delimiter=','");
    expect(diagNotice?.message).toContain('Headers=13');
    expect(diagNotice?.message).toContain('Parsed Records=1');
    // Ensure no personal data in diagnostic message
    expect(diagNotice?.message).not.toContain('Jane');
    expect(diagNotice?.message).not.toContain('Doe');

    // Field mapping diagnostics
    const mappingNotice = res.notices.find((n) => n.message.includes('Profile.csv field mapping'));
    expect(mappingNotice).toBeDefined();
    expect(mappingNotice?.message).toContain('Summary mapped=true');
    expect(mappingNotice?.message).toContain(`${summaryText.length} chars`);
    expect(mappingNotice?.message).not.toContain(summaryText);

    // Encoding advisory notice emitted
    const encNotice = res.notices.find((n) => n.message.includes('Multi-byte / legacy encoding sequences detected'));
    expect(encNotice).toBeDefined();

    // Websites extracted into links inventory
    expect(res.links.length).toBe(3);
    const portfolioLink = res.links.find((l) => l.url === 'https://janedoe.dev/');
    expect(portfolioLink).toBeDefined();
    expect(portfolioLink?.label).toBe('Portfolio');
    expect(portfolioLink?.isClickable).toBe(true);
    expect(portfolioLink?.provenance).toBe('From Profile.csv (Websites)');

    const blogLink = res.links.find((l) => l.url === 'https://techblog.example.com/');
    expect(blogLink).toBeDefined();
    expect(blogLink?.label).toBe('Blog');
    expect(blogLink?.isClickable).toBe(true);

    const ambiguousLink = res.links.find((l) => l.url === 'myportfolio.net');
    expect(ambiguousLink).toBeDefined();
    expect(ambiguousLink?.isClickable).toBe(false); // Non-http marked non-clickable without guessing

    // Preview formatted text contains full summary
    expect(res.formattedText).toContain('Summary:\n' + summaryText);
  });

  it('normalizes missing trailing empty fields in 13-column Profile.csv where justified', async () => {
    const profHeaders = 'First Name,Last Name,Maiden Name,Address,Birth Date,Headline,Summary,Industry,Zip Code,Geo Location,Twitter Handles,Websites,Instant Messengers';
    // Row truncated at Geo Location (10 fields instead of 13)
    const profRow = `"Alex","Smith","","","","Engineering Manager","Managed 25 engineers across 3 squads.","Software","","Berlin"`;
    const profCsv = `${profHeaders}\n${profRow}`;

    const files = [createMockFile(profCsv, 'Profile.csv')];
    const res = await parseLinkedInFiles(files);

    expect(res.success).toBe(true);
    expect(res.profile?.headline).toBe('Engineering Manager');
    expect(res.profile?.summary).toBe('Managed 25 engineers across 3 squads.');
    expect(res.profile?.geoLocation).toBe('Berlin');
    expect(res.notices.some((n) => n.message.includes('Normalized 3 missing trailing empty field'))).toBe(true);
  });

  it('explicitly reports warning and placeholder when Profile.csv Summary is empty', async () => {
    const profHeaders = 'First Name,Last Name,Maiden Name,Address,Birth Date,Headline,Summary,Industry,Zip Code,Geo Location,Twitter Handles,Websites,Instant Messengers';
    const profRow = `"Alex","Smith","","","","Engineering Lead","","Software","","London","","",""`;
    const profCsv = `${profHeaders}\n${profRow}`;

    const files = [createMockFile(profCsv, 'Profile.csv')];
    const res = await parseLinkedInFiles(files);

    expect(res.success).toBe(true);
    expect(res.profile?.headline).toBe('Engineering Lead');
    expect(res.notices.some((n) => n.message.includes('Summary/About field is empty or could not be mapped'))).toBe(true);
    expect(res.formattedText).toContain('Summary: [Empty or not provided in Profile.csv]');
  });

  describe('Career-section coverage extension (Projects, Volunteering, Certifications)', () => {
    it('parses Projects.csv preserving titles, descriptions, raw dates, and validates project URLs', async () => {
      const projCsv =
        'Title,Description,Url,Started On,Finished On\n' +
        '"Distributed Consensus Engine","Built Raft-based replicated state machine in Go.","https://github.com/example/raft-engine","Jan 2023","Nov 2023"\n' +
        '"Autonomous Drone Guidance","Computer vision navigation system.","","Mar 2022",""';

      const files = [createMockFile(projCsv, 'Projects.csv')];
      const res = await parseLinkedInFiles(files);

      expect(res.success).toBe(true);
      expect(res.projects).toHaveLength(2);
      expect(res.projects[0]).toEqual({
        title: 'Distributed Consensus Engine',
        description: 'Built Raft-based replicated state machine in Go.',
        url: 'https://github.com/example/raft-engine',
        startDate: 'Jan 2023',
        endDate: 'Nov 2023',
      });
      // Raw dates preserved without inference
      expect(res.projects[1].startDate).toBe('Mar 2022');
      expect(res.projects[1].endDate).toBeUndefined();

      // Project URL extracted to links without fetching
      expect(res.links).toHaveLength(1);
      expect(res.links[0].url).toBe('https://github.com/example/raft-engine');
      expect(res.links[0].isClickable).toBe(true);
      expect(res.links[0].provenance).toContain('From Projects.csv (Url)');

      // Formatted text preview
      expect(res.formattedText).toContain('=== PROJECTS (2 entries) ===');
      expect(res.formattedText).toContain('1. Distributed Consensus Engine [Jan 2023 - Nov 2023]');
      expect(res.formattedText).toContain('Link: https://github.com/example/raft-engine');
    });

    it('parses Volunteering.csv keeping Organization, Role, and Cause strictly separate and never substituting cause for missing organization', async () => {
      const volCsv =
        'Organization,Role,Cause,Started On,Finished On,Description\n' +
        '"Code for Good","Volunteer Mentor","Science and Technology","Jan 2021","Present","Mentoring underrepresented students in software engineering."\n' +
        '"","Guest Speaker","Education","May 2022","","Delivered guest lecture on systems design."';

      const files = [createMockFile(volCsv, 'Volunteering.csv')];
      const res = await parseLinkedInFiles(files);

      expect(res.success).toBe(true);
      expect(res.volunteering).toHaveLength(2);

      // Record 1: separate organization and cause
      expect(res.volunteering[0]).toEqual({
        organization: 'Code for Good',
        role: 'Volunteer Mentor',
        cause: 'Science and Technology',
        startDate: 'Jan 2021',
        endDate: 'Present',
        description: 'Mentoring underrepresented students in software engineering.',
      });

      // Record 2: missing organization is NOT substituted by cause
      expect(res.volunteering[1].organization).toBeUndefined();
      expect(res.volunteering[1].cause).toBe('Education');
      expect(res.volunteering[1].role).toBe('Guest Speaker');
      expect(res.notices.some((n) => n.message.includes('preserved role and details without substituting cause'))).toBe(true);

      // Formatted text
      expect(res.formattedText).toContain('=== VOLUNTEER EXPERIENCE (2 roles) ===');
      expect(res.formattedText).toContain('1. Volunteer Mentor at Code for Good (Cause: Science and Technology)');
      expect(res.formattedText).toContain('2. Guest Speaker (Cause: Education)');
    });

    it('parses Certifications.csv, extracts credential URLs into links, and strictly keeps license numbers separate from formatted narrative preview', async () => {
      const certCsv =
        'Name,Authority,Started On,Finished On,License Number,Url\n' +
        '"AWS Certified Solutions Architect - Professional","Amazon Web Services","Jun 2022","Jun 2025","AWS-CERT-998877","https://aws.amazon.com/verification/998877"\n' +
        '"Certified Kubernetes Administrator","Cloud Native Computing Foundation","Apr 2021","","CKA-123456",""';

      const files = [createMockFile(certCsv, 'Certifications.csv')];
      const res = await parseLinkedInFiles(files);

      expect(res.success).toBe(true);
      expect(res.certifications).toHaveLength(2);

      // Structured records preserve licenseNumber for candidate audit
      expect(res.certifications[0].licenseNumber).toBe('AWS-CERT-998877');
      expect(res.certifications[1].licenseNumber).toBe('CKA-123456');

      // Credential URL routed to link inventory without claiming verification
      expect(res.links).toHaveLength(1);
      expect(res.links[0].url).toBe('https://aws.amazon.com/verification/998877');
      expect(res.links[0].provenance).toContain('From Certifications.csv (Credential URL)');

      // Critical privacy invariant: license numbers / IDs MUST NOT appear in formatted text
      expect(res.formattedText).toContain('=== LICENSES & CERTIFICATIONS (2 credentials) ===');
      expect(res.formattedText).toContain('1. AWS Certified Solutions Architect - Professional — Issued by Amazon Web Services [Jun 2022 - Jun 2025]');
      expect(res.formattedText).toContain('2. Certified Kubernetes Administrator — Issued by Cloud Native Computing Foundation [Apr 2021 - No Expiration]');
      expect(res.formattedText).not.toContain('AWS-CERT-998877');
      expect(res.formattedText).not.toContain('CKA-123456');
    });

    it('preserves conflicting alias values and provenance in notices without silent overwrite', async () => {
      // CSV with two columns matching projects url alias ('Url' and 'Project Url') with conflicting values
      const projCsvWithCollisions =
        'Title,Description,Url,Project Url\n' +
        '"OpenSource DB","Core engine","https://github.com/repo1","https://github.com/repo2"';

      const files = [createMockFile(projCsvWithCollisions, 'Projects.csv')];
      const res = await parseLinkedInFiles(files);

      expect(res.success).toBe(true);
      // Warning notice preserves primary value AND alternate value explicitly
      const collisionNotice = res.notices.find((n) => n.message.includes('Multiple differing columns mapped to project url'));
      expect(collisionNotice).toBeDefined();
      expect(collisionNotice?.message).toContain('https://github.com/repo1');
      expect(collisionNotice?.message).toContain('https://github.com/repo2');
      expect(collisionNotice?.message).toContain('alternate value(s)');
    });

    it('enforces safeguard limit on projects without silent truncation', async () => {
      const rows = Array.from({ length: 35 }, (_, i) => `"Project ${i}","Desc","","2020","2021"`).join('\n');
      const csv = `Title,Description,Url,Started On,Finished On\n${rows}`;

      const files = [createMockFile(csv, 'Projects.csv')];
      const res = await parseLinkedInFiles(files, { safeguards: { maxProjects: 30 } });

      expect(res.success).toBe(false);
      expect(res.status).toBe('failed');
      expect(res.error).toContain('exceeding safeguard ceiling (30)');
      expect(res.notices.some((n) => n.severity === 'error' && n.message.includes('exceeding safeguard limit of 30'))).toBe(true);
    });

    it('enforces safeguard limit on volunteering without silent truncation', async () => {
      const rows = Array.from({ length: 35 }, (_, i) => `"Org ${i}","Role","Cause","2020","2021","Desc"`).join('\n');
      const csv = `Organization,Role,Cause,Started On,Finished On,Description\n${rows}`;

      const files = [createMockFile(csv, 'Volunteering.csv')];
      const res = await parseLinkedInFiles(files, { safeguards: { maxVolunteering: 30 } });

      expect(res.success).toBe(false);
      expect(res.status).toBe('failed');
      expect(res.error).toContain('exceeding safeguard ceiling (30)');
      expect(res.notices.some((n) => n.severity === 'error' && n.message.includes('exceeding safeguard limit of 30'))).toBe(true);
    });

    it('enforces safeguard limit on certifications without silent truncation', async () => {
      const rows = Array.from({ length: 55 }, (_, i) => `"Cert ${i}","Auth","2020","2021","ID${i}",""`).join('\n');
      const csv = `Name,Authority,Started On,Finished On,License Number,Url\n${rows}`;

      const files = [createMockFile(csv, 'Certifications.csv')];
      const res = await parseLinkedInFiles(files, { safeguards: { maxCertifications: 50 } });

      expect(res.success).toBe(false);
      expect(res.status).toBe('failed');
      expect(res.error).toContain('exceeding safeguard ceiling (50)');
      expect(res.notices.some((n) => n.severity === 'error' && n.message.includes('exceeding safeguard limit of 50'))).toBe(true);
    });

    it('handles malformed and non-HTTP URLs in projects and certifications gracefully without guessing', async () => {
      const projCsv = 'Title,Description,Url\n"Project A","Test","javascript:alert(1)"';
      const certCsv = 'Name,Authority,Url\n"Cert B","Issuer","ftp://invalid-domain.com/cert"';

      const files = [
        createMockFile(projCsv, 'Projects.csv'),
        createMockFile(certCsv, 'Certifications.csv'),
      ];
      const res = await parseLinkedInFiles(files);

      expect(res.success).toBe(true);
      expect(res.links).toHaveLength(2);
      expect(res.links[0].isClickable).toBe(false);
      expect(res.links[0].kind).toBe('unresolved');
      expect(res.links[1].isClickable).toBe(false);
      expect(res.links[1].kind).toBe('unresolved');
      expect(res.notices.some((n) => n.message.includes('uses non-http destination'))).toBe(true);
    });
  });
});

