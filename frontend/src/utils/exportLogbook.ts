import type { Ascent, User } from '../types';

const UTF8_BOM = '\uFEFF';

/**
 * Escapes a single CSV cell per RFC 4180 and neutralizes spreadsheet formula injection.
 */
export function escapeCsvCell(value: string | number | null | undefined): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  if (/[",\r\n;]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function formatAscentsAsCsv(ascents: Ascent[]): string {
  const headers = [
    'Data',
    'Droga',
    'Rejon',
    'Wycena (Kurtyka)',
    'Odczuta wycena',
    'Styl',
    'Próby',
    'Ocena (1-5)',
    'Notatki',
  ];

  const rows = ascents.map((a) =>
    [
      a.climbedAt,
      a.routeName,
      a.cragName,
      a.routeGradePl,
      a.perceivedGrade,
      a.style,
      a.attempts,
      a.rating,
      a.notes,
    ]
      .map(escapeCsvCell)
      .join(','),
  );

  return `${UTF8_BOM}${[headers.map(escapeCsvCell).join(','), ...rows].join('\r\n')}`;
}

export function formatAscentsAsJson(ascents: Ascent[], user: User): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      source: 'CragBeta',
      climber: {
        username: user.username,
        displayName: user.displayName,
        homeCrag: user.homeCrag,
        heightCm: user.heightCm,
        apeIndexCm: user.apeIndexCm,
      },
      totalAscents: ascents.length,
      ascents,
    },
    null,
    2,
  );
}

export function buildExportFilename(username: string, ext: 'csv' | 'json'): string {
  const slug = username.trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '-') || 'wspinacz';
  const dateStamp = new Date().toISOString().slice(0, 10);
  return `cragbeta-dziennik-${slug}-${dateStamp}.${ext}`;
}

export function triggerFileDownload(
  filename: string,
  content: string,
  mimeType: string,
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 100);
}
