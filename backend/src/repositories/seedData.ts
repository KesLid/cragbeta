import {
  AscentStyle,
  BetaStep,
  Crag,
  CrowdLevel,
  FrictionLevel,
  ProjectPriority,
  ProjectStatus,
  RockStatus,
  RouteStyle,
  TripParticipantRole,
  TripStatus,
  TripStyle,
  UserWithPassword,
} from '../types';

export interface SeedRouteRecord {
  id: string;
  cragId: string;
  name: string;
  gradePl: string;
  gradeFr: string;
  style: RouteStyle;
  lengthMeters: number;
  boltsCount: number;
  rockType: string;
  description: string;
  wallPreset: string;
  createdBy: string;
  createdAt: string;
}

export interface SeedAscentRecord {
  id: string;
  routeId: string;
  userId: string;
  style: AscentStyle;
  attempts: number;
  climbedAt: string;
  perceivedGrade: string;
  rating: number;
  notes: string;
  createdAt: string;
}

export interface SeedBetaRecord {
  id: string;
  routeId: string;
  userId: string;
  title: string;
  summary: string;
  keyTags: string[];
  steps: BetaStep[];
  createdAt: string;
}

export interface SeedVoteRecord {
  betaId: string;
  userId: string;
}

export interface SeedCommentRecord {
  id: string;
  betaId: string;
  userId: string;
  body: string;
  createdAt: string;
}

export interface SeedProjectRecord {
  id: string;
  userId: string;
  routeId: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  sessionsCount: number;
  highpointNote: string;
  targetDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SeedConditionRecord {
  id: string;
  cragId: string;
  userId: string;
  rockStatus: RockStatus;
  friction: FrictionLevel;
  crowdLevel: CrowdLevel;
  temperatureC: number;
  notes: string;
  reportedAt: string;
}

export interface SeedTripRecord {
  id: string;
  cragId: string;
  hostUserId: string;
  title: string;
  tripDate: string;
  meetingTime: string;
  departureCity: string;
  spotsTotal: number;
  minGradePl: string;
  maxGradePl: string;
  style: TripStyle;
  gearNotes: string;
  description: string;
  status: TripStatus;
  createdAt: string;
}

export interface SeedTripParticipantRecord {
  id: string;
  tripId: string;
  userId: string;
  role: TripParticipantRole;
  gearBringing: string;
  joinedAt: string;
}

// Bcrypt hash of demo seed password "cragbeta123" (matching database/seed.sql)
const DEMO_PASSWORD_HASH = '$2a$10$qFgsB/NNUfe3PnJtti1Zbe2.lDxESm6KwZcFzy.pAaBDpxHa.BlDC';

export const SEED_USERS: UserWithPassword[] = [
  {
    id: 'user-kasia',
    username: 'kasia_wspina',
    passwordHash: DEMO_PASSWORD_HASH,
    displayName: 'Kasia Nowak',
    homeCrag: 'Dolina Kobylańska',
    heightCm: 166,
    apeIndexCm: 2,
    avatarColor: '#C85A32',
    bio: 'Jurajskie płyty i techniczne krawądki. Zawsze z dokładną betą dla niższego zasięgu.',
    createdAt: '2025-03-10T09:00:00.000Z',
  },
  {
    id: 'user-tomek',
    username: 'tomek_jura',
    passwordHash: DEMO_PASSWORD_HASH,
    displayName: 'Tomek Kowalski',
    homeCrag: 'Podlesice',
    heightCm: 181,
    apeIndexCm: 5,
    avatarColor: '#2F5D50',
    bio: 'Weekendowy łowca klasyków na Jurze Północnej. Lubię długie, wytrzymałościowe sportówki.',
    createdAt: '2025-03-12T11:30:00.000Z',
  },
  {
    id: 'user-marta',
    username: 'marta_boulder',
    passwordHash: DEMO_PASSWORD_HASH,
    displayName: 'Marta Zielińska',
    homeCrag: 'Zimny Dół',
    heightCm: 171,
    apeIndexCm: 1,
    avatarColor: '#8B4513',
    bio: 'Bouldering w piaskowcu i wapieniu. Podhaczenia pięty i kompresje to mój żywioł.',
    createdAt: '2025-03-15T14:20:00.000Z',
  },
  {
    id: 'user-piotr',
    username: 'piotr_trad',
    passwordHash: DEMO_PASSWORD_HASH,
    displayName: 'Piotr Wiśniewski',
    homeCrag: 'Sokoliki',
    heightCm: 178,
    apeIndexCm: 3,
    avatarColor: '#3B5B78',
    bio: 'Granitowe rysy, własna asekuracja i stare klasyki. Kości i friendy zawsze przy uprzęży.',
    createdAt: '2025-03-18T16:45:00.000Z',
  },
];

export const SEED_CRAGS: Crag[] = [
  {
    id: 'crag-kobylanska',
    name: 'Dolina Kobylańska',
    region: 'Jura Krakowsko-Częstochowska',
    rockType: 'Wapień',
    approachMinutes: 10,
    description:
      'Jedna z najpopularniejszych dolinek podkrakowskich z bogatym wyborem dróg sportowych na jasnym, miejscami wyślizganym wapieniu.',
  },
  {
    id: 'crag-podlesice',
    name: 'Podlesice',
    region: 'Jura Północna',
    rockType: 'Wapień',
    approachMinutes: 15,
    description:
      'Klasyczny rejon z Górą Zborów i Kołoczkiem. Długie linie w pionie, techniczne płyty oraz wymagające rysy na własnej asekuracji.',
  },
  {
    id: 'crag-rzedkowice',
    name: 'Rzędkowice',
    region: 'Jura Północna',
    rockType: 'Wapień',
    approachMinutes: 12,
    description:
      'Ponad kilometrowy pas skał z kultowymi turniami (Okiennik, Turnia Lechfora, Wysoka). Różnorodne formacje od kominów po mocne przewieszenia.',
  },
  {
    id: 'crag-sokoliki',
    name: 'Sokoliki',
    region: 'Rudawy Janowickie',
    rockType: 'Granit',
    approachMinutes: 20,
    description:
      'Kultowy granitowy rejon Polski: Krzywa Turnia, Sukiennice i Husyckie Skały. Idealne tarcie, ostre kanty i wymagające rysy tradowe.',
  },
  {
    id: 'crag-zimny-dol',
    name: 'Zimny Dół',
    region: 'Wyżyna Krakowsko-Częstochowska',
    rockType: 'Wapień',
    approachMinutes: 8,
    description:
      'Główny podkrakowski ogródek boulderowy w leśnym rezerwacie. Przewieszone okapy, techniczne połogi i wymagające ściski.',
  },
  {
    id: 'crag-ciezkowice',
    name: 'Ciężkowice',
    region: 'Pogórze Ciężkowickie',
    rockType: 'Piaskowiec',
    approachMinutes: 10,
    description:
      'Malownicze piaskowcowe głazy i bloki w rezerwacie Skamieniałe Miasto oraz okolicznych sektorach. Oblaki, klamy i wymagające wyjścia na top.',
  },
];

export const SEED_ROUTES: SeedRouteRecord[] = [
  {
    id: 'route-filar-pokutnikow',
    cragId: 'crag-kobylanska',
    name: 'Filar Pokutników',
    gradePl: 'VI.1',
    gradeFr: '6a+',
    style: 'sport',
    lengthMeters: 22,
    boltsCount: 8,
    rockType: 'Wapień',
    description:
      'Klasyczna linia biegnąca eksponowanym filarem z technicznym przejściem przez mały okapik w połowie wysokości.',
    wallPreset: 'limestone_slab',
    createdBy: 'user-kasia',
    createdAt: '2025-04-01T08:00:00.000Z',
  },
  {
    id: 'route-droga-przez-plyte',
    cragId: 'crag-kobylanska',
    name: 'Droga przez Płytę',
    gradePl: 'VI.2',
    gradeFr: '6b+',
    style: 'sport',
    lengthMeters: 18,
    boltsCount: 7,
    rockType: 'Wapień',
    description:
      'Równa, techniczna płyta wymagająca dokładnej pracy nóg na drobnych wapiennych stopniach i otwartych krawądkach.',
    wallPreset: 'limestone_slab',
    createdBy: 'user-kasia',
    createdAt: '2025-04-02T09:15:00.000Z',
  },
  {
    id: 'route-krakowski-desant',
    cragId: 'crag-kobylanska',
    name: 'Krakowski Desant',
    gradePl: 'VI.4',
    gradeFr: '7b+',
    style: 'sport',
    lengthMeters: 20,
    boltsCount: 8,
    rockType: 'Wapień',
    description:
      'Atletyczny pasaż po dwójkach i ostrych krawądkach w lekkim przewieszeniu z dynamicznym strzałem do klamy pod łańcuchem.',
    wallPreset: 'limestone_overhang',
    createdBy: 'user-tomek',
    createdAt: '2025-04-03T10:30:00.000Z',
  },
  {
    id: 'route-rysa-babinskiego',
    cragId: 'crag-podlesice',
    name: 'Rysa Babińskiego',
    gradePl: 'VI.1+',
    gradeFr: '6b',
    style: 'trad',
    lengthMeters: 25,
    boltsCount: 0,
    rockType: 'Wapień',
    description:
      'Piękna, ciągowa rysa o zmiennej szerokości na własnej asekuracji. Doskonałe miejsca na kości i średnie friendy.',
    wallPreset: 'granite_crack',
    createdBy: 'user-piotr',
    createdAt: '2025-04-04T11:00:00.000Z',
  },
  {
    id: 'route-plyta-slonca',
    cragId: 'crag-podlesice',
    name: 'Płyta Słońca',
    gradePl: 'VI.2+',
    gradeFr: '6c',
    style: 'sport',
    lengthMeters: 24,
    boltsCount: 9,
    rockType: 'Wapień',
    description:
      'Długa wytrzymałościowa wspinaczka w słonecznym pionie z kruksowym sięgnięciem do płytkiej dziurki przy szóstej wpince.',
    wallPreset: 'limestone_slab',
    createdBy: 'user-tomek',
    createdAt: '2025-04-05T12:00:00.000Z',
  },
  {
    id: 'route-biala-dama',
    cragId: 'crag-podlesice',
    name: 'Biała Dama',
    gradePl: 'VI.4+',
    gradeFr: '7c',
    style: 'sport',
    lengthMeters: 22,
    boltsCount: 9,
    rockType: 'Wapień',
    description:
      'Wymagająca, techniczno-siłowa linia w białym wapieniu z serią dalekich ruchów po małych krawądkach i wysokim podhaczeniem pięty.',
    wallPreset: 'limestone_overhang',
    createdBy: 'user-tomek',
    createdAt: '2025-04-06T13:15:00.000Z',
  },
  {
    id: 'route-komin-pokutnikow',
    cragId: 'crag-rzedkowice',
    name: 'Komin Pokutników',
    gradePl: 'VI.1',
    gradeFr: '6a+',
    style: 'trad',
    lengthMeters: 26,
    boltsCount: 2,
    rockType: 'Wapień',
    description:
      'Klasyczny komin z zacięciem i zapieraczką. Wymaga dobrego ustawienia ciała i osadzania własnych przelotów w głębi formacji.',
    wallPreset: 'granite_crack',
    createdBy: 'user-piotr',
    createdAt: '2025-04-07T08:45:00.000Z',
  },
  {
    id: 'route-lewy-okap',
    cragId: 'crag-rzedkowice',
    name: 'Lewy Okap',
    gradePl: 'VI.3',
    gradeFr: '7a',
    style: 'sport',
    lengthMeters: 19,
    boltsCount: 7,
    rockType: 'Wapień',
    description:
      'Mocne przewieszenie przez wyraźny dach z dobrymi klamami na wyjściu i kluczowym podhaczeniem palców przy przełamaniu.',
    wallPreset: 'limestone_overhang',
    createdBy: 'user-kasia',
    createdAt: '2025-04-08T10:00:00.000Z',
  },
  {
    id: 'route-krolowa-rzedkowic',
    cragId: 'crag-rzedkowice',
    name: 'Królowa Rzędkowic',
    gradePl: 'VI.5',
    gradeFr: '8a',
    style: 'sport',
    lengthMeters: 21,
    boltsCount: 8,
    rockType: 'Wapień',
    description:
      'Kultowy ekstrem wytrzymałościowo-siłowy. Ciąg trudnych ruchów po małych dziurkach i odciągach bez wyraźnego miejsca na rest.',
    wallPreset: 'limestone_overhang',
    createdBy: 'user-tomek',
    createdAt: '2025-04-09T14:00:00.000Z',
  },
  {
    id: 'route-rysa-gorczyca',
    cragId: 'crag-sokoliki',
    name: 'Rysa Gorczyca',
    gradePl: 'VI.2',
    gradeFr: '6b+',
    style: 'trad',
    lengthMeters: 28,
    boltsCount: 1,
    rockType: 'Granit',
    description:
      'Granitowa rysa na dłonie i palce w szorstkiej skale. Klasyk Sokolików nagradzający pewne klinowanie i dobrą psychę.',
    wallPreset: 'granite_crack',
    createdBy: 'user-piotr',
    createdAt: '2025-04-10T09:30:00.000Z',
  },
  {
    id: 'route-sokolikowy-kant',
    cragId: 'crag-sokoliki',
    name: 'Sokolikowy Kant',
    gradePl: 'VI.3+',
    gradeFr: '7a+',
    style: 'sport',
    lengthMeters: 24,
    boltsCount: 9,
    rockType: 'Granit',
    description:
      'Eksponowany granitowy kant ze świetnym tarciem, technicznym przełożeniem nóg na wysokie stopnie i boulderową końcówką.',
    wallPreset: 'granite_crack',
    createdBy: 'user-piotr',
    createdAt: '2025-04-11T11:20:00.000Z',
  },
  {
    id: 'route-zimny-okap',
    cragId: 'crag-zimny-dol',
    name: 'Zimny Okap',
    gradePl: 'VI.3',
    gradeFr: '7A',
    style: 'boulder',
    lengthMeters: 4,
    boltsCount: 0,
    rockType: 'Wapień',
    description:
      'Start z siedzenia w głębokim wapiennym okapie. Kompresja po oblakach, podhaczenie pięty na krawędzi dachu i dynamiczne wyjście.',
    wallPreset: 'limestone_overhang',
    createdBy: 'user-marta',
    createdAt: '2025-04-12T15:00:00.000Z',
  },
  {
    id: 'route-szczelina-wschodu',
    cragId: 'crag-zimny-dol',
    name: 'Szczelina Wschodu',
    gradePl: 'VI.4',
    gradeFr: '7B',
    style: 'boulder',
    lengthMeters: 5,
    boltsCount: 0,
    rockType: 'Wapień',
    description:
      'Siłowy problem w przewieszonej ściance z ostrym ściskiem w połowie i precyzyjnym wyrzutem lewej ręki do dalekiej klamki.',
    wallPreset: 'limestone_overhang',
    createdBy: 'user-marta',
    createdAt: '2025-04-13T16:10:00.000Z',
  },
  {
    id: 'route-piaskowcowy-trawers',
    cragId: 'crag-ciezkowice',
    name: 'Piaskowcowy Trawers',
    gradePl: 'VI.2+',
    gradeFr: '6C+',
    style: 'boulder',
    lengthMeters: 4,
    boltsCount: 0,
    rockType: 'Piaskowiec',
    description:
      'Długi, techniczny trawers po piaskowcowych oblakach z wymagającym utrzymaniem balansu ciała i delikatnym wyjściem na płytę.',
    wallPreset: 'sandstone_boulder',
    createdBy: 'user-marta',
    createdAt: '2025-04-14T12:40:00.000Z',
  },
  {
    id: 'route-czarownica-direct',
    cragId: 'crag-ciezkowice',
    name: 'Czarownica Direct',
    gradePl: 'VI.4+',
    gradeFr: '7C',
    style: 'boulder',
    lengthMeters: 5,
    boltsCount: 0,
    rockType: 'Piaskowiec',
    description:
      'Kultowy, siłowy problem w piaskowcu na wysokim bloku. Seria dalekich ruchów z oblaków i wymagający mantlowy top-out.',
    wallPreset: 'sandstone_boulder',
    createdBy: 'user-marta',
    createdAt: '2025-04-15T13:50:00.000Z',
  },
];

export const SEED_ASCENTS: SeedAscentRecord[] = [
  { id: 'ascent-1', routeId: 'route-filar-pokutnikow', userId: 'user-kasia', style: 'OS', attempts: 1, climbedAt: '2025-05-02', perceivedGrade: 'VI.1', rating: 5, notes: 'Świetna rozgrzewka, czyste prowadzenie od pierwszej próby.', createdAt: '2025-05-02T17:00:00.000Z' },
  { id: 'ascent-2', routeId: 'route-droga-przez-plyte', userId: 'user-kasia', style: 'Flash', attempts: 1, climbedAt: '2025-05-04', perceivedGrade: 'VI.2', rating: 5, notes: 'Beta z wysokim lewym stopniem w kruksie zadziałała idealnie.', createdAt: '2025-05-04T18:10:00.000Z' },
  { id: 'ascent-3', routeId: 'route-lewy-okap', userId: 'user-kasia', style: 'RP', attempts: 4, climbedAt: '2025-05-11', perceivedGrade: 'VI.3', rating: 5, notes: 'Po rozpracowaniu podhaczenia palców na krawędzi okapu poszło płynnie.', createdAt: '2025-05-11T19:00:00.000Z' },
  { id: 'ascent-4', routeId: 'route-plyta-slonca', userId: 'user-kasia', style: 'RP', attempts: 2, climbedAt: '2025-05-18', perceivedGrade: 'VI.2+', rating: 4, notes: 'Kluczowy sięg wymagał maksymalnego dociągnięcia ze stopnia pośredniego.', createdAt: '2025-05-18T17:30:00.000Z' },
  { id: 'ascent-5', routeId: 'route-zimny-okap', userId: 'user-kasia', style: 'RP', attempts: 5, climbedAt: '2025-05-25', perceivedGrade: 'VI.3', rating: 4, notes: 'Mocna sesja boulderowa, świetne tarcie po chłodnym poranku.', createdAt: '2025-05-25T16:40:00.000Z' },
  { id: 'ascent-6', routeId: 'route-krakowski-desant', userId: 'user-tomek', style: 'RP', attempts: 3, climbedAt: '2025-05-03', perceivedGrade: 'VI.4', rating: 5, notes: 'Strzał do klamy siadł za trzecią wstawką, super linia!', createdAt: '2025-05-03T18:00:00.000Z' },
  { id: 'ascent-7', routeId: 'route-biala-dama', userId: 'user-tomek', style: 'RP', attempts: 6, climbedAt: '2025-05-14', perceivedGrade: 'VI.4+', rating: 5, notes: 'Życiówka sezonu na Podlesicach. Klucz to spokojny oddech przed kruksem.', createdAt: '2025-05-14T19:20:00.000Z' },
  { id: 'ascent-8', routeId: 'route-krolowa-rzedkowic', userId: 'user-tomek', style: 'RP', attempts: 9, climbedAt: '2025-06-01', perceivedGrade: 'VI.5', rating: 5, notes: 'Projekt dopięty! Wytrzymałość siłowa w górnej części dała w kość.', createdAt: '2025-06-01T19:45:00.000Z' },
  { id: 'ascent-9', routeId: 'route-plyta-slonca', userId: 'user-tomek', style: 'OS', attempts: 1, climbedAt: '2025-05-09', perceivedGrade: 'VI.2+', rating: 4, notes: 'Bardzo przyjemne, długie wspinanie w dobrym rytmie.', createdAt: '2025-05-09T16:30:00.000Z' },
  { id: 'ascent-10', routeId: 'route-filar-pokutnikow', userId: 'user-tomek', style: 'OS', attempts: 1, climbedAt: '2025-05-01', perceivedGrade: 'VI.1', rating: 4, notes: 'Klasyk na rozgrzewkę, trochę wyślizgane stopnie na dole.', createdAt: '2025-05-01T15:00:00.000Z' },
  { id: 'ascent-11', routeId: 'route-zimny-okap', userId: 'user-marta', style: 'Flash', attempts: 1, climbedAt: '2025-05-05', perceivedGrade: 'VI.3', rating: 5, notes: 'Kompresja siedzi jak przyklejona, świetna linia w Zimnym Dole.', createdAt: '2025-05-05T17:15:00.000Z' },
  { id: 'ascent-12', routeId: 'route-szczelina-wschodu', userId: 'user-marta', style: 'RP', attempts: 4, climbedAt: '2025-05-16', perceivedGrade: 'VI.4', rating: 5, notes: 'Ostry ścisk w połowie wymaga mocnego kciuka i napięcia brzucha.', createdAt: '2025-05-16T18:30:00.000Z' },
  { id: 'ascent-13', routeId: 'route-piaskowcowy-trawers', userId: 'user-marta', style: 'OS', attempts: 1, climbedAt: '2025-05-20', perceivedGrade: 'VI.2+', rating: 5, notes: 'Piaskowiec w Ciężkowicach był idealnie suchy, czysta przyjemność.', createdAt: '2025-05-20T16:50:00.000Z' },
  { id: 'ascent-14', routeId: 'route-czarownica-direct', userId: 'user-marta', style: 'RP', attempts: 7, climbedAt: '2025-06-04', perceivedGrade: 'VI.4+', rating: 5, notes: 'Mantel na wyjściu podnosi ciśnienie, ale ruchy w przewieszeniu rewelacyjne.', createdAt: '2025-06-04T19:10:00.000Z' },
  { id: 'ascent-15', routeId: 'route-rysa-babinskiego', userId: 'user-piotr', style: 'OS', attempts: 1, climbedAt: '2025-05-08', perceivedGrade: 'VI.1+', rating: 5, notes: 'Świetna asekuracja z zielonego i czerwonego frienda, klasyk!', createdAt: '2025-05-08T17:40:00.000Z' },
  { id: 'ascent-16', routeId: 'route-komin-pokutnikow', userId: 'user-piotr', style: 'OS', attempts: 1, climbedAt: '2025-05-12', perceivedGrade: 'VI.1', rating: 4, notes: 'Klasyczny komin z klimatem lat 80., warto wziąć większego cama.', createdAt: '2025-05-12T18:05:00.000Z' },
  { id: 'ascent-17', routeId: 'route-rysa-gorczyca', userId: 'user-piotr', style: 'RP', attempts: 2, climbedAt: '2025-05-22', perceivedGrade: 'VI.2', rating: 5, notes: 'Granit trzyma niesamowicie, czysta praca w klinach na dłonie.', createdAt: '2025-05-22T18:25:00.000Z' },
  { id: 'ascent-18', routeId: 'route-sokolikowy-kant', userId: 'user-piotr', style: 'PP', attempts: 3, climbedAt: '2025-05-29', perceivedGrade: 'VI.3+', rating: 5, notes: 'Ekspozycja na kancie robi wrażenie, klucz to zaufanie tarciowym stopniom.', createdAt: '2025-05-29T19:00:00.000Z' },
];

export const SEED_BETAS: SeedBetaRecord[] = [
  {
    id: 'beta-lewy-okap-kasia',
    routeId: 'route-lewy-okap',
    userId: 'user-kasia',
    title: 'Techniczne przełamanie okapu bez dalekiego strzału',
    summary:
      'Sekwencja sprawdzona przy wzroście 166 cm: kluczowe podhaczenie palców prawej stopy pozwala statycznie sięgnąć krawądki nad dachem.',
    keyTags: ['niższy zasięg', 'podhaczenie palców', 'statycznie'],
    steps: [
      { stepNumber: 1, holdX: 34, holdY: 82, limb: 'LH', holdType: 'klamka', description: 'Ustaw lewą rękę głęboko w klamie pod okapem i wciągnij biodra pod dach.' },
      { stepNumber: 2, holdX: 62, holdY: 74, limb: 'RF', holdType: 'stopień', description: 'Podhacz palce prawej stopy na wyraźnym progu pod okapem, aby ustabilizować wahadło.' },
      { stepNumber: 3, holdX: 56, holdY: 56, limb: 'RH', holdType: 'krawądka', description: 'Sięgnij prawą ręką do ostrej krawądki na samym przełamaniu okapu.' },
      { stepNumber: 4, holdX: 30, holdY: 44, limb: 'LF', holdType: 'stopień', description: 'Przełóż lewą stopę wysoko na krawędź po lewej stronie, dociągając biodro do ściany.' },
      { stepNumber: 5, holdX: 48, holdY: 26, limb: 'LH', holdType: 'klamka', description: 'Statycznie wyjdź lewą ręką do dużej klamy nad okapem i wciągnij się na rest.' },
    ],
    createdAt: '2025-05-12T10:00:00.000Z',
  },
  {
    id: 'beta-lewy-okap-tomek',
    routeId: 'route-lewy-okap',
    userId: 'user-tomek',
    title: 'Szybkie wyjście dynamiczne przez krawędź dachu',
    summary:
      'Wariant dla wyższego zasięgu: omija pośrednią krawądkę i idzie dynamicznie z oblaka prosto do klamy na wyjściu.',
    keyTags: ['wysoki zasięg', 'dynamicznie', 'siłowo'],
    steps: [
      { stepNumber: 1, holdX: 36, holdY: 80, limb: 'LH', holdType: 'klamka', description: 'Chwyć pewnie klamę wyjściową pod okapem z lekko zgiętym łokciem.' },
      { stepNumber: 2, holdX: 60, holdY: 62, limb: 'RH', holdType: 'oblak', description: 'Złap oblak na krawędzi dachu w otwartym chwycie i napnij korpus.' },
      { stepNumber: 3, holdX: 45, holdY: 52, limb: 'BODY', holdType: 'ścisk', description: 'Skręć lewe biodro do ściany, przygotowując dynamiczne wybicie z obu nóg.' },
      { stepNumber: 4, holdX: 48, holdY: 25, limb: 'LH', holdType: 'klamka', description: 'Dynamicznie strzel lewą ręką prosto do klamy wyjściowej nad dachem.' },
    ],
    createdAt: '2025-05-13T12:30:00.000Z',
  },
  {
    id: 'beta-krakowski-desant-tomek',
    routeId: 'route-krakowski-desant',
    userId: 'user-tomek',
    title: 'Sekwencja na dwójki i strzał pod łańcuchem',
    summary:
      'Zaczynamy od dobrej dwójki prawą ręką, przekładamy lewą na odciąg i po wysokim lewym stopniu robimy kontrolowany ruch do klamy.',
    keyTags: ['dziurki', 'dynamicznie', 'mocny korpus'],
    steps: [
      { stepNumber: 1, holdX: 58, holdY: 76, limb: 'RH', holdType: 'dziurka', description: 'Wejdź pewnie palcem wskazującym i środkowym w głęboką dwójkę po prawej.' },
      { stepNumber: 2, holdX: 32, holdY: 62, limb: 'LH', holdType: 'krawądka', description: 'Złap pionowy odciąg lewą ręką i zablokuj ramię w niskiej pozycji.' },
      { stepNumber: 3, holdX: 28, holdY: 50, limb: 'LF', holdType: 'stopień', description: 'Postaw lewą stopę wysoko na gładkim stopniu pod odciągiem.' },
      { stepNumber: 4, holdX: 52, holdY: 22, limb: 'RH', holdType: 'klamka', description: 'Wypchnij się z lewej nogi i strzel prawą ręką w stronę klamy pod stanowiskiem.' },
    ],
    createdAt: '2025-05-04T09:15:00.000Z',
  },
  {
    id: 'beta-zimny-okap-marta',
    routeId: 'route-zimny-okap',
    userId: 'user-marta',
    title: 'Kompresja po oblakach z wysoką piętą na krawędzi',
    summary:
      'Zamiast zrywać nogi w dachu, zahacz prawą piętę wysoko na kancie — wyjście na top robi się całkowicie kontrolowane.',
    keyTags: ['podhaczenie pięty', 'kompresja', 'oblaki'],
    steps: [
      { stepNumber: 1, holdX: 38, holdY: 84, limb: 'LH', holdType: 'oblak', description: 'Start z siedzenia: lewa ręka na niskim oblaku, prawa ściska przeciwległą krawędź.' },
      { stepNumber: 2, holdX: 64, holdY: 70, limb: 'RH', holdType: 'ścisk', description: 'Przełóż prawą rękę na szeroki ścisk w środku okapu i przyciśnij kciukiem.' },
      { stepNumber: 3, holdX: 72, holdY: 48, limb: 'RF', holdType: 'stopień', description: 'Zahacz prawą piętę wysoko na krawędzi dachu, przenosząc ciężar na prawą stronę.' },
      { stepNumber: 4, holdX: 44, holdY: 24, limb: 'LH', holdType: 'klamka', description: 'Wyjdź lewą ręką do klamy na rancie i płynnie przełóż ciało na top.' },
    ],
    createdAt: '2025-05-06T11:00:00.000Z',
  },
  {
    id: 'beta-sokolikowy-kant-piotr',
    routeId: 'route-sokolikowy-kant',
    userId: 'user-piotr',
    title: 'Granitowy kant — praca stóp na tarciu',
    summary:
      'Utrzymaj biodra blisko kantu i nie ciągnij rękami na siłę. Wysoki prawy stopień na tarciu odciąża palce w kluczowym momencie.',
    keyTags: ['tarcie', 'balans', 'wysoki stopień'],
    steps: [
      { stepNumber: 1, holdX: 52, holdY: 78, limb: 'RH', holdType: 'krawądka', description: 'Chwyć ostry granitowy kant prawą ręką w podchwycie na wysokości klatki.' },
      { stepNumber: 2, holdX: 66, holdY: 64, limb: 'RF', holdType: 'stopień', description: 'Ustaw prawą stopę wysoko na tarciowej kryształowej półce na prawej ścianie.' },
      { stepNumber: 3, holdX: 46, holdY: 46, limb: 'BODY', holdType: 'półka', description: 'Przenieś środek ciężkości nad prawą stopę, trzymając biodra przy samej skale.' },
      { stepNumber: 4, holdX: 38, holdY: 28, limb: 'LH', holdType: 'krawądka', description: 'Spokojnie sięgnij lewą ręką do pozytywnej krawądki na lewo od kantu.' },
    ],
    createdAt: '2025-05-30T14:20:00.000Z',
  },
  {
    id: 'beta-droga-przez-plyte-kasia',
    routeId: 'route-droga-przez-plyte',
    userId: 'user-kasia',
    title: 'Płynny patent na płytę bez zrywania pozycji',
    summary:
      'Kluczowe jest zejście ciężarem nisko na lewą nogę przed sięgnięciem małej krawądki po prawej stronie ryski.',
    keyTags: ['płyta', 'praca nóg', 'statycznie'],
    steps: [
      { stepNumber: 1, holdX: 40, holdY: 80, limb: 'LF', holdType: 'stopień', description: 'Stań precyzyjnie czubkiem lewego buta na małym, ale pewnym wapiennym stopniu.' },
      { stepNumber: 2, holdX: 35, holdY: 60, limb: 'LH', holdType: 'krawądka', description: 'Dociąż otwartą krawądkę lewą ręką i obniż łokieć blisko płyty.' },
      { stepNumber: 3, holdX: 62, holdY: 46, limb: 'RH', holdType: 'krawądka', description: 'Przełóż prawą rękę na drobną krawądkę po prawej stronie płytkiej ryski.' },
      { stepNumber: 4, holdX: 48, holdY: 26, limb: 'LH', holdType: 'dziurka', description: 'Wyprostuj nogi i wyjdź lewą ręką do wygodnej dwójki przed stanowiskiem.' },
    ],
    createdAt: '2025-05-05T10:30:00.000Z',
  },
];

export const SEED_VOTES: SeedVoteRecord[] = [
  { betaId: 'beta-lewy-okap-kasia', userId: 'user-tomek' },
  { betaId: 'beta-lewy-okap-kasia', userId: 'user-marta' },
  { betaId: 'beta-lewy-okap-kasia', userId: 'user-piotr' },
  { betaId: 'beta-lewy-okap-tomek', userId: 'user-piotr' },
  { betaId: 'beta-krakowski-desant-tomek', userId: 'user-kasia' },
  { betaId: 'beta-krakowski-desant-tomek', userId: 'user-marta' },
  { betaId: 'beta-zimny-okap-marta', userId: 'user-kasia' },
  { betaId: 'beta-zimny-okap-marta', userId: 'user-tomek' },
  { betaId: 'beta-sokolikowy-kant-piotr', userId: 'user-tomek' },
  { betaId: 'beta-droga-przez-plyte-kasia', userId: 'user-marta' },
];

export const SEED_COMMENTS: SeedCommentRecord[] = [
  {
    id: 'comment-1',
    betaId: 'beta-lewy-okap-kasia',
    userId: 'user-marta',
    body: 'Dzięki za ten patent! Podhaczenie palców w drugim kroku kompletnie odciążyło ręce i droga wreszcie puściła.',
    createdAt: '2025-05-12T16:15:00.000Z',
  },
  {
    id: 'comment-2',
    betaId: 'beta-lewy-okap-kasia',
    userId: 'user-tomek',
    body: 'Nawet przy 181 cm ta wersja jest dużo bardziej oszczędna energetycznie niż mój strzał z oblaka.',
    createdAt: '2025-05-13T13:05:00.000Z',
  },
  {
    id: 'comment-3',
    betaId: 'beta-zimny-okap-marta',
    userId: 'user-kasia',
    body: 'Potwierdzam, wysoka prawa pięta na kancie zmienia ten boulder z siłowego na czystą technikę.',
    createdAt: '2025-05-07T14:35:00.000Z',
  },
  {
    id: 'comment-4',
    betaId: 'beta-sokolikowy-kant-piotr',
    userId: 'user-tomek',
    body: 'W chłodny dzień tarcie na tej kryształowej półce jest niesamowite. Świetny opis!',
    createdAt: '2025-05-31T10:00:00.000Z',
  },
];

export const SEED_PROJECTS: SeedProjectRecord[] = [
  {
    id: 'project-1',
    userId: 'user-kasia',
    routeId: 'route-krakowski-desant',
    status: 'close',
    priority: 1,
    sessionsCount: 4,
    highpointNote: 'Spadłam z ostatniej klamy tuż pod łańcuchem po dobrym przejściu dwójek.',
    targetDate: '2025-07-15',
    createdAt: '2025-05-20T10:00:00.000Z',
    updatedAt: '2025-06-05T18:30:00.000Z',
  },
  {
    id: 'project-2',
    userId: 'user-kasia',
    routeId: 'route-biala-dama',
    status: 'working',
    priority: 1,
    sessionsCount: 2,
    highpointNote: 'Wszystkie ruchy pojedynczo zrobione, trzeba połączyć kruks z wyjściem.',
    targetDate: '2025-08-20',
    createdAt: '2025-05-28T09:00:00.000Z',
    updatedAt: '2025-06-06T17:15:00.000Z',
  },
  {
    id: 'project-3',
    userId: 'user-kasia',
    routeId: 'route-sokolikowy-kant',
    status: 'planned',
    priority: 2,
    sessionsCount: 0,
    highpointNote: 'Planowany wyjazd weekendowy w Sokoliki w lipcu.',
    targetDate: '2025-07-26',
    createdAt: '2025-06-01T12:00:00.000Z',
    updatedAt: '2025-06-01T12:00:00.000Z',
  },
  {
    id: 'project-4',
    userId: 'user-kasia',
    routeId: 'route-lewy-okap',
    status: 'sent',
    priority: 2,
    sessionsCount: 4,
    highpointNote: 'Domknięte czystym RP po dopracowaniu podhaczenia palców.',
    targetDate: '2025-05-15',
    createdAt: '2025-05-01T08:30:00.000Z',
    updatedAt: '2025-05-11T19:05:00.000Z',
  },
  {
    id: 'project-5',
    userId: 'user-tomek',
    routeId: 'route-czarownica-direct',
    status: 'working',
    priority: 2,
    sessionsCount: 3,
    highpointNote: 'Dolne ruchy z oblaków pewne, ćwiczę siłowe wyjście mantlowe.',
    targetDate: '2025-09-10',
    createdAt: '2025-06-02T14:00:00.000Z',
    updatedAt: '2025-06-07T16:40:00.000Z',
  },
  {
    id: 'project-6',
    userId: 'user-marta',
    routeId: 'route-krolowa-rzedkowic',
    status: 'planned',
    priority: 3,
    sessionsCount: 1,
    highpointNote: 'Pierwsza wstawka rozpoznawcza — mocny ciąg wytrzymałościowy.',
    targetDate: null,
    createdAt: '2025-06-03T11:20:00.000Z',
    updatedAt: '2025-06-04T15:00:00.000Z',
  },
];

export const SEED_CONDITIONS: SeedConditionRecord[] = [
  {
    id: 'cond-kobylanska-1',
    cragId: 'crag-kobylanska',
    userId: 'user-kasia',
    rockStatus: 'dry',
    friction: 'great',
    crowdLevel: 'moderate',
    temperatureC: 16,
    notes: 'Suchy wapień od samego rana, lekki wiatr w dolinie i świetne tarcie na płytach.',
    reportedAt: '2025-06-08T08:30:00.000Z',
  },
  {
    id: 'cond-kobylanska-0',
    cragId: 'crag-kobylanska',
    userId: 'user-tomek',
    rockStatus: 'damp',
    friction: 'poor',
    crowdLevel: 'quiet',
    temperatureC: 13,
    notes: 'Po nocnym deszczu dolne chwyty na Filarze jeszcze lekko wilgotne.',
    reportedAt: '2025-06-06T07:45:00.000Z',
  },
  {
    id: 'cond-podlesice-1',
    cragId: 'crag-podlesice',
    userId: 'user-tomek',
    rockStatus: 'dry',
    friction: 'great',
    crowdLevel: 'busy',
    temperatureC: 18,
    notes: 'Góra Zborów całkowicie sucha, w południe sporo zespołów pod klasykami.',
    reportedAt: '2025-06-08T10:15:00.000Z',
  },
  {
    id: 'cond-rzedkowice-1',
    cragId: 'crag-rzedkowice',
    userId: 'user-kasia',
    rockStatus: 'dry',
    friction: 'good',
    crowdLevel: 'moderate',
    temperatureC: 19,
    notes: 'Okiennik i Lewy Okap suche; po 14:00 robi się cieplej na południowych wystawach.',
    reportedAt: '2025-06-07T13:20:00.000Z',
  },
  {
    id: 'cond-sokoliki-1',
    cragId: 'crag-sokoliki',
    userId: 'user-piotr',
    rockStatus: 'dry',
    friction: 'great',
    crowdLevel: 'quiet',
    temperatureC: 14,
    notes: 'Chłodny poranek w Rudawach — granit klei rewelacyjnie, pod Krzywą Turnią niemal pusto.',
    reportedAt: '2025-06-08T09:00:00.000Z',
  },
  {
    id: 'cond-zimny-dol-1',
    cragId: 'crag-zimny-dol',
    userId: 'user-marta',
    rockStatus: 'damp',
    friction: 'good',
    crowdLevel: 'quiet',
    temperatureC: 15,
    notes: 'Górne krawędzie w okapach suche i z dobrym tarciem, dolne wyjścia lekko wilgotne po rosie.',
    reportedAt: '2025-06-07T16:10:00.000Z',
  },
  {
    id: 'cond-ciezkowice-1',
    cragId: 'crag-ciezkowice',
    userId: 'user-marta',
    rockStatus: 'wet',
    friction: 'poor',
    crowdLevel: 'quiet',
    temperatureC: 17,
    notes: 'Po wczorajszej burzy piaskowiec wciąż nasiąknięty — prosimy wstrzymać się ze wspinaniem do przeschnięcia!',
    reportedAt: '2025-06-07T18:00:00.000Z',
  },
];

export const SEED_TRIPS: SeedTripRecord[] = [
  {
    id: 'trip-kobylanska-weekend',
    cragId: 'crag-kobylanska',
    hostUserId: 'user-kasia',
    title: 'Poranny wspin sportowy w Kobylańskiej',
    tripDate: '2025-07-12',
    meetingTime: '07:30',
    departureCity: 'Kraków',
    spotsTotal: 4,
    minGradePl: 'VI',
    maxGradePl: 'VI.3',
    style: 'sport',
    gearNotes: 'Lina 70m, 14 ekspresów, kask i zestaw stanowiskowy.',
    description:
      'Wyruszamy wcześnie z Krakowa (Bronowice), żeby złapać cień i dobre tarcie na Filarze Pokutników oraz Płycie.',
    status: 'open',
    createdAt: '2025-06-08T11:00:00.000Z',
  },
  {
    id: 'trip-ciezkowice-boulders',
    cragId: 'crag-ciezkowice',
    hostUserId: 'user-marta',
    title: 'Piaskowcowa sesja boulderowa w Ciężkowicach',
    tripDate: '2025-07-19',
    meetingTime: '08:00',
    departureCity: 'Tarnów / Kraków',
    spotsTotal: 4,
    minGradePl: 'VI.1',
    maxGradePl: 'VI.4+',
    style: 'boulder',
    gearNotes: 'Crashpady (mamy już 3), szczotki, magnezja w płynie.',
    description:
      'Całodniowy wypad na piaskowcowe bloki w rezerwacie i okolicznych sektorach. Chętnie podrzucę 2 osoby z Tarnowa lub po trasie z Krakowa.',
    status: 'open',
    createdAt: '2025-06-08T12:30:00.000Z',
  },
  {
    id: 'trip-sokoliki-trad',
    cragId: 'crag-sokoliki',
    hostUserId: 'user-piotr',
    title: 'Granitowe rysy i kanty — weekend w Sokolikach',
    tripDate: '2025-07-26',
    meetingTime: '07:00',
    departureCity: 'Wrocław',
    spotsTotal: 3,
    minGradePl: 'V+',
    maxGradePl: 'VI.3+',
    style: 'mixed',
    gearNotes: 'Pełny set friendów 0.3–3, kości, lina połówkowa 60m, taśmy.',
    description:
      'Planujemy połączyć klasyki tradowe (Rysa Gorczyca) ze sportowymi kantami na Krzywej Turni. Wymagana umiejętność asekuracji dolnej.',
    status: 'open',
    createdAt: '2025-06-08T14:00:00.000Z',
  },
  {
    id: 'trip-podlesice-sport',
    cragId: 'crag-podlesice',
    hostUserId: 'user-tomek',
    title: 'Szybkie popołudniowe wstawki na Górze Zborów',
    tripDate: '2025-07-15',
    meetingTime: '15:30',
    departureCity: 'Katowice',
    spotsTotal: 2,
    minGradePl: 'VI.2',
    maxGradePl: 'VI.4+',
    style: 'sport',
    gearNotes: 'Lina 60m, 12 ekspresów, przyrząd półautomatyczny.',
    description:
      'Wyjazd po pracy z Katowic na 3–4 godziny wspinania pod projekty na Białej Damie i Płycie Słońca.',
    status: 'full',
    createdAt: '2025-06-08T15:15:00.000Z',
  },
];

export const SEED_TRIP_PARTICIPANTS: SeedTripParticipantRecord[] = [
  { id: 'tp-1', tripId: 'trip-kobylanska-weekend', userId: 'user-kasia', role: 'host', gearBringing: 'Lina 70m, 14 ekspresów', joinedAt: '2025-06-08T11:00:00.000Z' },
  { id: 'tp-2', tripId: 'trip-kobylanska-weekend', userId: 'user-tomek', role: 'climber', gearBringing: '10 ekspresów, zestaw zjazdowy', joinedAt: '2025-06-08T12:15:00.000Z' },
  { id: 'tp-3', tripId: 'trip-ciezkowice-boulders', userId: 'user-marta', role: 'host', gearBringing: '2 crashpady, szczotki', joinedAt: '2025-06-08T12:30:00.000Z' },
  { id: 'tp-4', tripId: 'trip-ciezkowice-boulders', userId: 'user-kasia', role: 'climber', gearBringing: '1 crashpad, termos z kawą', joinedAt: '2025-06-08T13:10:00.000Z' },
  { id: 'tp-5', tripId: 'trip-sokoliki-trad', userId: 'user-piotr', role: 'host', gearBringing: 'Set friendów 0.3–3, kości, lina połówkowa 60m', joinedAt: '2025-06-08T14:00:00.000Z' },
  { id: 'tp-6', tripId: 'trip-sokoliki-trad', userId: 'user-tomek', role: 'climber', gearBringing: 'Taśmy 120cm, 8 ekspresów, kask', joinedAt: '2025-06-08T14:45:00.000Z' },
  { id: 'tp-7', tripId: 'trip-podlesice-sport', userId: 'user-tomek', role: 'host', gearBringing: 'Lina 60m, 12 ekspresów', joinedAt: '2025-06-08T15:15:00.000Z' },
  { id: 'tp-8', tripId: 'trip-podlesice-sport', userId: 'user-piotr', role: 'climber', gearBringing: 'Grigri, 8 ekspresów, lina zapasowa', joinedAt: '2025-06-08T16:00:00.000Z' },
];
