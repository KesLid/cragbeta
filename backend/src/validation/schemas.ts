import { z } from 'zod';

export const routeStyleEnum = z.enum(['sport', 'boulder', 'trad']);
export const ascentStyleEnum = z.enum(['OS', 'Flash', 'RP', 'PP', 'TR']);
export const limbEnum = z.enum(['LH', 'RH', 'LF', 'RF', 'BODY']);
export const projectStatusEnum = z.enum(['planned', 'working', 'close', 'sent']);
export const rockStatusEnum = z.enum(['dry', 'damp', 'wet', 'icy']);
export const frictionLevelEnum = z.enum(['great', 'good', 'poor']);
export const crowdLevelEnum = z.enum(['quiet', 'moderate', 'busy']);
export const tripStyleEnum = z.enum(['sport', 'boulder', 'trad', 'mixed']);
export const tripStatusEnum = z.enum(['open', 'full', 'completed', 'cancelled']);

const projectPrioritySchema = z.coerce
  .number()
  .int('Priorytet musi być liczbą całkowitą (1, 2 lub 3).')
  .refine((value): value is 1 | 2 | 3 => value === 1 || value === 2 || value === 3, {
    message: 'Priorytet musi wynosić 1 (Wysoki), 2 (Średni) lub 3 (Niski).',
  });

const nullableTargetDateSchema = z
  .union([
    z
      .string()
      .trim()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Data docelowa musi mieć format YYYY-MM-DD.'),
    z.literal(''),
    z.null(),
  ])
  .transform((value) => (value === '' ? null : value));

export const registerSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'Nazwa użytkownika musi mieć co najmniej 3 znaki.')
    .max(32, 'Nazwa użytkownika może mieć maksymalnie 32 znaki.')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Nazwa użytkownika może zawierać tylko litery, cyfry, _ oraz -.'),
  password: z
    .string()
    .min(6, 'Hasło musi mieć co najmniej 6 znaków.')
    .max(100, 'Hasło jest zbyt długie.'),
  displayName: z
    .string()
    .trim()
    .min(2, 'Wyświetlana nazwa musi mieć co najmniej 2 znaki.')
    .max(80, 'Wyświetlana nazwa może mieć maksymalnie 80 znaków.'),
  homeCrag: z.string().trim().max(100).optional().default(''),
  heightCm: z.coerce.number().int().min(100).max(240).optional().default(175),
  apeIndexCm: z.coerce.number().int().min(-30).max(30).optional().default(0),
  avatarColor: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, 'Nieprawidłowy format koloru HEX.')
    .optional()
    .default('#C85A32'),
  bio: z.string().trim().max(500).optional().default(''),
});

export const loginSchema = z.object({
  username: z.string().trim().min(1, 'Podaj nazwę użytkownika.'),
  password: z.string().min(1, 'Podaj hasło.'),
});

export const routeQuerySchema = z.object({
  cragId: z.string().trim().min(1).optional(),
  style: routeStyleEnum.optional(),
  search: z.string().trim().max(100).optional(),
});

export const createRouteSchema = z.object({
  cragId: z.string().trim().min(1, 'Wybierz rejon wspinaczkowy.'),
  name: z
    .string()
    .trim()
    .min(2, 'Nazwa drogi musi mieć co najmniej 2 znaki.')
    .max(120, 'Nazwa drogi może mieć maksymalnie 120 znaków.'),
  gradePl: z.string().trim().min(1, 'Podaj wycenę w skali Kurtyki.').max(16),
  gradeFr: z.string().trim().min(1, 'Podaj wycenę francuską/Font.').max(16),
  style: routeStyleEnum,
  lengthMeters: z.coerce.number().int().min(1).max(1000),
  boltsCount: z.coerce.number().int().min(0).max(100).optional().default(0),
  rockType: z.string().trim().min(1, 'Podaj rodzaj skały.').max(60),
  description: z
    .string()
    .trim()
    .min(5, 'Opis drogi musi mieć co najmniej 5 znaków.')
    .max(2000),
  wallPreset: z.string().trim().min(1).max(60).optional().default('limestone_overhang'),
});

export const ascentQuerySchema = z.object({
  userId: z.string().trim().min(1).optional(),
  routeId: z.string().trim().min(1).optional(),
});

export const createAscentSchema = z.object({
  routeId: z.string().trim().min(1, 'Wybierz drogę.'),
  style: ascentStyleEnum,
  attempts: z.coerce.number().int().min(1).max(500).optional().default(1),
  climbedAt: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Data przejścia musi mieć format YYYY-MM-DD.'),
  perceivedGrade: z.string().trim().min(1, 'Podaj odczuwalną wycenę.').max(16),
  rating: z.coerce.number().int().min(1, 'Ocena musi wynosić od 1 do 5.').max(5, 'Ocena musi wynosić od 1 do 5.'),
  notes: z.string().trim().max(2000).optional().default(''),
});

export const betaStepSchema = z.object({
  stepNumber: z.coerce.number().int().min(1),
  holdX: z.coerce.number().min(0, 'holdX musi być w przedziale 0–100.').max(100, 'holdX musi być w przedziale 0–100.'),
  holdY: z.coerce.number().min(0, 'holdY musi być w przedziale 0–100.').max(100, 'holdY musi być w przedziale 0–100.'),
  limb: limbEnum,
  holdType: z.string().trim().min(1, 'Podaj typ chwytu.').max(40),
  description: z.string().trim().min(2, 'Opis ruchu musi mieć co najmniej 2 znaki.').max(500),
});

export const createBetaSchema = z.object({
  title: z.string().trim().min(3, 'Tytuł bety musi mieć co najmniej 3 znaki.').max(140),
  summary: z.string().trim().min(5, 'Podsumowanie musi mieć co najmniej 5 znaków.').max(2000),
  keyTags: z.array(z.string().trim().min(1).max(40)).max(10).optional().default([]),
  steps: z.array(betaStepSchema).min(1, 'Dodaj co najmniej jeden krok na schemacie ściany.').max(30),
});

export const createCommentSchema = z.object({
  body: z.string().trim().min(1, 'Treść komentarza nie może być pusta.').max(1500),
});

export const projectQuerySchema = z.object({
  userId: z.string().trim().min(1).optional(),
  status: projectStatusEnum.optional(),
});

export const createProjectSchema = z.object({
  routeId: z.string().trim().min(1, 'Wybierz drogę do projektu.'),
  status: projectStatusEnum.optional().default('planned'),
  priority: projectPrioritySchema.optional().default(2),
  sessionsCount: z.coerce
    .number()
    .int()
    .min(0, 'Liczba sesji nie może być ujemna.')
    .max(1000)
    .optional()
    .default(0),
  highpointNote: z.string().trim().max(1000).optional().default(''),
  targetDate: nullableTargetDateSchema.optional().default(null),
});

export const updateProjectSchema = z
  .object({
    status: projectStatusEnum.optional(),
    priority: projectPrioritySchema.optional(),
    sessionsCount: z.coerce
      .number()
      .int()
      .min(0, 'Liczba sesji nie może być ujemna.')
      .max(1000)
      .optional(),
    highpointNote: z.string().trim().max(1000).optional(),
    targetDate: nullableTargetDateSchema.optional(),
  })
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: 'Podaj co najmniej jedno pole do aktualizacji projektu.',
  });

export const conditionQuerySchema = z.object({
  cragId: z.string().trim().min(1).optional(),
});

export const createConditionSchema = z.object({
  rockStatus: rockStatusEnum,
  friction: frictionLevelEnum,
  crowdLevel: crowdLevelEnum,
  temperatureC: z.coerce
    .number()
    .int('Temperatura musi być liczbą całkowitą w °C.')
    .min(-30, 'Temperatura musi mieścić się w przedziale od -30 do 50 °C.')
    .max(50, 'Temperatura musi mieścić się w przedziale od -30 do 50 °C.'),
  notes: z.string().trim().max(1000).optional().default(''),
});

export const tripQuerySchema = z.object({
  cragId: z.string().trim().min(1).optional(),
  style: tripStyleEnum.optional(),
  status: tripStatusEnum.optional(),
});

export const createTripSchema = z.object({
  cragId: z.string().trim().min(1, 'Wybierz rejon wspinaczkowy.'),
  title: z
    .string()
    .trim()
    .min(3, 'Tytuł wypadu musi mieć co najmniej 3 znaki.')
    .max(140, 'Tytuł wypadu może mieć maksymalnie 140 znaków.'),
  tripDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Data wypadu musi mieć format YYYY-MM-DD.'),
  meetingTime: z
    .string()
    .trim()
    .regex(/^\d{2}:\d{2}$/, 'Godzina spotkania musi mieć format HH:MM.')
    .optional()
    .default('08:00'),
  departureCity: z
    .string()
    .trim()
    .min(2, 'Podaj miasto wyjazdu.')
    .max(80, 'Nazwa miasta wyjazdu jest zbyt długa.'),
  spotsTotal: z.coerce
    .number()
    .int('Liczba miejsc musi być liczbą całkowitą.')
    .min(2, 'Wypad musi mieć co najmniej 2 miejsca.')
    .max(12, 'Wypad może mieć maksymalnie 12 miejsc.'),
  minGradePl: z.string().trim().min(1).max(16).optional().default('V'),
  maxGradePl: z.string().trim().min(1).max(16).optional().default('VI.3'),
  style: tripStyleEnum,
  gearNotes: z.string().trim().max(1000).optional().default(''),
  description: z.string().trim().max(2000).optional().default(''),
  hostGearBringing: z.string().trim().max(300).optional().default(''),
});

export const joinTripSchema = z.object({
  gearBringing: z.string().trim().max(300).optional().default(''),
});

export type RegisterPayload = z.infer<typeof registerSchema>;
export type LoginPayload = z.infer<typeof loginSchema>;
export type CreateRoutePayload = z.infer<typeof createRouteSchema>;
export type CreateAscentPayload = z.infer<typeof createAscentSchema>;
export type CreateBetaPayload = z.infer<typeof createBetaSchema>;
export type CreateCommentPayload = z.infer<typeof createCommentSchema>;
export type CreateProjectPayload = z.infer<typeof createProjectSchema>;
export type UpdateProjectPayload = z.infer<typeof updateProjectSchema>;
export type CreateConditionPayload = z.infer<typeof createConditionSchema>;
export type CreateTripPayload = z.infer<typeof createTripSchema>;
export type JoinTripPayload = z.infer<typeof joinTripSchema>;
