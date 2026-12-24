import { cleanup, render } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach } from 'vitest';
import type { ReactElement } from 'react';

afterEach(() => cleanup());

function renderWithRouter(ui: ReactElement, { route = '/' } = {}) {
  return render(<MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>);
}

export { renderWithRouter, render, screen, fireEvent, within } from '@testing-library/react';
