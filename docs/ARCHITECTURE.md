# Architektura systemu CragBeta

Dokument opisuje architekturę techniczną platformy **CragBeta** — aplikacji webowej dla społeczności wspinaczkowej umożliwiającej katalogowanie polskich dróg i boulderów, tworzenie interaktywnych opisów patentów (*bety*) na schemacie ściany, prowadzenie dziennika przejść z piramidą trudności oraz wymianę komentarzy i głosów.

---

## 1. Przegląd architektury (Dual-Mode)

CragBeta została zaprojektowana w architekturze **dwutrybowej (Dual-Mode)**, co pozwala na uruchamianie tego samego interfejsu klienckiego w dwóch wariantach bez zmian w komponentach UI:

1. **Tryb Full-Stack (PostgreSQL + Express REST API)** — aktywowany, gdy ustawiona jest zmienna środowiskowa `VITE_API_URL`. Frontend komunikuje się przez HTTP/JSON z warstwą REST API w Node.js/Express, która korzysta z wzorca repozytorium (`PgRepository`) i bazy danych PostgreSQL 16 (bindowanej lokalnie wyłącznie na `127.0.0.1`).
2. **Tryb Live Demo (Statyczny SPA na GitHub Pages)** — tryb domyślny, gdy `VITE_API_URL` nie jest ustawione. Klient API (`frontend/src/api/client.ts`) kieruje wszystkie operacje CRUD do lokalnego magazynu `DemoStore` opartego o `localStorage`, wstępnie zasilonego autentycznymi danymi polskich rejonów wspinaczkowych. Dzięki temu aplikacja działa w 100% statycznie w przeglądarce bez konieczności wystawiania serwerów lub tuneli sieciowych.

```mermaid
flowchart TD
    User["Użytkownik (Przeglądarka)"] --> UI["React + TypeScript SPA (Vite)"]
    UI --> Client["Klient API (frontend/src/api/client.ts)"]

    Client -->|"VITE_API_URL brak (GitHub Pages)"| DemoStore["DemoStore (localStorage + seed PL)"]
    DemoStore --> BrowserStorage[("Przeglądarka: localStorage")]

    Client -->|"VITE_API_URL ustawione (Full-Stack)"| Express["Express REST API (127.0.0.1)"]
    Express --> Middleware["Middleware: Helmet, CORS, Zod, JWT Auth"]
    Middleware --> Services["Warstwa usług domenowych (Services)"]
    Services --> RepoIface["Interfejs repozytorium (CragBetaRepository)"]

    RepoIface -->|"Produkcja / Docker"| PgRepo["PgRepository (SQL parametryzowany $1..$n)"]
    RepoIface -->|"Testy Vitest + Supertest"| MemRepo["MemoryRepository (In-Memory)"]

    PgRepo --> PG[("PostgreSQL 16 (127.0.0.1:5432)")]
```

---

## 2. Model bazy danych (PostgreSQL ERD)

Schemat relacyjny (`database/schema.sql`, rozwijany także poprzez migracje w `database/migrations/`: `002_projects_and_conditions.sql`, `003_trips_and_participants.sql`) jest znormalizowany i wymusza integralność danych na poziomie bazy poprzez:

- klucze główne (`UUID` / `TEXT`),
- klucze obce z kaskadowym usuwaniem (`ON DELETE CASCADE`),
- ograniczenia `CHECK` dla ocen (`rating BETWEEN 1 AND 5`), znormalizowanych współrzędnych chwytów (`hold_x`, `hold_y` w przedziale `0..100`), typów dróg (`sport`, `boulder`, `trad`), stylów przejść (`OS`, `Flash`, `RP`, `PP`, `TR`), kończyn (`LH`, `RH`, `LF`, `RF`, `BODY`), statusów i priorytetów projektów (`planned`/`working`/`close`/`sent`, `priority BETWEEN 1 AND 3`, `sessions_count >= 0`), raportów warunków w skałach (`rock_status`, `friction`, `crowd_level`, `temperature_c BETWEEN -30 AND 50`) oraz wypadów w skały (`spots_total BETWEEN 2 AND 12`, `style IN ('sport','boulder','trad','mixed')`, `status IN ('open','full','completed','cancelled')`, `role IN ('host','climber')`),
- ograniczenia unikalności `UNIQUE (beta_id, user_id)` w tabeli `beta_votes`, `UNIQUE (user_id, route_id)` w tabeli `user_projects` oraz `UNIQUE (trip_id, user_id)` w tabeli `trip_participants`,
- indeksy na najczęściej filtrowanych kolumnach (`routes.crag_id`, `routes.style`, `ascents.user_id`, `ascents.route_id`, `beta_guides.route_id`, `beta_steps.beta_id`, `comments.beta_id`, `user_projects.user_id`, `crag_conditions(crag_id, reported_at DESC)`, `idx_climbing_trips_crag_date`, `idx_climbing_trips_status_date`, `idx_trip_participants_trip_id`).

```mermaid
erDiagram
    users ||--o{ routes : "tworzy (created_by)"
    users ||--o{ ascents : "loguje"
    users ||--o{ beta_guides : "publikuje"
    users ||--o{ beta_votes : "glosuje"
    users ||--o{ comments : "komentuje"
    users ||--o{ user_projects : "sledzi projekty"
    users ||--o{ crag_conditions : "zglasza warunki"
    users ||--o{ climbing_trips : "organizuje (host_user_id)"
    users ||--o{ trip_participants : "bierze udzial"

    crags ||--o{ routes : "zawiera"
    crags ||--o{ crag_conditions : "posiada raporty"
    crags ||--o{ climbing_trips : "cel wypadu"

    routes ||--o{ ascents : "posiada przejscia"
    routes ||--o{ beta_guides : "posiada bety"
    routes ||--o{ user_projects : "jest projektem"

    beta_guides ||--o{ beta_steps : "sklada sie z krokow"
    beta_guides ||--o{ beta_votes : "otrzymuje glosy"
    beta_guides ||--o{ comments : "posiada komentarze"

    climbing_trips ||--o{ trip_participants : "posiada uczestnikow"

    users {
        text id PK
        text username UK
        text display_name
        text password_hash
        text home_crag
        int height_cm
        int ape_index_cm
        text avatar_color
        text bio
        timestamptz created_at
    }

    crags {
        text id PK
        text name
        text region
        text rock_type
        int approach_minutes
        text description
    }

    routes {
        text id PK
        text crag_id FK
        text name
        text grade_pl
        text grade_fr
        text style "sport | boulder | trad"
        int length_meters
        int bolts_count
        text rock_type
        text description
        text wall_preset
        text created_by FK
        timestamptz created_at
    }

    ascents {
        text id PK
        text route_id FK
        text user_id FK
        text style "OS | Flash | RP | PP | TR"
        int attempts
        date climbed_at
        text perceived_grade
        int rating "1..5"
        text notes
        timestamptz created_at
    }

    beta_guides {
        text id PK
        text route_id FK
        text user_id FK
        text title
        text summary
        text_array key_tags
        timestamptz created_at
    }

    beta_steps {
        text id PK
        text beta_id FK
        int step_number
        numeric hold_x "0..100"
        numeric hold_y "0..100"
        text limb "LH | RH | LF | RF | BODY"
        text hold_type
        text description
    }

    beta_votes {
        text id PK
        text beta_id FK
        text user_id FK
        timestamptz created_at
    }

    comments {
        text id PK
        text beta_id FK
        text user_id FK
        text body
        timestamptz created_at
    }

    user_projects {
        text id PK
        text user_id FK
        text route_id FK
        text status "planned | working | close | sent"
        int priority "1..3"
        int sessions_count ">= 0"
        text highpoint_note
        date target_date
        timestamptz created_at
        timestamptz updated_at
    }

    crag_conditions {
        text id PK
        text crag_id FK
        text user_id FK
        text rock_status "dry | damp | wet | icy"
        text friction "great | good | poor"
        text crowd_level "quiet | moderate | busy"
        int temperature_c "-30..50"
        text notes
        timestamptz reported_at
    }

    climbing_trips {
        text id PK
        text crag_id FK
        text host_user_id FK
        text title
        date trip_date
        text meeting_time
        text departure_city
        int spots_total "2..12"
        text min_grade_pl
        text max_grade_pl
        text style "sport | boulder | trad | mixed"
        text gear_notes
        text description
        text status "open | full | completed | cancelled"
        timestamptz created_at
    }

    trip_participants {
        text id PK
        text trip_id FK
        text user_id FK
        text role "host | climber"
        text gear_bringing
        timestamptz joined_at
    }
```

### Kontrakt słowników domenowych (Frontend ↔ Backend ↔ DB)

| Domena | Dozwolone wartości | Zastosowanie |
|---|---|---|
| `Route.style` | `sport`, `boulder`, `trad` | Typ drogi / problemu wspinaczkowego |
| `Ascent.style` | `OS`, `Flash`, `RP`, `PP`, `TR` | Styl przejścia (On-Sight, Flash, Redpoint, Pinkpoint, Top-Rope) |
| `BetaStep.limb` | `LH`, `RH`, `LF`, `RF`, `BODY` | Kończyna / pozycja ciała na schemacie `TopoWall` |
| `BetaStep.holdX`, `holdY` | `0` – `100` | Znormalizowane współrzędne procentowe na ścianie SVG |
| `Ascent.rating` | `1` – `5` | Ocena jakości drogi (gwiazdki) |
| `UserProject.status` | `planned`, `working`, `close`, `sent` | Etap realizacji projektu (*Do spróbowania*, *W trakcie*, *Blisko*, *Zrobione*) |
| `UserProject.priority` | `1`, `2`, `3` | Priorytet projektu (`1` Wysoki, `2` Średni, `3` Niski) |
| `CragCondition.rockStatus` | `dry`, `damp`, `wet`, `icy` | Stan skały (*Sucho*, *Wilgotno*, *Mokro*, *Oblodzone*) |
| `CragCondition.friction` | `great`, `good`, `poor` | Poziom tarcia (*Świetne*, *Dobre*, *Słabe*) |
| `CragCondition.crowdLevel` | `quiet`, `moderate`, `busy` | Ruch w rejonie (*Pusto*, *Umiarkowanie*, *Tłoczno*) |
| `CragCondition.temperatureC` | `-30` – `50` | Temperatura powietrza w °C |
| `TripStyle` (`ClimbingTrip.style`) | `sport`, `boulder`, `trad`, `mixed` | Charakter wypadu (*Sport*, *Boulder*, *Trad*, *Mix*) |
| `TripStatus` (`ClimbingTrip.status`) | `open`, `full`, `completed`, `cancelled` | Status wypadu (*Otwarty*, *Komplet*, *Zakończony*, *Odwołany*) |
| `TripParticipantRole` (`TripParticipant.role`) | `host`, `climber` | Rola uczestnika w wypadzie (`host` organizator, `climber` uczestnik) |
| `ClimbingTrip.spotsTotal` | `2` – `12` | Łączny limit miejsc na wypadzie (wliczając organizatora) |

---

## 3. Specyfikacja REST API

Wszystkie endpointy backendu udostępniane są pod prefiksem `/api` w formacie JSON. Endpointy wymagające uwierzytelnienia oczekują nagłówka `Authorization: Bearer <JWT>`.

| Metoda | Endpoint | Autoryzacja | Parametry / Payload | Odpowiedź / Opis |
|---|---|---|---|---|
| `GET` | `/api/health` | Publiczny | — | Status usługi (`200 OK`) i informacje diagnostyczne |
| `POST` | `/api/auth/register` | Publiczny | `{ username, password, displayName, homeCrag?, heightCm?, apeIndexCm?, bio? }` | Rejestracja wspinacza (hash bcrypt) i zwrot `{ token, user }` (`201`) |
| `POST` | `/api/auth/login` | Publiczny | `{ username, password }` | Logowanie i zwrot `{ token, user }` (`200`) lub `401` |
| `GET` | `/api/auth/me` | Bearer JWT | — | Profil aktualnie zalogowanego użytkownika (`User`) |
| `GET` | `/api/crags` | Publiczny | — | Lista polskich rejonów wspinaczkowych (`Crag[]`) |
| `GET` | `/api/routes` | Publiczny | Query: `cragId?`, `style?`, `search?` | Lista dróg z zagregowanymi metrykami (`avgRating`, `ascentsCount`, `betaCount`) |
| `GET` | `/api/routes/:id` | Publiczny | Param: `id` | Szczegóły pojedynczej drogi (`Route`) lub `404` |
| `POST` | `/api/routes` | Bearer JWT | `{ cragId, name, gradePl, gradeFr, style, lengthMeters?, boltsCount?, rockType?, description?, wallPreset? }` | Dodanie nowej drogi do katalogu (`201`) |
| `GET` | `/api/ascents` | Publiczny | Query: `userId?`, `routeId?` | Lista zalogowanych przejść (`Ascent[]`) |
| `POST` | `/api/ascents` | Bearer JWT | `{ routeId, style, attempts, climbedAt, perceivedGrade?, rating?, notes? }` | Zalogowanie przejścia w dzienniku (`201`) |
| `DELETE` | `/api/ascents/:id` | Bearer JWT (właściciel) | Param: `id` | Usunięcie własnego wpisu z dziennika (`200`/`204`), `403`/`404` dla cudzych lub nieistniejących |
| `GET` | `/api/routes/:id/betas` | Publiczny / opcjonalny JWT | Param: `id` | Lista przewodników beta (`BetaGuide[]` z krokami `BetaStep[]`, liczbą głosów i flagą `userHasVoted`) |
| `POST` | `/api/routes/:id/betas` | Bearer JWT | `{ title, summary, keyTags, steps: BetaStep[] }` | Publikacja nowej bety wraz z krokami na schemacie ściany (`201`) |
| `POST` | `/api/betas/:betaId/vote` | Bearer JWT | Param: `betaId` | Przełączenie głosu (upvote toggle) na wybraną betę — zwraca zaktualizowany obiekt `BetaGuide` (w tym `votesCount` i `userHasVoted`) |
| `GET` | `/api/betas/:betaId/comments` | Publiczny | Param: `betaId` | Lista komentarzy pod wybraną betą (`Comment[]`) |
| `POST` | `/api/betas/:betaId/comments` | Bearer JWT | `{ body }` | Dodanie komentarza do bety (`201`) |
| `GET` | `/api/stats/user/:userId` | Publiczny | Param: `userId` | Statystyki wspinacza: piramida przejść (grade pyramid), rozkład stylów, liczba przejść, najtrudniejsza droga |
| `GET` | `/api/projects` | Publiczny | Query: `userId?`, `status?` | Lista projektów wspinaczkowych (`UserProject[]`) |
| `POST` | `/api/projects` | Bearer JWT | `{ routeId, status?, priority?, sessionsCount?, highpointNote?, targetDate? }` | Dodanie drogi do listy projektów (`201`), `409 Conflict` dla duplikatu `(userId, routeId)` |
| `PATCH` | `/api/projects/:id` | Bearer JWT (właściciel) | Param: `id`, Body: `{ status?, priority?, sessionsCount?, highpointNote?, targetDate? }` | Aktualizacja projektu (`200`), `403`/`404` dla cudzych lub nieistniejących |
| `DELETE` | `/api/projects/:id` | Bearer JWT (właściciel) | Param: `id` | Usunięcie projektu z listy (`200`/`204`), `403`/`404` dla cudzych lub nieistniejących |
| `GET` | `/api/conditions` | Publiczny | Query: `cragId?` | Lista raportów warunków w skałach (`CragCondition[]`, od najnowszych) |
| `GET` | `/api/crags/:cragId/conditions` | Publiczny | Param: `cragId` | Raporty warunków dla wskazanego rejonu (`CragCondition[]`, od najnowszych) lub `404` |
| `POST` | `/api/crags/:cragId/conditions` | Bearer JWT | Param: `cragId`, Body: `{ rockStatus, friction, crowdLevel, temperatureC, notes? }` | Zgłoszenie aktualnych warunków w rejonie (`201`), `400` dla błędnych wartości, `404` dla nieistniejącego rejonu |
| `GET` | `/api/trips` | Publiczny / opcjonalny JWT | Query: `cragId?`, `style?`, `status?` | Lista wypadów w skały (`ClimbingTrip[]` z listą uczestników, `spotsTaken` i opcjonalną flagą `userJoined`) |
| `POST` | `/api/trips` | Bearer JWT | `{ cragId, title, tripDate, meetingTime?, departureCity, spotsTotal, minGradePl?, maxGradePl?, style, gearNotes?, description? }` | Utworzenie wypadu wraz z automatycznym dodaniem organizatora jako `'host'` w transakcji PG (`201 ClimbingTrip`) |
| `POST` | `/api/trips/:id/join` | Bearer JWT | Param: `id`, Body: `{ gearBringing? }` | Dołączenie do wypadu (`200 ClimbingTrip`), `409 Conflict` przy duplikacie lub braku miejsc / statusie ≠ `'open'`, auto-zmiana `'open'` → `'full'` |
| `POST` | `/api/trips/:id/leave` | Bearer JWT | Param: `id` | Wypisanie się z wypadu (`200 ClimbingTrip`), `400` gdy organizator próbuje opuścić własny wypad, `404` gdy nie jest uczestnikiem, auto-ponowne otwarcie `'full'` → `'open'` |
| `DELETE` | `/api/trips/:id` | Bearer JWT (organizator) | Param: `id` | Usunięcie wypadu (`204`), `403` dla osób niebędących organizatorem, `404` dla nieistniejącego wypadu |

---

## 4. Kluczowe decyzje architektoniczne (ADR)

### ADR-01: Wzorzec repozytorium (`CragBetaRepository`) dla testowalności i separacji warstw
- **Kontekst:** Backend musi wspierać produkcyjną bazę PostgreSQL, a jednocześnie umożliwiać szybkie i deterministyczne uruchamianie testów integracyjnych API w środowisku CI/CD bez stawiania kontenera bazy danych dla każdego testu.
- **Decyzja:** Warstwa tras i usług zależy wyłącznie od interfejsu `CragBetaRepository` wstrzykiwanego do fabryki `createApp(repo)`. Wdrożono dwie implementacje: `PgRepository` (PostgreSQL przez `pg.Pool`) oraz `MemoryRepository` (wstępnie zasilane danymi seed w pamięci).
- **Konsekwencje:** Pełne testy HTTP (Vitest + Supertest) uruchamiają się w ułamku sekundy w izolacji, a przełączenie na PostgreSQL wymaga wyłącznie podmiany implementacji w punkcie startowym `server.ts`.

### ADR-02: Architektura Dual-Mode i statyczne Live Demo na GitHub Pages
- **Kontekst:** Prezentacja aplikacji w portfolio powinna działać natychmiast po kliknięciu linku, bez potrzeby utrzymywania płatnego backendu i bez ryzykownego wystawiania lokalnych serwerów lub tuneli sieciowych.
- **Decyzja:** Klient API (`frontend/src/api/client.ts`) sprawdza obecność `VITE_API_URL`. Gdy zmienna nie jest zdefiniowana, aplikacja działa w pełni funkcjonalnym trybie lokalnym (`DemoStore` w `localStorage`) z możliwością przełączania profili i resetowania danych. Konfiguracja Vite używa `base: './'`, a nawigacja opiera się na stanie klienta / hashach (brak ścieżek History API powodujących `404` przy odświeżaniu na GitHub Pages).
- **Konsekwencje:** Live Demo na GitHub Pages oferuje 100% interaktywności (dodawanie dróg, rysowanie bety, głosowanie, dziennik, piramida przejść) przy zerowym koszcie infrastruktury i pełnym bezpieczeństwie sieciowym.

### ADR-03: Parametryzowane zapytania SQL, walidacja Zod i bezpieczeństwo sieciowe
- **Kontekst:** Platforma przyjmuje dane od użytkowników (opisy dróg, komentarze, filtry wyszukiwania, poświadczenia), więc musi być odporna na SQL Injection, XSS oraz przypadkowe wystawienie usług w sieci lokalnej.
- **Decyzja:**
  - Każde zapytanie w `PgRepository` używa wyłącznie parametrów pozycyjnych (`$1, $2, ...`) — zakaz konkatenacji danych wejściowych w ciągach SQL.
  - Wszystkie payloady żądań walidowane są schematami `zod` przed wejściem do warstwy usług (zwracając spójne błędy `400 Bad Request`).
  - Hasła są hashowane za pomocą `bcryptjs`, tokeny podpisywane są sekretem `JWT_SECRET` ze zmiennych środowiskowych, a nagłówki HTTP zabezpiecza `helmet`.
  - Usługa PostgreSQL w `docker-compose.yml` oraz domyślny host w `backend/src/server.ts` są bindowane wyłącznie do `127.0.0.1`.
- **Konsekwencje:** Minimalizacja powierzchni ataku zarówno podczas lokalnego developmentu, jak i w potencjalnym wdrożeniu serwerowym.

### ADR-04: Znormalizowane współrzędne SVG (`0–100`) dla schematu ściany `TopoWall`
- **Kontekst:** Chwyty w opisach bety muszą wyświetlać się w tych samych punktach ściany niezależnie od rozdzielczości ekranu (desktop, tablet, mobile).
- **Decyzja:** Współrzędne `(holdX, holdY)` zapisywane są w bazie i w `DemoStore` jako wartości znormalizowane w przedziale `0–100`, mapowane bezpośrednio na `viewBox` komponentu SVG `TopoWall.tsx`.
- **Konsekwencje:** Schemat ściany skaluje się bezstratnie (wektorowo), a edytor bety może przeliczać pozycję kliknięcia kursora/palca wprost na procentowe współrzędne niezależne od rozmiaru kontenera.

### ADR-05: Ewolucja schematu poprzez migracje SQL (`002_projects_and_conditions.sql`) oraz odtwarzanie sekwencji na `TopoWall`
- **Kontekst:** Rozwój platformy o nowe moduły domenowe (*Moje Projekty* i *Warunki w skałach* w v1.1) wymaga możliwości bezpiecznego zaktualizowania istniejących instancji PostgreSQL przy jednoczesnym zachowaniu prostego startu świeżej bazy z `database/schema.sql`. Dodatkowo analiza dłuższych sekwencji bety na `TopoWall` wymaga wygodnego śledzenia kolejnych ruchów.
- **Decyzja:**
  - Nowe tabele `user_projects` i `crag_conditions` wraz z ograniczeniami i indeksami dodano zarówno do głównego `database/schema.sql` (dla świeżego startu w Dockerze), jak i do dedykowanego, idempotentnego pliku migracji `database/migrations/002_projects_and_conditions.sql` (`CREATE TABLE IF NOT EXISTS`, `CREATE INDEX IF NOT EXISTS`).
  - Komponent `TopoWall.tsx` rozszerzono o sterowanie odtwarzaniem sekwencji (`▶ Odtwórz betę` / `⏸ Pauza`, `← Poprzedni`, `Następny →`, wskaźnik `Ruch X / N`) zarządzane czystym cyklem życia timerów Reacta (automatyczne czyszczenie interwału przy pauzie, kliknięciu ręcznym lub odmontowaniu komponentu).
- **Konsekwencje:** Istniejące bazy można migrować bez utraty danych, a odtwarzanie sekwencji ruchów na ścianie działa deterministycznie i bez wycieków timerów (co weryfikują testy jednostkowe i komponentowe).

### ADR-06: Transakcyjne zarządzanie wypadami (`open` ↔ `full`), migracja `003` oraz kliencki Konwerter Wycen i eksport Dziennika
- **Kontekst:** Moduł *Wypady w skały / Szukam Partnera* (v1.2) wymaga atomowego tworzenia wypadu wraz z wpisem organizatora w `trip_participants` oraz spójnego pilnowania limitu miejsc (`spots_total`) przy dołączaniu i wypisywaniu się. Z kolei narzędzia wspierające (konwerter skal wycen oraz eksport dziennika) powinny działać natychmiastowo również w statycznym Trybie Live Demo bez rundek do serwera.
- **Decyzja:**
  - Zastosowano idempotentną migrację `database/migrations/003_trips_and_participants.sql` (oraz aktualizację `database/schema.sql`) z `UNIQUE (trip_id, user_id)` i kaskadowym usuwaniem `ON DELETE CASCADE`.
  - Operacje `createTrip`, `joinTrip` i `leaveTrip` w `PgRepository` wykonywane są w transakcjach PostgreSQL (`BEGIN`/`COMMIT`/`ROLLBACK`): utworzenie wypadu od razu dodaje organizatora z rolą `'host'`, zapełnienie ostatniego wolnego miejsca automatycznie przełącza status `'open'` → `'full'` (a próba dołączenia ponad limit zwraca `409 Conflict`), natomiast wypisanie uczestnika z pełnego wypadu automatycznie przywraca status `'full'` → `'open'` (z blokadą `400` dla organizatora opuszczającego własny wypad).
  - **Konwerter Wycen Wspinaczkowych** (`frontend/src/utils/gradeConverter.ts`, `GradeConverterModal.tsx`) oraz **Eksport Dziennika Przejść** (`frontend/src/utils/exportLogbook.ts`) zrealizowano jako czyste moduły klienckie: konwerter mapuje dwukierunkowo skale Kurtyki (PL), Francuską, UIAA, YDS i Fontainebleau, a eksport CSV dokleja znacznik **UTF-8 BOM (`\uFEFF`)** i poprawnie escapuje cudzysłowy/przecinki/nowe linie, aby polskie znaki otwierały się bez błędów w Microsoft Excel.
- **Konsekwencje:** Stan miejsc i uczestników na wypadach pozostaje spójny zarówno w PostgreSQL, jak i w `DemoStore`, a konwerter oraz eksport CSV/JSON działają w 100% offline i na GitHub Pages.

---

## 5. Checklista Code Review i testowania kluczowych modułów

Projekt realizuje standardy świadomego planowania architektury, przeglądu kodu oraz testowania kluczowych modułów:

### Przegląd kodu i bezpieczeństwa (Code Review Checklist)
- [ ] **Spójność kontraktu:** Schemat SQL (`database/schema.sql`, `database/migrations/002_projects_and_conditions.sql`, `database/migrations/003_trips_and_participants.sql`), typy backendu (`backend/src/types.ts`), typy frontendu oraz dokumentacja używają identycznych nazw pól i wartości enumów (`sport`/`boulder`/`trad`, `OS`/`Flash`/`RP`/`PP`/`TR`, `LH`/`RH`/`LF`/`RF`/`BODY`, `planned`/`working`/`close`/`sent`, `dry`/`damp`/`wet`/`icy`, `great`/`good`/`poor`, `quiet`/`moderate`/`busy`, `TripStyle`: `sport`/`boulder`/`trad`/`mixed`, `TripStatus`: `open`/`full`/`completed`/`cancelled`, `TripParticipantRole`: `host`/`climber`).
- [ ] **Ochrona przed SQL Injection:** Wszystkie zapytania w `pg.repository.ts` są w 100% parametryzowane (`$1`, `$2`, ...).
- [ ] **Uwierzytelnianie i walidacja:** Hasła hashowane `bcryptjs`, brak zahardkodowanych sekretów produkcyjnych, walidacja `zod` dla wszystkich operacji zapisu (`400`/`401`/`403`/`404`/`409`).
- [ ] **Ochrona przed XSS:** Brak niebezpiecznego wstrzykiwania surowego HTML (`dangerouslySetInnerHTML`) w komponentach React.
- [ ] **Bezpieczeństwo sieciowe:** `docker-compose.yml` eksponuje port PostgreSQL wyłącznie na `127.0.0.1:5432:5432`, a `server.ts` domyślnie nasłuchuje na `127.0.0.1`.
- [ ] **Kompatybilność z GitHub Pages:** `frontend/vite.config.ts` posiada `base: './'`, wygenerowany `frontend/dist/index.html` używa ścieżek względnych (`./assets/...`), a odświeżenie widoku nie powoduje błędu 404.

### Testowanie modułów kluczowych (Automated Testing)
- **Backend (`backend/src/__tests__/`, Vitest + Supertest):**
  - Przepływ rejestracji, logowania i weryfikacji tokenu JWT (`/api/auth/*`).
  - Listowanie, filtrowanie (`cragId`, `style`, `search`) oraz dodawanie dróg (`/api/routes`).
  - Rejestrowanie przejść oraz usuwanie własnych wpisów z weryfikacją uprawnień (`/api/ascents`).
  - Publikacja bety z krokami, przełączanie głosów (`upvote toggle`) i dodawanie komentarzy (`/api/betas/*`).
  - Wyliczanie piramidy przejść, statystyk stylów i najtrudniejszego przejścia (`/api/stats/user/:userId`).
  - CRUD projektów wspinaczkowych (`/api/projects`), w tym obsługa konfliktu duplikatu (`409`), blokady edycji/usunięcia cudzych projektów (`403`) oraz walidacji Zod (`400`).
  - Raporty warunków w skałach (`/api/conditions`, `/api/crags/:cragId/conditions`), w tym `404` dla nieistniejącego rejonu i walidacja zakresu temperatur (`-30..50`).
  - Wypady w skały (`/api/trips`, `trips.test.ts`), w tym automatyczne dodanie organizatora, przejścia stanu `open` ↔ `full`, odrzucanie duplikatów/przepełnienia (`409`), blokada opuszczenia przez hosta (`400`), usuwanie wyłącznie przez hosta (`403`) oraz walidacja Zod.
  - Obsługa błędów walidacji Zod (`400`), braku autoryzacji (`401`) i nieistniejących zasobów (`404`).
- **Frontend (`frontend/src/__tests__/`, Vitest + React Testing Library + jsdom):**
  - Ranking i sortowanie wycen wspinaczkowych (skala Kurtyki) oraz agregacja piramidy przejść (`src/utils/grades.ts`).
  - Operacje CRUD i persystencja w `DemoStore` (drogi, przejścia, bety, głosowanie, komentarze, projekty wspinaczkowe, raporty warunków w skałach, wypady w skały, reset stanu).
  - Filtrowanie i wyszukiwanie w eksploratorze dróg (*Odkrywaj trasy*).
  - Interakcja ze schematem ściany `TopoWall`, edycja kroków oraz animowane odtwarzanie sekwencji ruchów (`▶ Odtwórz betę` / `⏸ Pauza`, przełączanie kroków).
  - Widok *Wypady* (`TripsView` — dołączanie z podaniem sprzętu, automatyczne przejście w `Komplet`, wypisywanie się i usuwanie wypadu), dwukierunkowy konwerter wycen (`gradeConverter`) oraz formatowanie/escapowanie eksportu CSV (z UTF-8 BOM) i JSON (`exportLogbook`).
- **CI/CD (GitHub Actions):**
  - Automatyczny build TypeScript/Vite i uruchomienie pełnych zestawów testów dla `backend/` oraz `frontend/` przy każdym pushu i Pull Requeście do gałęzi `main`.
