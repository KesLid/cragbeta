import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { createInitialDemoDataset } from '../api/demoSeed';
import { RouteExplorerView } from '../components/RouteExplorerView';

describe('RouteExplorerView', () => {
  it('filters routes by search query, crag, style, and grade range', async () => {
    const user = userEvent.setup();
    const seed = createInitialDemoDataset();
    const onSelectRoute = vi.fn();
    const onCreateRoute = vi.fn();

    render(
      <RouteExplorerView
        crags={seed.crags}
        routes={seed.routes}
        onSelectRoute={onSelectRoute}
        onCreateRoute={onCreateRoute}
      />,
    );

    // All 12 seeded routes visible initially
    expect(screen.getAllByTestId(/^route-card-/)).toHaveLength(seed.routes.length);

    // Filter by style: trad -> only Sokoliki trad routes
    await user.selectOptions(screen.getByTestId('style-filter-select'), 'trad');
    const tradCards = screen.getAllByTestId(/^route-card-/);
    expect(tradCards).toHaveLength(2);
    expect(screen.getByText('Rysa Gorzkich Łez')).toBeInTheDocument();

    // Reset style to all and filter by grade VI.4+..VI.5
    await user.selectOptions(screen.getByTestId('style-filter-select'), 'all');
    await user.selectOptions(screen.getByTestId('min-grade-select'), 'VI.4+');
    await user.selectOptions(screen.getByTestId('max-grade-select'), 'VI.5');
    expect(screen.getByText('Cień Wielkiego Okapu')).toBeInTheDocument();
    expect(screen.getByText('Rant Czarownicy')).toBeInTheDocument();
    expect(screen.queryByText('Filar Dzwonu')).not.toBeInTheDocument();

    // Search narrows further
    await user.type(screen.getByTestId('route-search-input'), 'Czarownicy');
    expect(screen.getAllByTestId(/^route-card-/)).toHaveLength(1);

    // Clicking route card invokes onSelectRoute
    await user.click(screen.getByText('Rant Czarownicy'));
    expect(onSelectRoute).toHaveBeenCalledWith('route-ciezkowice-grzyb');
  });

  it('opens the Dodaj drogę modal and publishes a new route', async () => {
    const user = userEvent.setup();
    const seed = createInitialDemoDataset();
    const onSelectRoute = vi.fn();
    const onCreateRoute = vi.fn().mockResolvedValue({
      ...seed.routes[0],
      id: 'route-new-1',
      name: 'Wariant Jurajski',
    });

    render(
      <RouteExplorerView
        crags={seed.crags}
        routes={seed.routes}
        onSelectRoute={onSelectRoute}
        onCreateRoute={onCreateRoute}
      />,
    );

    await user.click(screen.getByTestId('open-add-route-btn'));
    expect(screen.getByTestId('add-route-form')).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText('Np. Wariant Kominowy'), 'Wariant Jurajski');
    await user.click(screen.getByRole('button', { name: 'Opublikuj drogę' }));

    expect(onCreateRoute).toHaveBeenCalledTimes(1);
    expect(onCreateRoute).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Wariant Jurajski',
        style: 'sport',
      }),
    );
    expect(onSelectRoute).toHaveBeenCalledWith('route-new-1');
  });
});
