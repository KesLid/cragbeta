# CragBeta — Platforma społecznościowa dla osób wspinających się

[![CI](https://github.com/KesLid/cragbeta/actions/workflows/ci.yml/badge.svg)](https://github.com/KesLid/cragbeta/actions/workflows/ci.yml)
[![Deploy Live Demo](https://github.com/KesLid/cragbeta/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/KesLid/cragbeta/actions/workflows/deploy-pages.yml)
![React](https://img.shields.io/badge/React-SPA-1C1F22?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-1C1F22?logo=typescript&logoColor=3178C6)
![Vite](https://img.shields.io/badge/Vite-Build-1C1F22?logo=vite&logoColor=646CFF)
![Node.js](https://img.shields.io/badge/Node.js-22-1C1F22?logo=node.js&logoColor=339933)
![Express](https://img.shields.io/badge/Express-REST_API-1C1F22?logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-1C1F22?logo=postgresql&logoColor=4169E1)
![Vitest](https://img.shields.io/badge/Vitest-Tested-2F5D50?logo=vitest&logoColor=white)

**CragBeta** to pełnowymiarowa, polskojęzyczna aplikacja webowa dla wspinaczy skałkowych i boulderowych. Łączy katalog polskich rejonów wspinaczkowych, interaktywny edytor patentów (*bety*) bezpośrednio na wektorowym schemacie ściany, dziennik przejść z piramidą trudności oraz funkcje społecznościowe.

> **Live Demo (GitHub Pages):** **[https://keslid.github.io/cragbeta/](https://keslid.github.io/cragbeta/)**
>
> Demo działa w **100% statycznie w przeglądarce** (w trybie lokalnego `DemoStore` zapisywanego w `localStorage`) — bez wystawiania lokalnych serwerów, bez konfiguracji i bez konieczności zakładania konta. Możesz natychmiast przełączać profile wspinaczy, rysować własną betę na ścianie, logować przejścia i głosować na patenty społeczności.

---

## Najważniejsze funkcje

- **Rejestrowanie przejść i Piramida przejść (*Dziennik przejść*)** — zapisywanie przejść z podaniem stylu (`OS`, `Flash`, `RP`, `PP`, `TR`), liczby prób, daty, subiektywnej wyceny, oceny gwiazdkowej (`1–5`) i notatek. Automatyczna wizualizacja **piramidy przejść**, rozkładu stylów oraz najtrudniejszego zrealizowanego problemu.
- **Interaktywna Beta na schemacie ściany (`TopoWall`)** — wektorowy schemat SVG ze znormalizowanymi współrzędnymi (`0–100`), kolorowaniem ruchów według kończyny (`LH`, `RH`, `LF`, `RF`, `BODY`) i typem chwytu (*krawądka*, *oblak*, *dziurka*, *klamka*, *ścisk*, *stopień*). Kliknięcie bezpośrednio na ścianę w edytorze **„Dodaj swoją betę”** pozwala wyznaczać kolejne kroki patentu.
- **Katalog polskich rejonów** — wstępnie zasilony autentycznymi rejonami (m.in. Dolina Kobylańska, Podlesice, Rzędkowice, Sokoliki, Zimny Dół, Ciężkowice) z podwójną wyceną w skali **Kurtyki (`VI.1`–`VI.5`)** i **francuskiej / Fontainebleau**, filtrowaniem po rejonie, stylu (`sport`, `boulder`, `trad`), wyszukiwarką oraz formularzem dodawania nowych dróg.
- **Społeczność, kontekst fizyczny i głosowanie** — listy bet sortowane według głosów (*upvote toggle*), kontekst wzrostu i zasięgu autora (`cm` oraz `ape index`), sekcja komentarzy pod każdym patentem oraz tablica aktywności społeczności.
- **Architektura Dual-Mode (Live Demo + PostgreSQL API)** — identyczny frontend działa zarówno jako statyczna aplikacja SPA na GitHub Pages, jak i pełny klient REST API podłączony do Express + PostgreSQL 16 (wystarczy zdefiniować `VITE_API_URL`).

---

## Stos technologiczny

| Warstwa | Technologie |
|---|---|
| **Frontend** | React, TypeScript, Vite (`base: './'`), SVG TopoWall, CSS z estetyką skałkowo-topograficzną |
| **Backend** | Node.js 22, Express, TypeScript, `pg` (parametryzowane SQL), Zod, `bcryptjs`, JWT, Helmet, CORS |
| **Baza danych** | PostgreSQL 16 (znormalizowany schemat + seed polskich rejonów) / `localStorage` w Trybie Live Demo |
| **Testy** | Vitest, Supertest (testy integracyjne REST API), React Testing Library + jsdom |
| **CI/CD & Hosting** | GitHub Actions (`ci.yml`, `deploy-pages.yml`), GitHub Pages, Docker Compose |

---

## Struktura projektu

```text
cragbeta/
├── .github/workflows/       # GitHub Actions: CI (build & testy) oraz deploy na GitHub Pages
├── backend/                 # Express + TypeScript REST API, wzorzec repozytorium (PG + In-Memory), testy Vitest/Supertest
├── database/                # schema.sql (tabele, klucze, CHECK, indeksy) oraz seed.sql (polskie rejony i drogi)
├── docs/                    # Dokumentacja techniczna i architektoniczna (ARCHITECTURE.md)
├── frontend/                # Aplikacja React + Vite, interaktywny TopoWall, DemoStore, testy Vitest/RTL
├── docker-compose.yml       # Lokalny kontener PostgreSQL 16 bindowany wyłącznie do 127.0.0.1:5432
└── README.md
```

Szczegółowy opis architektury, diagramy Mermaid (przepływ Dual-Mode i ERD bazy danych), specyfikację REST API oraz decyzje ADR znajdziesz w dokumencie **[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)**.

---

## Jak uruchomić

### 1. Live Demo w przeglądarce (zalecane do szybkiego przetestowania)

Otwórz **[https://keslid.github.io/cragbeta/](https://keslid.github.io/cragbeta/)** — aplikacja uruchamia się w **Trybie Live Demo** z gotowymi polskimi drogami, przykładowymi betami i profilami wspinaczy. Zmiany zapisują się w `localStorage` przeglądarki, a w dowolnym momencie możesz zresetować dane demonstracyjne.

### 2. Uruchomienie testów i budowania lokalnie

Wymagany **Node.js 20+** (zalecany **Node.js 22**).

> **Wskazówka dla Windows PowerShell:** jeśli polityka wykonywania blokuje `npm.ps1`, używaj `npm.cmd` zamiast `npm`.

```bash
# Backend: instalacja, kompilacja TypeScript i testy API (Vitest + Supertest)
cd backend
npm install
npm run build
npm test

# Frontend: instalacja, testy komponentów/logiki (Vitest + RTL) i produkcyjny build Vite
cd ../frontend
npm install
npm test
npm run build
```

### 3. Opcjonalnie: Pełny tryb Full-Stack (PostgreSQL + Express API)

Dla bezpieczeństwa sieciowego baza danych i API w konfiguracji lokalnej są bindowane **wyłącznie do interfejsu loopback (`127.0.0.1`)**.

1. **Uruchom lokalną bazę PostgreSQL 16 (auto-inicjalizacja `schema.sql` + `seed.sql`):**
   ```bash
   docker compose up -d
   ```
2. **Skonfiguruj zmienne środowiskowe backendu:**
   ```bash
   cd backend
   cp .env.example .env
   ```
   Upewnij się, że w `backend/.env` ustawione są `DATABASE_URL` (wskazujący na `127.0.0.1:5432`), `HOST=127.0.0.1` oraz własny `JWT_SECRET`.
3. **Uruchom backend API lokalnie:**
   ```bash
   npm run dev
   ```
4. **Połącz frontend z lokalnym API:**
   W katalogu `frontend/` ustaw zmienną `VITE_API_URL=http://127.0.0.1:3001` (np. w `frontend/.env.local`) i uruchom:
   ```bash
   cd ../frontend
   npm run dev -- --host 127.0.0.1
   ```
   W górnym pasku aplikacji status automatycznie zmieni się na **„Połączono z PostgreSQL API”**.

---

## Dokumentacja techniczna

- **[Architektura systemu, ERD, specyfikacja API, ADR i checklista Code Review](docs/ARCHITECTURE.md)**
