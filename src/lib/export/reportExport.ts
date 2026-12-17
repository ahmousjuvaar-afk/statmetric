/**
 * Formula-injection safe CSV & Structured Report Exporter.
 * Prevents spreadsheet formula execution (=, +, -, @, TAB, CR) while preserving legitimate numeric/text data.
 */

export type CsvCellValue = string | number | boolean | null | undefined;

export function sanitizeCsvCell(value: CsvCellValue): string {
  if (value === null || value === undefined) return '';
  const raw = String(value);

  // Protect against CSV / Excel formula injection on untrusted strings
  // Negative numeric literals like "-12.5" are preserved safely as numbers if strictly numeric,
  // while strings starting with formula triggers (=, +, -, @, \t, \r) are apostrophe-prefixed.
  const isStrictNumber = /^-?\d+(\.\d+)?$/.test(raw.trim());
  const needsFormulaGuard = !isStrictNumber && /^[=+\-@\t\r]/.test(raw);
  const safe = needsFormulaGuard ? `'${raw}` : raw;

  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function buildSafeCsv(headers: string[], rows: CsvCellValue[][]): string {
  const lines = [
    headers.map(sanitizeCsvCell).join(','),
    ...rows.map((row) => row.map(sanitizeCsvCell).join(',')),
  ];
  return '\uFEFF' + lines.join('\r\n');
}

export function downloadCsvFile(filename: string, csvContent: string): void;
export function downloadCsvFile(filename: string, headers: string[], rows: CsvCellValue[][]): void;
export function downloadCsvFile(
  filename: string,
  csvOrHeaders: string | string[],
  rows?: CsvCellValue[][]
): void {
  if (typeof window === 'undefined') return;
  const csvContent = Array.isArray(csvOrHeaders)
    ? buildSafeCsv(csvOrHeaders, rows ?? [])
    : csvOrHeaders;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
