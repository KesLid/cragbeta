import React, { useMemo, useState } from 'react';
import {
  Backpack,
  Calendar,
  Car,
  Clock,
  MapPin,
  Plus,
  Trash2,
  UserCheck,
  UserMinus,
  Users,
  X,
} from 'lucide-react';
import type {
  ClimbingTrip,
  Crag,
  CreateTripInput,
  TripStatus,
  TripStyle,
  User,
} from '../types';
import {
  KURTYKA_GRADES,
  TRIP_STATUS_META,
  TRIP_STYLE_META,
  formatPolishDate,
} from '../utils/grades';

interface TripsViewProps {
  currentUser: User;
  crags: Crag[];
  trips: ClimbingTrip[];
  onCreateTrip: (input: CreateTripInput) => Promise<ClimbingTrip>;
  onJoinTrip: (tripId: string, gearBringing: string) => Promise<ClimbingTrip>;
  onLeaveTrip: (tripId: string) => Promise<ClimbingTrip>;
  onDeleteTrip: (tripId: string) => Promise<void>;
}

const TRIP_STYLES: TripStyle[] = ['sport', 'boulder', 'trad', 'mixed'];

export const TripsView: React.FC<TripsViewProps> = ({
  currentUser,
  crags,
  trips,
  onCreateTrip,
  onJoinTrip,
  onLeaveTrip,
  onDeleteTrip,
}) => {
  const [cragFilter, setCragFilter] = useState<string>('all');
  const [styleFilter, setStyleFilter] = useState<TripStyle | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<TripStatus | 'all'>('all');

  // Inline gear input keyed by tripId for quick join
  const [joinGearByTrip, setJoinGearByTrip] = useState<Record<string, string>>({});
  const [joinErrorByTrip, setJoinErrorByTrip] = useState<Record<string, string>>({});
  const [busyTripId, setBusyTripId] = useState<string | null>(null);

  // Create Trip modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [cragId, setCragId] = useState<string>(crags[0]?.id ?? '');
  const [title, setTitle] = useState('');
  const [tripDate, setTripDate] = useState('2025-06-28');
  const [meetingTime, setMeetingTime] = useState('08:00');
  const [departureCity, setDepartureCity] = useState('Kraków');
  const [spotsTotal, setSpotsTotal] = useState(4);
  const [minGradePl, setMinGradePl] = useState('VI');
  const [maxGradePl, setMaxGradePl] = useState('VI.3');
  const [style, setStyle] = useState<TripStyle>('sport');
  const [gearNotes, setGearNotes] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const filteredTrips = useMemo(() => {
    return trips.filter((t) => {
      if (cragFilter !== 'all' && t.cragId !== cragFilter) return false;
      if (styleFilter !== 'all' && t.style !== styleFilter) return false;
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      return true;
    });
  }, [trips, cragFilter, styleFilter, statusFilter]);

  const openTripsCount = useMemo(
    () => trips.filter((t) => t.status === 'open').length,
    [trips],
  );

  const joinedTripsCount = useMemo(
    () =>
      trips.filter(
        (t) =>
          t.userJoined || t.participants.some((p) => p.userId === currentUser.id),
      ).length,
    [trips, currentUser.id],
  );

  const handleJoin = async (trip: ClimbingTrip) => {
    setJoinErrorByTrip((prev) => ({ ...prev, [trip.id]: '' }));
    setBusyTripId(trip.id);
    try {
      await onJoinTrip(trip.id, joinGearByTrip[trip.id] ?? '');
      setJoinGearByTrip((prev) => ({ ...prev, [trip.id]: '' }));
    } catch (err) {
      setJoinErrorByTrip((prev) => ({
        ...prev,
        [trip.id]: err instanceof Error ? err.message : 'Nie udało się dołączyć.',
      }));
    } finally {
      setBusyTripId(null);
    }
  };

  const handleLeave = async (trip: ClimbingTrip) => {
    setJoinErrorByTrip((prev) => ({ ...prev, [trip.id]: '' }));
    setBusyTripId(trip.id);
    try {
      await onLeaveTrip(trip.id);
    } catch (err) {
      setJoinErrorByTrip((prev) => ({
        ...prev,
        [trip.id]: err instanceof Error ? err.message : 'Nie udało się wypisać.',
      }));
    } finally {
      setBusyTripId(null);
    }
  };

  const handleDelete = async (trip: ClimbingTrip) => {
    setBusyTripId(trip.id);
    try {
      await onDeleteTrip(trip.id);
    } finally {
      setBusyTripId(null);
    }
  };

  const handleCreateTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const chosenCragId = cragId || crags[0]?.id;
    if (!chosenCragId) {
      setFormError('Wybierz rejon wspinaczkowy.');
      return;
    }
    if (!title.trim()) {
      setFormError('Podaj krótki tytuł wypadu.');
      return;
    }
    if (!departureCity.trim()) {
      setFormError('Podaj miasto lub miejsce wyjazdu.');
      return;
    }

    setSaving(true);
    try {
      await onCreateTrip({
        cragId: chosenCragId,
        title: title.trim(),
        tripDate,
        meetingTime,
        departureCity: departureCity.trim(),
        spotsTotal,
        minGradePl,
        maxGradePl,
        style,
        gearNotes: gearNotes.trim(),
        description: description.trim(),
      });
      setTitle('');
      setGearNotes('');
      setDescription('');
      setCreateOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Nie udało się utworzyć wypadu.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section aria-label="Wypady w skały i szukanie partnera">
      <div className="editorial-strip" style={{ marginBottom: '1.25rem' }}>
        <div>
          <h1 className="editorial-title">Wypady w skały i partnerzy od liny</h1>
          <p className="editorial-lead">
            Szukasz asekuranta na Jurę, spotterów na piaskowcowe bouldery albo kompletu do auta w
            Sokoliki? Dołącz do otwartego wyjazdu, podzielcie się sprzętem albo zorganizuj własny
            wypad.
          </p>
        </div>

        <div className="editorial-aside">
          <div className="quick-counters">
            <div>
              <strong>{openTripsCount}</strong>
              Otwartych
            </div>
            <div>
              <strong>{trips.length}</strong>
              Wszystkich
            </div>
            <div>
              <strong>{joinedTripsCount}</strong>
              Twoich zapisów
            </div>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setFormError(null);
              if (!cragId && crags[0]) setCragId(crags[0].id);
              setCreateOpen(true);
            }}
            data-testid="open-create-trip-btn"
          >
            <Plus size={16} />
            <span>Zorganizuj wypad</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="trips-filter-bar" role="search" aria-label="Filtrowanie wypadów">
        <label className="field-group">
          <span className="field-label">Rejon</span>
          <select
            className="select"
            value={cragFilter}
            onChange={(e) => setCragFilter(e.target.value)}
            data-testid="trips-crag-filter"
          >
            <option value="all">Wszystkie rejony</option>
            {crags.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <label className="field-group">
          <span className="field-label">Styl wyjazdu</span>
          <select
            className="select"
            value={styleFilter}
            onChange={(e) => setStyleFilter(e.target.value as TripStyle | 'all')}
            data-testid="trips-style-filter"
          >
            <option value="all">Wszystkie style</option>
            {TRIP_STYLES.map((s) => (
              <option key={s} value={s}>
                {TRIP_STYLE_META[s].label}
              </option>
            ))}
          </select>
        </label>

        <label className="field-group">
          <span className="field-label">Status</span>
          <select
            className="select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as TripStatus | 'all')}
            data-testid="trips-status-filter"
          >
            <option value="all">Wszystkie</option>
            <option value="open">Otwarte</option>
            <option value="full">Komplet</option>
          </select>
        </label>
      </div>

      {/* Trips Grid */}
      {filteredTrips.length === 0 ? (
        <div className="empty-state">
          <Users size={28} style={{ marginBottom: 8, opacity: 0.6 }} />
          <p style={{ margin: '0 0 0.75rem' }}>
            Brak wypadów spełniających wybrane filtry. Zmień kryteria lub zorganizuj własny wyjazd.
          </p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setCragFilter('all');
              setStyleFilter('all');
              setStatusFilter('all');
            }}
          >
            Wyczyść filtry
          </button>
        </div>
      ) : (
        <div className="trips-grid" data-testid="trips-grid">
          {filteredTrips.map((trip) => {
            const isHost = trip.hostUserId === currentUser.id;
            const isJoined =
              trip.userJoined ??
              trip.participants.some((p) => p.userId === currentUser.id);
            const spotsPercent = Math.min(
              100,
              Math.round((trip.spotsTaken / Math.max(1, trip.spotsTotal)) * 100),
            );
            const freeSpots = Math.max(0, trip.spotsTotal - trip.spotsTaken);
            const tripError = joinErrorByTrip[trip.id];
            const isBusy = busyTripId === trip.id;

            return (
              <article
                key={trip.id}
                className="trip-card"
                data-testid={`trip-card-${trip.id}`}
              >
                <div className="route-sheet-top">
                  <div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 4 }}>
                      <span className={`trip-status-pill tone-${trip.status}`} data-testid={`trip-status-${trip.id}`}>
                        {TRIP_STATUS_META[trip.status].label}
                      </span>
                      <span className={`tag-chip style-${trip.style === 'mixed' ? 'trad' : trip.style}`}>
                        {TRIP_STYLE_META[trip.style].label}
                      </span>
                      <span className="mono-metric" style={{ color: 'var(--ink-secondary)' }}>
                        {trip.minGradePl} – {trip.maxGradePl}
                      </span>
                    </div>
                    <h2 className="route-title" style={{ fontSize: '1.12rem' }}>
                      {trip.title}
                    </h2>
                  </div>

                  <div className="grade-stamp" style={{ alignItems: 'center' }}>
                    <span className="grade-pl">{trip.spotsTaken}/{trip.spotsTotal}</span>
                    <span className="grade-fr">miejsc</span>
                  </div>
                </div>

                {/* Metadata strip */}
                <div className="trip-meta-strip">
                  <span>
                    <MapPin size={13} />
                    <strong>{trip.cragName}</strong>
                  </span>
                  <span>
                    <Calendar size={13} />
                    {formatPolishDate(trip.tripDate)}
                  </span>
                  <span>
                    <Clock size={13} />
                    {trip.meetingTime}
                  </span>
                  <span>
                    <Car size={13} />
                    Wyjazd z: <strong>{trip.departureCity}</strong>
                  </span>
                </div>

                {trip.description && (
                  <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
                    {trip.description}
                  </p>
                )}

                {/* Free spots progress bar */}
                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.78rem',
                      marginBottom: 4,
                      color: 'var(--ink-secondary)',
                    }}
                  >
                    <span data-testid={`trip-spots-label-${trip.id}`}>
                      {trip.spotsTaken} / {trip.spotsTotal} miejsca zajęte
                    </span>
                    <span className="mono-metric">
                      {freeSpots === 0
                        ? 'Komplet'
                        : freeSpots === 1
                          ? '1 wolne miejsce'
                          : `${freeSpots} wolne miejsca`}
                    </span>
                  </div>
                  <div className="trip-spots-track" aria-hidden="true">
                    <div
                      className={`trip-spots-fill ${trip.status === 'full' ? 'full' : ''}`}
                      style={{ width: `${spotsPercent}%` }}
                    />
                  </div>
                </div>

                {/* Gear Notes */}
                {trip.gearNotes && (
                  <div className="trip-gear-box">
                    <Backpack size={14} style={{ flexShrink: 0, marginTop: 2 }} />
                    <div>
                      <strong style={{ fontSize: '0.78rem', display: 'block' }}>
                        Potrzebny sprzęt:
                      </strong>
                      <span style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
                        {trip.gearNotes}
                      </span>
                    </div>
                  </div>
                )}

                {/* Participants list & gear brought */}
                <div>
                  <div style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--ink-secondary)', marginBottom: 6 }}>
                    Ekipa ({trip.participants.length})
                  </div>
                  <div className="participants-list">
                    {trip.participants.map((p) => (
                      <div key={p.id} className="participant-chip">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <strong>{p.userDisplayName}</strong>
                          {p.role === 'host' && (
                            <span className="tag-chip style-sport" style={{ fontSize: '0.68rem', padding: '0.08rem 0.38rem' }}>
                              Organizator
                            </span>
                          )}
                        </div>
                        {p.gearBringing && (
                          <span style={{ fontSize: '0.76rem', color: 'var(--ink-secondary)' }}>
                            Zabiera: {p.gearBringing}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {tripError && <div className="error-inline">{tripError}</div>}

                {/* Action Footer */}
                <div className="trip-action-footer">
                  {isHost ? (
                    <>
                      <span style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
                        Jesteś organizatorem tego wypadu
                      </span>
                      <button
                        type="button"
                        className="btn btn-danger-ghost btn-sm"
                        disabled={isBusy}
                        onClick={() => void handleDelete(trip)}
                        data-testid={`trip-delete-btn-${trip.id}`}
                      >
                        <Trash2 size={14} />
                        <span>Usuń wypad</span>
                      </button>
                    </>
                  ) : isJoined ? (
                    <>
                      <span style={{ fontSize: '0.82rem', color: 'var(--accent-pine)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <UserCheck size={15} />
                        Zapisany/a na wypad
                      </span>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={isBusy}
                        onClick={() => void handleLeave(trip)}
                        data-testid={`trip-leave-btn-${trip.id}`}
                      >
                        <UserMinus size={14} />
                        <span>Wypisz się</span>
                      </button>
                    </>
                  ) : trip.status === 'open' && freeSpots > 0 ? (
                    <div className="trip-join-inline">
                      <input
                        className="input"
                        placeholder="Jaki sprzęt zabierasz? (np. lina 70 m, 14 ekspresów)"
                        aria-label={`Sprzęt na wypad ${trip.title}`}
                        value={joinGearByTrip[trip.id] ?? ''}
                        onChange={(e) =>
                          setJoinGearByTrip((prev) => ({
                            ...prev,
                            [trip.id]: e.target.value,
                          }))
                        }
                        data-testid={`trip-gear-input-${trip.id}`}
                      />
                      <button
                        type="button"
                        className="btn btn-pine btn-sm"
                        disabled={isBusy}
                        onClick={() => void handleJoin(trip)}
                        data-testid={`trip-join-btn-${trip.id}`}
                      >
                        <Users size={14} />
                        <span>Dołącz do wypadu</span>
                      </button>
                    </div>
                  ) : (
                    <span style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                      Brak wolnych miejsc na ten wyjazd
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Create Trip Modal */}
      {createOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-trip-title"
        >
          <div className="modal-sheet">
            <div className="modal-header">
              <h2 id="create-trip-title" className="modal-title">
                Zorganizuj wypad w skały
              </h2>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setCreateOpen(false)}
                aria-label="Zamknij okno"
              >
                <X size={18} />
              </button>
            </div>

            <form
              className="form-stack"
              onSubmit={handleCreateTrip}
              data-testid="create-trip-form"
            >
              {formError && <div className="error-inline">{formError}</div>}

              <label className="field-group">
                <span className="field-label">Tytuł wypadu</span>
                <input
                  className="input"
                  placeholder="Np. Sobotnie wspinanie na Górze Zborów"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </label>

              <div className="form-grid-2">
                <label className="field-group">
                  <span className="field-label">Rejon docelowy</span>
                  <select
                    className="select"
                    value={cragId}
                    onChange={(e) => setCragId(e.target.value)}
                  >
                    {crags.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.rockType})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="field-group">
                  <span className="field-label">Styl wyjazdu</span>
                  <select
                    className="select"
                    value={style}
                    onChange={(e) => setStyle(e.target.value as TripStyle)}
                  >
                    {TRIP_STYLES.map((s) => (
                      <option key={s} value={s}>
                        {TRIP_STYLE_META[s].label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="form-grid-3">
                <label className="field-group">
                  <span className="field-label">Data wyjazdu</span>
                  <input
                    className="input"
                    type="date"
                    value={tripDate}
                    onChange={(e) => setTripDate(e.target.value)}
                    required
                  />
                </label>

                <label className="field-group">
                  <span className="field-label">Godzina zbiórki</span>
                  <input
                    className="input"
                    type="time"
                    value={meetingTime}
                    onChange={(e) => setMeetingTime(e.target.value)}
                    required
                  />
                </label>

                <label className="field-group">
                  <span className="field-label">Limit osób (2–12)</span>
                  <input
                    className="input"
                    type="number"
                    min={2}
                    max={12}
                    value={spotsTotal}
                    onChange={(e) => setSpotsTotal(Number(e.target.value))}
                    required
                  />
                </label>
              </div>

              <div className="form-grid-3">
                <label className="field-group">
                  <span className="field-label">Wyjazd z (miasto)</span>
                  <input
                    className="input"
                    placeholder="Np. Kraków"
                    value={departureCity}
                    onChange={(e) => setDepartureCity(e.target.value)}
                    required
                  />
                </label>

                <label className="field-group">
                  <span className="field-label">Wyceny od</span>
                  <select
                    className="select"
                    value={minGradePl}
                    onChange={(e) => setMinGradePl(e.target.value)}
                  >
                    {KURTYKA_GRADES.map((g) => (
                      <option key={g.pl} value={g.pl}>
                        {g.pl}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="field-group">
                  <span className="field-label">Wyceny do</span>
                  <select
                    className="select"
                    value={maxGradePl}
                    onChange={(e) => setMaxGradePl(e.target.value)}
                  >
                    {KURTYKA_GRADES.map((g) => (
                      <option key={g.pl} value={g.pl}>
                        {g.pl}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="field-group">
                <span className="field-label">Sprzęt (co masz i czego potrzeba)</span>
                <input
                  className="input"
                  placeholder="Np. Lina 70 m, 14 ekspresów, przyda się drugi crashpad..."
                  value={gearNotes}
                  onChange={(e) => setGearNotes(e.target.value)}
                />
              </label>

              <label className="field-group">
                <span className="field-label">Plan dnia i opis</span>
                <textarea
                  className="textarea"
                  placeholder="Sektor docelowy, transport, tempo dnia..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </label>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setCreateOpen(false)}
                >
                  Anuluj
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Tworzenie...' : 'Opublikuj wypad'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
