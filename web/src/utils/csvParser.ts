/**
 * RFC 4180 Compliant Streaming / Line-Aware CSV Tokenizer and Record Parser.
 *
 * Capabilities:
 * - Preserves multiline fields enclosed in quotes.
 * - Handles escaped quotes ("") according to RFC 4180.
 * - Handles arbitrary newlines (CRLF and LF).
 * - Preserves raw value fidelity without mutating date strings or formatting.
 * - Detects malformed record boundaries and reports row-level errors without silent loss.
 */

export interface CsvParseOptions {
  /** Maximum number of records to parse before halting. */
  maxRecords?: number;
  /** Maximum aggregate character length for the CSV input. */
  maxCharLength?: number;
  /**
   * Only normalize missing trailing empty fields where justified (e.g. wide profile schema where optional trailing columns may be omitted).
   * By default false: rows with fewer columns are rejected to prevent misalignment.
   */
  normalizeTrailingEmptyFields?: boolean;
}

export interface CsvRowResult {
  rowNumber: number;
  fields: string[];
  rawLine: string;
}

export interface CsvParseDiagnostics {
  delimiter: string;
  delimiterConfidence: 'high' | 'medium' | 'low';
  headerCount: number;
  parsedRecordCount: number;
  rawRowCount: number;
  rowRejectionReasons: string[];
}

export interface CsvParseResult {
  headers: string[];
  records: Array<Record<string, string>>;
  rawRows: CsvRowResult[];
  errors: Array<{ line: number; message: string; rawSnippet?: string }>;
  isTruncated: boolean;
  diagnostics: CsvParseDiagnostics;
}

/**
 * Detects delimiter (comma, tab, semicolon) respecting quote boundaries on the header line.
 */
export function detectDelimiter(text: string): { delimiter: string; confidence: 'high' | 'medium' | 'low' } {
  let inQuotes = false;
  let headerSlice = '';
  for (let i = 0; i < text.length && i < 2000; i++) {
    const ch = text[i];
    if (ch === '"') inQuotes = !inQuotes;
    if (!inQuotes && (ch === '\n' || ch === '\r')) {
      break;
    }
    headerSlice += ch;
  }

  inQuotes = false;
  let commas = 0;
  let tabs = 0;
  let semicolons = 0;

  for (let i = 0; i < headerSlice.length; i++) {
    const ch = headerSlice[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (!inQuotes) {
      if (ch === ',') commas++;
      else if (ch === '\t') tabs++;
      else if (ch === ';') semicolons++;
    }
  }

  if (commas >= tabs && commas >= semicolons && commas > 0) {
    return { delimiter: ',', confidence: 'high' };
  }
  if (tabs > commas && tabs >= semicolons && tabs > 0) {
    return { delimiter: '\t', confidence: 'high' };
  }
  if (semicolons > commas && semicolons >= tabs && semicolons > 0) {
    return { delimiter: ';', confidence: 'high' };
  }
  return { delimiter: ',', confidence: 'low' };
}

/**
 * Parses raw CSV text conforming to RFC 4180.
 */
export function parseRfc4180Csv(
  csvText: string,
  options: CsvParseOptions = {}
): CsvParseResult {
  const maxRecords = options.maxRecords ?? 5000;
  const maxCharLength = options.maxCharLength ?? 10 * 1024 * 1024; // 10MB default

  if (csvText.length > maxCharLength) {
    return {
      headers: [],
      records: [],
      rawRows: [],
      errors: [
        {
          line: 0,
          message: `CSV input exceeds safety length safeguard (${Math.round(maxCharLength / (1024 * 1024))} MB).`,
        },
      ],
      isTruncated: true,
      diagnostics: {
        delimiter: ',',
        delimiterConfidence: 'low',
        headerCount: 0,
        parsedRecordCount: 0,
        rawRowCount: 0,
        rowRejectionReasons: ['CSV input exceeds safety length safeguard.'],
      },
    };
  }

  // Strip optional UTF-8 Byte Order Mark (BOM)
  const text = csvText.charCodeAt(0) === 0xfeff ? csvText.slice(1) : csvText;

  const { delimiter, confidence: delimiterConfidence } = detectDelimiter(text);

  const rows: string[][] = [];
  const errors: Array<{ line: number; message: string; rawSnippet?: string }> = [];

  let currentField = '';
  let currentRow: string[] = [];
  let inQuotes = false;
  let lineCounter = 1;
  let fieldStartLine = 1;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (inQuotes) {
      if (char === '"') {
        if (nextChar === '"') {
          // Escaped quote: "" -> "
          currentField += '"';
          i++; // Skip next quote
        } else {
          // Closing quote
          inQuotes = false;
        }
      } else {
        currentField += char;
        if (char === '\n') {
          lineCounter++;
        }
      }
    } else {
      if (char === '"') {
        if (currentField.length === 0) {
          inQuotes = true;
          fieldStartLine = lineCounter;
        } else {
          // Stray quote in unquoted field - record warning and preserve character
          currentField += '"';
          errors.push({
            line: lineCounter,
            message: `Stray quote encountered inside unquoted field at line ${lineCounter}.`,
          });
        }
      } else if (char === delimiter) {
        currentRow.push(currentField);
        currentField = '';
      } else if (char === '\r') {
        if (nextChar === '\n') {
          i++; // Consume \r\n
        }
        currentRow.push(currentField);
        currentField = '';
        if (currentRow.some((f) => f.trim().length > 0)) {
          rows.push(currentRow);
        }
        currentRow = [];
        lineCounter++;
      } else if (char === '\n') {
        currentRow.push(currentField);
        currentField = '';
        if (currentRow.some((f) => f.trim().length > 0)) {
          rows.push(currentRow);
        }
        currentRow = [];
        lineCounter++;
      } else {
        currentField += char;
      }
    }
  }

  // Handle final row if file doesn't end in newline
  if (inQuotes) {
    errors.push({
      line: fieldStartLine,
      message: `Unclosed quote starting at line ${fieldStartLine}; record boundary could not be safely determined.`,
      rawSnippet: currentField.slice(0, 100),
    });
  } else if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField);
    if (currentRow.some((f) => f.trim().length > 0)) {
      rows.push(currentRow);
    }
  }

  if (rows.length === 0) {
    return {
      headers: [],
      records: [],
      rawRows: [],
      errors,
      isTruncated: false,
      diagnostics: {
        delimiter,
        delimiterConfidence,
        headerCount: 0,
        parsedRecordCount: 0,
        rawRowCount: 0,
        rowRejectionReasons: [],
      },
    };
  }

  const rawHeaders = rows[0].map((h) => h.trim());
  const headerCount = rawHeaders.length;

  const records: Array<Record<string, string>> = [];
  const rawRows: CsvRowResult[] = [];
  const rowRejectionReasons: string[] = [];
  let isTruncated = false;

  for (let r = 1; r < rows.length; r++) {
    if (records.length >= maxRecords) {
      isTruncated = true;
      break;
    }

    const row = rows[r];
    const rowNum = r + 1;

    let effectiveRow = row;

    if (row.length < headerCount) {
      if (options.normalizeTrailingEmptyFields) {
        // Only normalize missing trailing empty fields where explicitly justified
        effectiveRow = [...row];
        const missingCount = headerCount - row.length;
        while (effectiveRow.length < headerCount) {
          effectiveRow.push('');
        }
        errors.push({
          line: rowNum,
          message: `Row ${rowNum}: Normalized ${missingCount} missing trailing empty field(s) (had ${row.length}, expected ${headerCount}).`,
        });
      } else {
        const rejection = `Row ${rowNum} has ${row.length} fields (expected ${headerCount} columns): missing trailing fields.`;
        errors.push({
          line: rowNum,
          message: rejection,
          rawSnippet: row.join(', ').slice(0, 100),
        });
        rowRejectionReasons.push(rejection);
        continue;
      }
    } else if (row.length > headerCount) {
      const extraFields = row.slice(headerCount);
      const isAllTrailingEmpty = extraFields.every((f) => f.trim() === '');
      if (isAllTrailingEmpty) {
        // Trim excess trailing empty fields
        effectiveRow = row.slice(0, headerCount);
        errors.push({
          line: rowNum,
          message: `Row ${rowNum}: Trimmed ${extraFields.length} excess trailing empty field(s).`,
        });
      } else {
        // Extra non-empty content: do not guess or corrupt alignment, reject record
        const rejection = `Row ${rowNum} has ${row.length} fields (expected ${headerCount} columns): contains non-empty excess content.`;
        errors.push({
          line: rowNum,
          message: rejection,
          rawSnippet: row.join(', ').slice(0, 100),
        });
        rowRejectionReasons.push(rejection);
        continue;
      }
    }

    const record: Record<string, string> = {};
    for (let c = 0; c < headerCount; c++) {
      const header = rawHeaders[c];
      record[header] = effectiveRow[c];
    }
    records.push(record);
    rawRows.push({
      rowNumber: rowNum,
      fields: effectiveRow,
      rawLine: effectiveRow.join(delimiter),
    });
  }

  return {
    headers: rawHeaders,
    records,
    rawRows,
    errors,
    isTruncated,
    diagnostics: {
      delimiter,
      delimiterConfidence,
      headerCount,
      parsedRecordCount: records.length,
      rawRowCount: rows.length > 0 ? rows.length - 1 : 0,
      rowRejectionReasons,
    },
  };
}

/**
 * Maps a raw record's keys to canonical fields using documented alias lists.
 * Preserves source values and detects when multiple columns map to the same target field with differing values.
 */
export function mapRecordWithAliases(
  record: Record<string, string>,
  aliasMap: Record<string, string[]>
): {
  mapped: Record<string, string>;
  collisions: Array<{ field: string; sourceColumns: string[]; values: string[] }>;
} {
  const mapped: Record<string, string> = {};
  const collisions: Array<{ field: string; sourceColumns: string[]; values: string[] }> = [];

  // Index record keys case-insensitively
  const recordKeyMap = new Map<string, string>();
  for (const k of Object.keys(record)) {
    recordKeyMap.set(k.trim().toLowerCase(), k);
  }

  for (const [canonicalField, aliases] of Object.entries(aliasMap)) {
    const matchedColumns: string[] = [];
    const values: string[] = [];

    for (const alias of aliases) {
      const matchKey = recordKeyMap.get(alias.trim().toLowerCase());
      if (matchKey && record[matchKey] !== undefined) {
        const val = record[matchKey];
        matchedColumns.push(matchKey);
        values.push(val);
      }
    }

    if (matchedColumns.length === 1) {
      mapped[canonicalField] = values[0];
    } else if (matchedColumns.length > 1) {
      // Check if all matched values are identical
      const uniqueVals = Array.from(new Set(values.map((v) => v.trim())));
      if (uniqueVals.length === 1) {
        mapped[canonicalField] = values[0];
      } else {
        // Differing values detected across alias matches; report collision
        collisions.push({
          field: canonicalField,
          sourceColumns: matchedColumns,
          values: uniqueVals,
        });
        // Retain the primary/first matched alias value
        mapped[canonicalField] = values[0];
      }
    }
  }

  return { mapped, collisions };
}
