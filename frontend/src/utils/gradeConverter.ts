export type GradeSystem = 'kurtyka' | 'french' | 'uiaa' | 'yds' | 'font';

export type DifficultyLevelPl =
  | 'Rekreacja'
  | 'Średniozaawansowany'
  | 'Zaawansowany'
  | 'Ekspert'
  | 'Elita';

export interface GradeConversionRow {
  id: string;
  kurtyka: string;
  french: string;
  uiaa: string;
  yds: string;
  font: string;
  levelPl: DifficultyLevelPl;
  summaryPl: string;
}

export const GRADE_SYSTEM_LABELS: Record<GradeSystem, { name: string; short: string }> = {
  kurtyka: { name: 'Skala Kurtyki (PL)', short: 'Kurtyka' },
  french: { name: 'Francuska (Sport)', short: 'Fr (Sport)' },
  uiaa: { name: 'UIAA', short: 'UIAA' },
  yds: { name: 'YDS (USA)', short: 'YDS' },
  font: { name: 'Fontainebleau (Boulder)', short: 'Font' },
};

/**
 * Bidirectional climbing grade conversion table aligned with Polish (PZA/Kurtyka)
 * and international sport / boulder standards.
 */
export const GRADE_CONVERSION_TABLE: GradeConversionRow[] = [
  {
    id: 'g-iv',
    kurtyka: 'IV',
    french: '4a',
    uiaa: 'IV',
    yds: '5.5',
    font: '3',
    levelPl: 'Rekreacja',
    summaryPl: 'Łatwe skały i pierwsze kroki w prowadzeniu po dużych klamkach.',
  },
  {
    id: 'g-iv-plus',
    kurtyka: 'IV+',
    french: '4b',
    uiaa: 'IV+',
    yds: '5.6',
    font: '4',
    levelPl: 'Rekreacja',
    summaryPl: 'Pewne chwyty i stopnie, idealne na rozgrzewkę i naukę asekuracji.',
  },
  {
    id: 'g-v',
    kurtyka: 'V',
    french: '5a',
    uiaa: 'V',
    yds: '5.7',
    font: '4+',
    levelPl: 'Rekreacja',
    summaryPl: 'Wyraźne pionowe odcinki, początek pracy na tarciu i balansie.',
  },
  {
    id: 'g-v-plus',
    kurtyka: 'V+',
    french: '5b',
    uiaa: 'V+',
    yds: '5.8',
    font: '5',
    levelPl: 'Rekreacja',
    summaryPl: 'Techniczne płyty i zacięcia wymagające spokojnego ustawiania stóp.',
  },
  {
    id: 'g-vi',
    kurtyka: 'VI',
    french: '5c',
    uiaa: 'VI',
    yds: '5.9',
    font: '5+',
    levelPl: 'Średniozaawansowany',
    summaryPl: 'Pierwsze wyraźne cruxy, krawądki i krótkie przechwyty w lekkim przewieszeniu.',
  },
  {
    id: 'g-vi-plus',
    kurtyka: 'VI+',
    french: '6a',
    uiaa: 'VI+',
    yds: '5.10a',
    font: '6A',
    levelPl: 'Średniozaawansowany',
    summaryPl: 'Solidny poziom jurajskich klasyków, wymaga czytania sekwencji.',
  },
  {
    id: 'g-vi-1',
    kurtyka: 'VI.1',
    french: '6a+',
    uiaa: 'VII-',
    yds: '5.10b',
    font: '6A+',
    levelPl: 'Średniozaawansowany',
    summaryPl: 'Mniejsze krawądki i dwupalczaste dziurki, wyraźna praca biodrami.',
  },
  {
    id: 'g-vi-1-plus',
    kurtyka: 'VI.1+',
    french: '6b',
    uiaa: 'VII',
    yds: '5.10c',
    font: '6B',
    levelPl: 'Średniozaawansowany',
    summaryPl: 'Ciągowe drogi wymagające dobrej pracy nóg i odpoczynku na restach.',
  },
  {
    id: 'g-vi-2',
    kurtyka: 'VI.2',
    french: '6b+',
    uiaa: 'VII+',
    yds: '5.10d',
    font: '6B+',
    levelPl: 'Zaawansowany',
    summaryPl: 'Wyraźna bariera techniczna i siłowa; liczy się precyzyjna beta.',
  },
  {
    id: 'g-vi-2-plus',
    kurtyka: 'VI.2+',
    french: '6c',
    uiaa: 'VIII-',
    yds: '5.11a',
    font: '6C',
    levelPl: 'Zaawansowany',
    summaryPl: 'Boulderowe pasaże na drogach z liną, podhaczenia pięty i odciągi.',
  },
  {
    id: 'g-vi-3',
    kurtyka: 'VI.3',
    french: '6c+',
    uiaa: 'VIII-',
    yds: '5.11c',
    font: '6C+',
    levelPl: 'Zaawansowany',
    summaryPl: 'Wymagające płyty jurajskie lub atletyczne przewieszenia po słabszych chwytach.',
  },
  {
    id: 'g-vi-3-plus',
    kurtyka: 'VI.3+',
    french: '7a',
    uiaa: 'VIII',
    yds: '5.11d',
    font: '7A',
    levelPl: 'Zaawansowany',
    summaryPl: 'Kultowa granica 7a — potrzebna dobra wytrzymałość siłowa i dopracowane patenty.',
  },
  {
    id: 'g-vi-4',
    kurtyka: 'VI.4',
    french: '7a+',
    uiaa: 'VIII+',
    yds: '5.12a',
    font: '7A+',
    levelPl: 'Ekspert',
    summaryPl: 'Intensywne ciągi w przewieszeniu lub kompresyjne bouldery na granicy tarcia.',
  },
  {
    id: 'g-vi-4-plus',
    kurtyka: 'VI.4+',
    french: '7b',
    uiaa: 'VIII+',
    yds: '5.12b',
    font: '7B',
    levelPl: 'Ekspert',
    summaryPl: 'Wysoka siła palców i napięcie całego ciała, zwykle wymaga kilku sesji projektowania.',
  },
  {
    id: 'g-vi-5',
    kurtyka: 'VI.5',
    french: '7b+',
    uiaa: 'IX-',
    yds: '5.12c',
    font: '7B+',
    levelPl: 'Ekspert',
    summaryPl: 'Trudne projekty sportowe i highballe po małych krawądkach i oblakach.',
  },
  {
    id: 'g-vi-5-plus',
    kurtyka: 'VI.5+',
    french: '7c',
    uiaa: 'IX',
    yds: '5.12d',
    font: '7C',
    levelPl: 'Ekspert',
    summaryPl: 'Bardzo wysoki poziom sportowy — perfekcyjna sekwencja i wysoka moc kontaktowa.',
  },
  {
    id: 'g-vi-6',
    kurtyka: 'VI.6',
    french: '8a',
    uiaa: 'IX+',
    yds: '5.13b',
    font: '7C+',
    levelPl: 'Elita',
    summaryPl: 'Elitarna granica 8a — zaawansowane projektowanie w skałach i trening siłowy.',
  },
  {
    id: 'g-vi-6-plus',
    kurtyka: 'VI.6+',
    french: '8a+',
    uiaa: 'X-',
    yds: '5.13c',
    font: '8A',
    levelPl: 'Elita',
    summaryPl: 'Krajowa czołówka, bardzo wymagające cruxy w dużych okapach i na mikrokrawądkach.',
  },
  {
    id: 'g-vi-7',
    kurtyka: 'VI.7',
    french: '8b+',
    uiaa: 'X+',
    yds: '5.14a',
    font: '8B',
    levelPl: 'Elita',
    summaryPl: 'Ekstremalne linie sportowe i boulderowe na światowym poziomie.',
  },
];

function normalizeToken(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, '');
}

export function convertGrade(
  fromSystem: GradeSystem,
  gradeValue: string,
): GradeConversionRow | null {
  const target = normalizeToken(gradeValue);
  if (!target) return null;
  return (
    GRADE_CONVERSION_TABLE.find(
      (row) => normalizeToken(row[fromSystem]) === target,
    ) ?? null
  );
}

export function searchGrades(query: string): GradeConversionRow[] {
  const q = query.trim().toLowerCase();
  if (!q) return GRADE_CONVERSION_TABLE;
  return GRADE_CONVERSION_TABLE.filter(
    (row) =>
      row.kurtyka.toLowerCase().includes(q) ||
      row.french.toLowerCase().includes(q) ||
      row.uiaa.toLowerCase().includes(q) ||
      row.yds.toLowerCase().includes(q) ||
      row.font.toLowerCase().includes(q) ||
      row.levelPl.toLowerCase().includes(q) ||
      row.summaryPl.toLowerCase().includes(q),
  );
}
