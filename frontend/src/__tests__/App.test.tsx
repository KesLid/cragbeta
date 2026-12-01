import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { DEMO_STORAGE_KEY } from '../api/demoStore';
import { App } from '../App';

describe('App end-to-end Live Demo flows', () => {
  beforeEach(() => {
    window.localStorage.removeItem(DEMO_STORAGE_KEY);
    window.location.hash = '#explore';
  });

  it('loads in Live Demo mode, opens a route detail, and navigates to Logbook with Grade Pyramid', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(await screen.findByTestId('connection-mode-pill')).toHaveTextContent(
      'Tryb Live Demo · dane lokalne',
    );

    // Navigate into a route detail
    await user.click(await screen.findByText('Lewitacja na Żabim Koniu'));
    expect(await screen.findByTestId('topo-wall-panel')).toBeInTheDocument();

    // Navigate to Logbook & verify Grade Pyramid + logging a new ascent
    await user.click(screen.getByRole('button', { name: 'Dziennik przejść' }));
    expect(await screen.findByTestId('grade-pyramid-card')).toBeInTheDocument();
    expect(screen.getByText('Piramida przejść')).toBeInTheDocument();

    const beforeRows = screen.getAllByRole('row').length;
    await user.click(screen.getByRole('button', { name: 'Dodaj do dziennika' }));
    expect(await screen.findAllByRole('row')).toHaveLength(beforeRows + 1);
  });
});
