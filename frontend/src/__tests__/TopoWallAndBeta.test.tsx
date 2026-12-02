import React, { useState } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { createInitialDemoDataset } from '../api/demoSeed';
import { RouteDetailView } from '../components/RouteDetailView';
import { TopoWall } from '../components/TopoWall';

describe('TopoWall & RouteDetailView beta interaction', () => {
  it('renders numbered holds on TopoWall and updates callout on click', async () => {
    const user = userEvent.setup();
    const seed = createInitialDemoDataset();
    const beta = seed.betas[0];
    const onSelectStep = vi.fn();

    render(
      <TopoWall
        routeName="Lewitacja na Żabim Koniu"
        routeStyle="sport"
        wallPreset="limestone_slab"
        steps={beta.steps}
        activeStepNumber={1}
        onSelectStep={onSelectStep}
      />,
    );

    expect(screen.getByTestId('topo-hold-1')).toBeInTheDocument();
    expect(screen.getByTestId('topo-hold-3')).toBeInTheDocument();
    expect(screen.getByTestId('topo-step-callout')).toHaveTextContent(beta.steps[0].description);

    await user.click(screen.getByTestId('topo-hold-3'));
    expect(onSelectStep).toHaveBeenCalledWith(3);
  });

  it('places new holds in composer mode and publishes a beta guide', async () => {
    const user = userEvent.setup();
    const seed = createInitialDemoDataset();
    const route = seed.routes[0];
    const routeBetas = seed.betas.filter((b) => b.routeId === route.id);

    const onCreateBeta = vi.fn().mockResolvedValue({
      ...routeBetas[0],
      id: 'beta-created-test',
      title: 'Mój nowy patent',
    });
    const onToggleVote = vi.fn().mockResolvedValue(routeBetas[0]);
    const onLoadComments = vi.fn().mockResolvedValue(
      seed.comments.filter((c) => c.betaId === routeBetas[0].id),
    );
    const onAddComment = vi.fn().mockResolvedValue({
      id: 'comment-new',
      betaId: routeBetas[0].id,
      userId: 'user-kasia',
      userDisplayName: 'Kasia Kowalska',
      body: 'Świetna podpowiedź!',
      createdAt: '2025-06-01T12:00:00Z',
    });

    render(
      <RouteDetailView
        route={route}
        betas={routeBetas}
        onBack={vi.fn()}
        onCreateBeta={onCreateBeta}
        onToggleVote={onToggleVote}
        onLoadComments={onLoadComments}
        onAddComment={onAddComment}
        onLogAscent={vi.fn().mockResolvedValue(undefined)}
      />,
    );

    // Toggle upvote
    await user.click(screen.getByTestId(`vote-btn-${routeBetas[0].id}`));
    expect(onToggleVote).toHaveBeenCalledWith(routeBetas[0].id);

    // Expand comments and add a reply
    await user.click(screen.getByTestId(`comments-toggle-${routeBetas[0].id}`));
    expect(await screen.findByTestId(`comments-drawer-${routeBetas[0].id}`)).toBeInTheDocument();
    await user.type(screen.getByLabelText('Treść komentarza'), 'Świetna podpowiedź!');
    await user.click(screen.getByRole('button', { name: 'Wyślij' }));
    expect(onAddComment).toHaveBeenCalledWith(routeBetas[0].id, 'Świetna podpowiedź!');

    // Open Beta Composer, click on SVG wall to place a hold, and publish
    await user.click(screen.getByTestId('toggle-beta-composer-btn'));
    expect(screen.getByTestId('beta-composer-form')).toBeInTheDocument();

    const svg = screen.getByTestId('topo-wall-svg');
    vi.spyOn(svg, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 200,
      height: 200,
      right: 200,
      bottom: 200,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    fireEvent.click(svg, { clientX: 80, clientY: 140 });
    expect(screen.getByTestId('topo-hold-1')).toBeInTheDocument();

    await user.type(
      screen.getByPlaceholderText('Np. Statyczne wyjście z wysoką piętą'),
      'Mój nowy patent',
    );
    await user.click(screen.getByRole('button', { name: 'Opublikuj betę' }));

    expect(onCreateBeta).toHaveBeenCalledWith(
      route.id,
      expect.objectContaining({
        title: 'Mój nowy patent',
        steps: [
          expect.objectContaining({
            stepNumber: 1,
            holdX: 40,
            holdY: 70,
          }),
        ],
      }),
    );
  });

  it('steps through holds with Next/Prev buttons and animated Play/Pause interval', () => {
    vi.useFakeTimers();
    try {
      const seed = createInitialDemoDataset();
      const steps = seed.betas[0].steps.slice(0, 3);

      const Harness: React.FC = () => {
        const [active, setActive] = useState<number | null>(1);
        return (
          <TopoWall
            routeName="Lewitacja na Żabim Koniu"
            routeStyle="sport"
            wallPreset="limestone_slab"
            steps={steps}
            activeStepNumber={active}
            onSelectStep={setActive}
            playbackIntervalMs={500}
          />
        );
      };

      render(<Harness />);
      expect(screen.getByTestId('topo-step-progress')).toHaveTextContent('Ruch 1 / 3');

      // Manual Next / Prev stepping
      fireEvent.click(screen.getByTestId('topo-next-btn'));
      expect(screen.getByTestId('topo-step-progress')).toHaveTextContent('Ruch 2 / 3');

      fireEvent.click(screen.getByTestId('topo-prev-btn'));
      expect(screen.getByTestId('topo-step-progress')).toHaveTextContent('Ruch 1 / 3');

      // Animated playback advances on interval and stops cleanly at the last move
      fireEvent.click(screen.getByTestId('topo-play-btn'));
      expect(screen.getByTestId('topo-play-btn')).toHaveTextContent('Pauza');

      act(() => {
        vi.advanceTimersByTime(500);
      });
      expect(screen.getByTestId('topo-step-progress')).toHaveTextContent('Ruch 2 / 3');

      act(() => {
        vi.advanceTimersByTime(500);
      });
      expect(screen.getByTestId('topo-step-progress')).toHaveTextContent('Ruch 3 / 3');

      // Next tick detects end of sequence and pauses automatically
      act(() => {
        vi.advanceTimersByTime(500);
      });
      expect(screen.getByTestId('topo-play-btn')).toHaveTextContent('Odtwórz betę');
    } finally {
      vi.useRealTimers();
    }
  });
});
