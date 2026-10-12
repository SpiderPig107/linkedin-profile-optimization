import { describe, it, expect } from 'vitest';
import { parseResilientJson } from '../src/utils/resilientJsonParser';

describe('Resilient JSON Parser & Automated Healing Engine (ADR-48)', () => {
  it('parses valid JSON without alteration', () => {
    const raw = '{"name": "Alex", "role": "Architect", "active": true, "skills": ["Kafka", "Go"]}';
    const parsed = parseResilientJson(raw);
    expect(parsed.name).toBe('Alex');
    expect(parsed.skills).toHaveLength(2);
  });

  it('unwraps markdown code blocks with and without language identifier', () => {
    const wrapped = '```json\n{"status": "ok", "value": 42}\n```';
    expect(parseResilientJson(wrapped)).toEqual({ status: 'ok', value: 42 });

    const untyped = '```\n{"status": "ok", "value": 42}\n```';
    expect(parseResilientJson(untyped)).toEqual({ status: 'ok', value: 42 });

    const unclosed = '```json\n{"status": "ok", "value": 42}';
    expect(parseResilientJson(unclosed)).toEqual({ status: 'ok', value: 42 });
  });

  it('removes conversational preamble and trailing epilogue', () => {
    const text = 'Here is the organized career fact bank for your review:\n\n{"profile": {"headline": "Senior Architect"}}\n\nLet me know if you need anything else!';
    expect(parseResilientJson(text)).toEqual({
      profile: { headline: 'Senior Architect' },
    });
  });

  it('removes trailing commas before } and ]', () => {
    const trailing = '{"items": [1, 2, 3,], "user": {"name": "Alex",}, }';
    expect(parseResilientJson(trailing)).toEqual({
      items: [1, 2, 3],
      user: { name: 'Alex' },
    });
  });

  it('heals invalid backslash escape sequences', () => {
    // In JSON, \d and \s and \w and Windows paths like C:\docs are invalid
    const invalidEscapes = '{"regex": "\\d+\\s+[a-z]", "path": "C:\\projects\\data", "note": "\\alpha testing"}';
    const parsed = parseResilientJson(invalidEscapes);
    expect(parsed.note).toContain('alpha');
    expect(parsed.path).toContain('projects');
  });

  it('heals raw newlines and tabs inside double-quoted string values', () => {
    const rawNewlines = '{\n  "description": "First line\nSecond line\twith tab"\n}';
    const parsed = parseResilientJson(rawNewlines);
    expect(parsed.description).toContain('First line');
    expect(parsed.description).toContain('Second line');
  });

  it('heals unescaped double quotes inside string values', () => {
    const unescapedQuotes = '{"title": "Senior "Staff" Systems Architect", "employer": "CloudScale"}';
    const parsed = parseResilientJson(unescapedQuotes);
    expect(parsed.title).toBe('Senior "Staff" Systems Architect');
    expect(parsed.employer).toBe('CloudScale');
  });

  it('auto-heals truncated JSON cut off inside an array element', () => {
    const truncated = '{"positions": [{"title": "Solutions Architect", "employer": "CloudScale", "bullets": [{"text": "Engineered event mesh"}, {"text": "Reduced latency"';
    const parsed = parseResilientJson(truncated);
    expect(parsed.positions).toHaveLength(1);
    expect(parsed.positions[0].title).toBe('Solutions Architect');
    expect(parsed.positions[0].bullets).toHaveLength(2);
    expect(parsed.positions[0].bullets[0].text).toBe('Engineered event mesh');
  });

  it('auto-heals truncated JSON cut off inside a string literal', () => {
    const truncatedString = '{"profile": {"headline": "Principal Systems Architect · Distributed Platforms and real-time stre';
    const parsed = parseResilientJson(truncatedString);
    expect(parsed.profile.headline).toContain('Principal Systems Architect');
  });

  it('auto-heals truncated JSON cut off with dangling commas or colons', () => {
    const dangling = '{"skills": [{"name": "Kafka"}, {"name": "Kubernetes"},';
    const parsed = parseResilientJson(dangling);
    expect(parsed.skills).toHaveLength(2);
    expect(parsed.skills[0].name).toBe('Kafka');
  });
});
