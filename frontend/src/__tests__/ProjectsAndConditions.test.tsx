import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createInitialDemoDataset } from '../api/demoSeed';
import { DEMO_STORAGE_KEY, DemoStore } from '../api/demoStore';
import { ConditionsView } from '../components/ConditionsView';
import { ProjectsView } from '../components/ProjectsView';

describe('Projects & Crag Conditions (v1.1)', () => {
  beforeEach(() => {
    window.localStorage.removeItem(DEMO_STORAGE_KEY);
  });

  it('persists Projects CRUD and enforces duplicate protection in DemoStore', () => {
    const store = new DemoStore();
    const activeUser = store.getActiveUser();

    // Seeded with 4 projects for default climber
    const initial = store.getProjects({ userId: activeUser.id });
    expect(initial).toHaveLength(4);

    // Add a new project
    const created = store.createProject({
      routeId: 'route-rysa-gorzkich',
      status: 'working',
      priority: 1,
      highpointNote: 'Crux na ring-locku już zrobiony z bloku',
    });
    expect(created.routeName).toBe('Rysa Gorzkich Łez');
    expect(created.status).toBe('working');

    // Duplicate (userId, routeId) throws error
    expect(() =>
      store.createProject({ routeId: 'route-rysa-gorzkich' }),
    ).toThrow(/już na Twojej liście projektów/i);

    // Update sessions & status
    const updated = store.updateProject(created.id, {
      sessionsCount: 3,
      status: 'close',
      highpointNote: 'Spadłem z ostatniej klamki po cruxie',
    });
    expect(updated.sessionsCount).toBe(3);
    expect(updated.status).toBe('close');

    // Reload fresh store from localStorage -> persisted
    const reloaded = new DemoStore();
    const persisted = reloaded
      .getProjects({ userId: activeUser.id })
      .find((p) => p.id === created.id);
    expect(persisted?.sessionsCount).toBe(3);
    expect(persisted?.highpointNote).toBe('Spadłem z ostatniej klamki po cruxie');

    // Delete project
    reloaded.deleteProject(created.id);
    expect(reloaded.getProjects({ userId: activeUser.id })).toHaveLength(4);
  });

  it('persists Crag Conditions reports across all 6 crags and validates temperature range', () => {
    const store = new DemoStore();
    const crags = store.getCrags();
    expect(crags).toHaveLength(6);

    // Every crag has at least one seeded condition report
    for (const crag of crags) {
      expect(store.getConditions(crag.id).length).toBeGreaterThanOrEqual(1);
    }

    // Invalid temperature rejected
    expect(() =>
      store.createCondition('crag-podlesice', {
        rockStatus: 'dry',
        friction: 'great',
        crowdLevel: 'quiet',
        temperatureC: 85,
        notes: 'Za gorąco',
      }),
    ).toThrow(/Temperatura/i);

    // Create valid report -> appears first (newest) and persists
    const report = store.createCondition('crag-ciezkowice', {
      rockStatus: 'dry',
      friction: 'great',
      crowdLevel: 'quiet',
      temperatureC: 17,
      notes: 'Piaskowiec w końcu wyschnął na słońcu!',
    });
    expect(report.cragName).toBe('Ciężkowice');

    const reloaded = new DemoStore();
    const latest = reloaded.getConditions('crag-ciezkowice')[0];
    expect(latest.id).toBe(report.id);
    expect(latest.rockStatus).toBe('dry');
    expect(latest.temperatureC).toBe(17);
  });

  it('filters projects by status, increments sessions, and opens quick send logging in ProjectsView', async () => {
    const user = userEvent.setup();
    const seed = createInitialDemoDataset();
    const kasia = seed.users[0];
    const kasiaProjects = seed.projects.filter((p) => p.userId === kasia.id);

    const onUpdateProject = vi.fn().mockResolvedValue(kasiaProjects[0]);
    const onDeleteProject = vi.fn().mockResolvedValue(undefined);
    const onLogProjectSend = vi.fn().mockResolvedValue(undefined);

    render(
      <ProjectsView
        currentUser={kasia}
        routes={seed.routes}
        projects={kasiaProjects}
        onCreateProject={vi.fn()}
        onUpdateProject={onUpdateProject}
        onDeleteProject={onDeleteProject}
        onLogProjectSend={onLogProjectSend}
        onOpenRoute={vi.fn()}
      />,
    );

    expect(screen.getAllByTestId(/^project-card-/)).toHaveLength(4);

    // Filter to 'close' -> 1 project
    await user.click(screen.getByTestId('project-filter-close'));
    expect(screen.getAllByTestId(/^project-card-/)).toHaveLength(1);

    // Increment session count (+1 sesja)
    const closeProject = kasiaProjects.find((p) => p.status === 'close')!;
    await user.click(screen.getByTestId(`project-inc-session-${closeProject.id}`));
    expect(onUpdateProject).toHaveBeenCalledWith(closeProject.id, {
      sessionsCount: closeProject.sessionsCount + 1,
      status: 'close',
    });

    // Click "Zaloguj przejście" -> opens QuickAscentModal and submits
    await user.click(screen.getByTestId(`project-log-send-${closeProject.id}`));
    await user.click(screen.getByRole('button', { name: 'Zapisz przejście' }));
    expect(onLogProjectSend).toHaveBeenCalledWith(
      closeProject,
      expect.objectContaining({ routeId: closeProject.routeId }),
    );
  });

  it('displays all 6 crags and submits a new condition report in ConditionsView', async () => {
    const user = userEvent.setup();
    const seed = createInitialDemoDataset();
    const onCreateCondition = vi.fn().mockResolvedValue({
      id: 'cond-new',
      cragId: 'crag-kobylanska',
      cragName: 'Dolina Kobylańska',
      userId: 'user-kasia',
      userDisplayName: 'Kasia Kowalska',
      rockStatus: 'dry',
      friction: 'great',
      crowdLevel: 'quiet',
      temperatureC: 13,
      notes: 'Super warun rano!',
      reportedAt: '2025-06-01T08:00:00Z',
    });

    render(
      <ConditionsView
        crags={seed.crags}
        routes={seed.routes}
        conditions={seed.conditions}
        onCreateCondition={onCreateCondition}
        onExploreCragRoutes={vi.fn()}
      />,
    );

    expect(screen.getAllByTestId(/^crag-condition-card-/)).toHaveLength(6);

    await user.click(screen.getByTestId('report-crag-btn-crag-kobylanska'));
    expect(screen.getByTestId('report-condition-form')).toBeInTheDocument();

    await user.selectOptions(screen.getByTestId('condition-crowd-select'), 'quiet');
    const tempInput = screen.getByTestId('condition-temp-input');
    await user.clear(tempInput);
    await user.type(tempInput, '13');
    await user.type(screen.getByTestId('condition-notes-input'), 'Super warun rano!');

    await user.click(screen.getByRole('button', { name: 'Wyślij raport' }));
    expect(onCreateCondition).toHaveBeenCalledWith(
      'crag-kobylanska',
      expect.objectContaining({
        rockStatus: 'dry',
        friction: 'great',
        crowdLevel: 'quiet',
        temperatureC: 13,
        notes: 'Super warun rano!',
      }),
    );
  });
});
