import { describe, it, expect } from 'vitest';
import { parseRfc4180Csv, mapRecordWithAliases } from '../src/utils/csvParser';

describe('RFC 4180 CSV Parser (Increment B2.1)', () => {
  it('parses standard single-line CSV records with clean headers', () => {
    const csv = `Company Name,Title,Started On,Finished On\nAcme Corp,Senior Engineer,Jan 2021,Present\nBeta Tech,Data Analyst,2018,2020`;
    const res = parseRfc4180Csv(csv);

    expect(res.headers).toEqual(['Company Name', 'Title', 'Started On', 'Finished On']);
    expect(res.records.length).toBe(2);
    expect(res.records[0]['Company Name']).toBe('Acme Corp');
    expect(res.records[0]['Title']).toBe('Senior Engineer');
    expect(res.records[0]['Started On']).toBe('Jan 2021');
    expect(res.records[1]['Finished On']).toBe('2020');
    expect(res.errors.length).toBe(0);
  });

  it('preserves multiline fields enclosed in quotes and escaped double quotes', () => {
    const csv = `Company Name,Title,Description\n"Globex Corp","Platform Lead","Led migration of 40 services.\nKey achievements:\n- Reduced latency by 45%\n- Introduced ""zero-downtime"" deployments."`;
    const res = parseRfc4180Csv(csv);

    expect(res.records.length).toBe(1);
    expect(res.records[0]['Company Name']).toBe('Globex Corp');
    expect(res.records[0]['Title']).toBe('Platform Lead');
    expect(res.records[0]['Description']).toContain('Key achievements:');
    expect(res.records[0]['Description']).toContain('Introduced "zero-downtime" deployments.');
    expect(res.records[0]['Description']).toContain('\n');
    expect(res.errors.length).toBe(0);
  });

  it('preserves commas inside quoted fields without splitting', () => {
    const csv = `School Name,Degree Name,Notes\n"University of Oxford","M.Sc., Computer Science","Thesis: Distributed Consensus, Byzantine Faults"`;
    const res = parseRfc4180Csv(csv);

    expect(res.records.length).toBe(1);
    expect(res.records[0]['Degree Name']).toBe('M.Sc., Computer Science');
    expect(res.records[0]['Notes']).toBe('Thesis: Distributed Consensus, Byzantine Faults');
  });

  it('isolates malformed rows with column mismatches without crashing entire file', () => {
    const csv = `Name\nPython\nJava,ExtraFieldUnquoted\nGo\nRust`;
    const res = parseRfc4180Csv(csv);

    expect(res.headers).toEqual(['Name']);
    // Valid rows: Python, Go, Rust (Java had 2 fields instead of 1)
    expect(res.records.length).toBe(3);
    expect(res.records.map((r) => r['Name'])).toEqual(['Python', 'Go', 'Rust']);
    expect(res.errors.length).toBe(1);
    expect(res.errors[0].line).toBe(3);
    expect(res.errors[0].message).toContain('Row 3 has 2 fields (expected 1 columns)');
  });

  it('detects unclosed quotes and records actionable error', () => {
    const csv = `Title,Company\nSoftware Engineer,Google\n"Unclosed Quote Title,Meta`;
    const res = parseRfc4180Csv(csv);

    expect(res.errors.length).toBeGreaterThanOrEqual(1);
    expect(res.errors[0].message).toContain('Unclosed quote starting at line 3');
  });

  it('maps canonical fields using documented aliases and preserves date precision', () => {
    const record = {
      'Company Name': 'Northline Tech',
      'Job Title': 'Staff Architect',
      'Started On': 'March 2022',
      'Finished On': 'Present',
    };

    const aliasMap = {
      company: ['Company Name', 'Company', 'Employer'],
      title: ['Title', 'Job Title', 'Position'],
      startDate: ['Started On', 'Start Date', 'From'],
      endDate: ['Finished On', 'End Date', 'To'],
    };

    const { mapped, collisions } = mapRecordWithAliases(record, aliasMap);

    expect(mapped.company).toBe('Northline Tech');
    expect(mapped.title).toBe('Staff Architect');
    expect(mapped.startDate).toBe('March 2022'); // Date precision preserved as original string
    expect(mapped.endDate).toBe('Present');
    expect(collisions.length).toBe(0);
  });

  it('flags collisions when multiple alias headers contain differing values', () => {
    const record = {
      Title: 'Engineering Manager',
      'Job Title': 'Director of Engineering', // differing alias column!
    };

    const aliasMap = {
      title: ['Title', 'Job Title', 'Position'],
    };

    const { mapped, collisions } = mapRecordWithAliases(record, aliasMap);

    expect(collisions.length).toBe(1);
    expect(collisions[0].field).toBe('title');
    expect(collisions[0].values).toContain('Engineering Manager');
    expect(collisions[0].values).toContain('Director of Engineering');
    // First mapped alias is preserved as baseline
    expect(mapped.title).toBe('Engineering Manager');
  });
});
