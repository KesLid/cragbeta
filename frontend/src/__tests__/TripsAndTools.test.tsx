import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createInitialDemoDataset } from '../api/demoSeed';
import { DEMO_STORAGE_KEY, DemoStore } from '../api/demoStore';
import { GradeConverterModal } from '../components/GradeConverterModal';
import { TripsView } from '../components/TripsView';
import {
  buildExportFilename,
  escapeCsvCell,
  formatAscentsAsCsv,
  formatAscentsAsJson,
} from '../utils/exportLogbook';
import { convertGrade, searchGrades } from '../utils/gradeConverter';

describe('Climbing Trips, Grade Converter & Logbook Export (v1.2)', () => {
  beforeEach(() => {
    window.localStorage.removeItem(DEMO_STORAGE_KEY);
  });

  it('handles trip join, auto-full, leave-reopen, host protection, and deletion in DemoStore', () => {
    const store = new DemoStore();
    expect(store.getTrips()).toHaveLength(4);

    // Kasia (active user) joins Sokoliki trip (2/3 -> 3/3 full)
    const joined = store.joinTrip('trip-sokoliki-1', 'lina 60 m, zestaw kości');
    expect(joined.spotsTaken).toBe(3);
    expect(joined.status).toBe('full');
    expect(joined.userJoined).toBe(true);

    // Duplicate join rejected
    expect(() => store.joinTrip('trip-sokoliki-1', '')).toThrow(/już zapisany/i);

    // Full trip cannot be joined by another climber
    store.setActiveUser('user-maja');
    expect(() => store.joinTrip('trip-sokoliki-1', 'crashpad')).toThrow(/Brak wolnych miejsc/i);

    // Non-host cannot delete trip
    expect(() => store.deleteTrip('trip-sokoliki-1')).toThrow(/organizator/i);

    // Kasia leaves -> trip re-opens from full to open (2/3)
    store.setActiveUser('user-kasia');
    const left = store.leaveTrip('trip-sokoliki-1');
    expect(left.spotsTaken).toBe(2);
    expect(left.status).toBe('open');
    expect(left.userJoined).toBe(false);

    // Host cannot leave own trip, but can create and delete own trip
    expect(() => store.leaveTrip('trip-kobylanska-1')).toThrow(/Organizator/i);

    const created = store.createTrip({
      cragId: 'crag-rzedkowice',
      title: 'Niedzielny Okiennik',
      tripDate: '2025-07-06',
      meetingTime: '08:00',
      departureCity: 'Kraków',
      spotsTotal: 3,
      minGradePl: 'VI.1',
      maxGradePl: 'VI.3',
      style: 'sport',
      gearNotes: 'Lina 70 m',
      description: 'Luźne wspinanie.',
    });
    expect(created.spotsTaken).toBe(1);
    expect(created.participants[0].role).toBe('host');

    const reloaded = new DemoStore();
    expect(reloaded.getTrips().some((t) => t.id === created.id)).toBe(true);

    reloaded.deleteTrip(created.id);
    expect(reloaded.getTrips().some((t) => t.id === created.id)).toBe(false);
  });

  it('hydrates missing trips array gracefully from legacy localStorage data', () => {
    const legacy = createInitialDemoDataset();
    const withoutTrips = { ...legacy } as Partial<typeof legacy>;
    delete withoutTrips.trips;
    window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(withoutTrips));

    const store = new DemoStore();
    expect(store.getTrips()).toHaveLength(4);
  });

  it('filters trips, joins with gear note, leaves, and creates a new trip in TripsView', async () => {
    const user = userEvent.setup();
    const seed = createInitialDemoDataset();
    const kasia = seed.users[0];

    const onCreateTrip = vi.fn().mockResolvedValue(seed.trips[0]);
    const onJoinTrip = vi.fn().mockResolvedValue(seed.trips[2]);
    const onLeaveTrip = vi.fn().mockResolvedValue(seed.trips[1]);
    const onDeleteTrip = vi.fn().mockResolvedValue(undefined);

    render(
      <TripsView
        currentUser={kasia}
        crags={seed.crags}
        trips={seed.trips}
        onCreateTrip={onCreateTrip}
        onJoinTrip={onJoinTrip}
        onLeaveTrip={onLeaveTrip}
        onDeleteTrip={onDeleteTrip}
      />,
    );

    expect(screen.getAllByTestId(/^trip-card-/)).toHaveLength(4);

    // Filter by status: full -> only Podlesice trip
    await user.selectOptions(screen.getByTestId('trips-status-filter'), 'full');
    expect(screen.getAllByTestId(/^trip-card-/)).toHaveLength(1);
    expect(screen.getByText('Projektowanie przewieszeń na Górze Zborów')).toBeInTheDocument();

    // Reset to all & join Sokoliki trip with gear note
    await user.selectOptions(screen.getByTestId('trips-status-filter'), 'all');
    await user.type(
      screen.getByTestId('trip-gear-input-trip-sokoliki-1'),
      'lina 70 m, 14 ekspresów',
    );
    await user.click(screen.getByTestId('trip-join-btn-trip-sokoliki-1'));
    expect(onJoinTrip).toHaveBeenCalledWith('trip-sokoliki-1', 'lina 70 m, 14 ekspresów');

    // Leave Ciężkowice trip (Kasia is a climber participant)
    await user.click(screen.getByTestId('trip-leave-btn-trip-ciezkowice-1'));
    expect(onLeaveTrip).toHaveBeenCalledWith('trip-ciezkowice-1');

    // Delete own hosted trip (Dolina Kobylańska)
    await user.click(screen.getByTestId('trip-delete-btn-trip-kobylanska-1'));
    expect(onDeleteTrip).toHaveBeenCalledWith('trip-kobylanska-1');

    // Create a new trip via modal
    await user.click(screen.getByTestId('open-create-trip-btn'));
    expect(screen.getByTestId('create-trip-form')).toBeInTheDocument();
    await user.type(
      screen.getByPlaceholderText('Np. Sobotnie wspinanie na Górze Zborów'),
      'Popołudniowa Kobylańska',
    );
    await user.click(screen.getByRole('button', { name: 'Opublikuj wypad' }));
    expect(onCreateTrip).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Popołudniowa Kobylańska',
        style: 'sport',
      }),
    );
  });

  it('converts grades bidirectionally across 5 scales and updates GradeConverterModal live', async () => {
    const user = userEvent.setup();

    const fromKurtyka = convertGrade('kurtyka', 'VI.3+');
    expect(fromKurtyka?.french).toBe('7a');
    expect(fromKurtyka?.uiaa).toBe('VIII');
    expect(fromKurtyka?.yds).toBe('5.11d');
    expect(fromKurtyka?.font).toBe('7A');

    const fromYds = convertGrade('yds', '5.12a');
    expect(fromYds?.kurtyka).toBe('VI.4');
    expect(fromYds?.french).toBe('7a+');
    expect(fromYds?.levelPl).toBe('Ekspert');

    expect(searchGrades('Elita').length).toBeGreaterThanOrEqual(3);

    render(<GradeConverterModal onClose={vi.fn()} />);
    expect(screen.getByTestId('grade-converter-modal')).toBeInTheDocument();

    await user.selectOptions(screen.getByTestId('converter-system-select'), 'french');
    await user.selectOptions(screen.getByTestId('converter-grade-select'), '7b');
    expect(screen.getByTestId('converter-val-kurtyka')).toHaveTextContent('VI.4+');
    expect(screen.getByTestId('converter-val-yds')).toHaveTextContent('5.12b');
    expect(screen.getByTestId('converter-level-badge')).toHaveTextContent('Ekspert');
  });

  it('formats logbook CSV with UTF-8 BOM + proper escaping and valid JSON payload', () => {
    const seed = createInitialDemoDataset();
    const user = seed.users[0];
    const ascents = [
      {
        ...seed.ascents[0],
        routeName: 'Cień "Wielkiego", Okapu',
        notes: '=HYPERLINK("bad"), świetne tarcie na półce\ndrugi wiersz',
      },
    ];

    expect(escapeCsvCell('zwykły tekst')).toBe('zwykły tekst');
    expect(escapeCsvCell('a, "b"')).toBe('"a, ""b"""');
    expect(escapeCsvCell('=SUM(A1:A2)')).toBe("'=SUM(A1:A2)");

    const csv = formatAscentsAsCsv(ascents);
    // Starts with UTF-8 BOM for Polish characters in Excel
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('Wycena (Kurtyka)');
    expect(csv).toContain('"Cień ""Wielkiego"", Okapu"');
    expect(csv).toContain('"\'=HYPERLINK(""bad""), świetne tarcie na półce\ndrugi wiersz"');

    const json = formatAscentsAsJson(ascents, user);
    const parsed = JSON.parse(json) as {
      source: string;
      totalAscents: number;
      climber: { username: string };
      ascents: unknown[];
    };
    expect(parsed.source).toBe('CragBeta');
    expect(parsed.totalAscents).toBe(1);
    expect(parsed.climber.username).toBe('kasia_jura');
    expect(parsed.ascents).toHaveLength(1);

    expect(buildExportFilename('kasia_jura', 'csv')).toMatch(
      /^cragbeta-dziennik-kasia_jura-\d{4}-\d{2}-\d{2}\.csv$/,
    );
  });
});
