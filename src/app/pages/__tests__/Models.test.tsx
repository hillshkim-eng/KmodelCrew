/**
 * P3-S1: Models 리스트 화면 계약 테스트
 */
import './setup';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import type { Model } from '../../../types/database';

afterEach(() => cleanup());

vi.mock('../../../lib/supabase/queries/models', () => ({
  getModels: vi.fn(),
}));

import { getModels } from '../../../lib/supabase/queries/models';
import Models from '../Models';

const mockModels: Model[] = [
  {
    id: 'model-1',
    name: 'KIM YUNA',
    category: 'Women',
    height: '175',
    bust: '82',
    waist: '60',
    hips: '88',
    shoe: '250',
    hair: 'Black',
    eyes: 'Brown',
    image: '/img/yuna.jpg',
    portfolio: ['/img/yuna-1.jpg', '/img/yuna-2.jpg'],
  },
  {
    id: 'model-2',
    name: 'PARK JIMIN',
    category: 'Men',
    height: '183',
    bust: '96',
    waist: '76',
    hips: '94',
    shoe: '275',
    hair: 'Brown',
    eyes: 'Black',
    image: '/img/jimin.jpg',
    portfolio: ['/img/jimin-1.jpg'],
  },
  {
    id: 'model-3',
    name: 'LEE SORA',
    category: 'Women',
    height: '170',
    bust: '80',
    waist: '58',
    hips: '86',
    shoe: '245',
    hair: 'Brown',
    eyes: 'Brown',
    image: '/img/sora.jpg',
    portfolio: [],
  },
];

function renderModels() {
  return render(
    <MemoryRouter>
      <Models />
    </MemoryRouter>,
  );
}

describe('Models page', () => {
  beforeEach(() => {
    vi.mocked(getModels).mockResolvedValue(mockModels);
  });

  // ── Loading state ──
  it('shows LoadingState while fetching', () => {
    vi.mocked(getModels).mockReturnValue(new Promise(() => {}));
    renderModels();
    expect(screen.getByTestId('loading-state')).toBeDefined();
  });

  // ── data-testid: model-list ──
  it('renders model-list container with data-testid', async () => {
    renderModels();
    expect(await screen.findByTestId('model-list')).toBeDefined();
  });

  // ── data-testid: model-card ──
  it('renders model-card for each model', async () => {
    renderModels();
    await screen.findByTestId('model-list');
    const cards = screen.getAllByTestId('model-card');
    expect(cards.length).toBe(3);
  });

  // ── Empty state ──
  it('shows EmptyState when no models', async () => {
    vi.mocked(getModels).mockResolvedValue([]);
    renderModels();
    expect(await screen.findByTestId('empty-state')).toBeDefined();
  });

  // ── Error state ──
  it('shows ErrorState on fetch failure', async () => {
    vi.mocked(getModels).mockRejectedValue(new Error('network'));
    renderModels();
    expect(await screen.findByTestId('error-state')).toBeDefined();
  });

  // ── Category filter ──
  it('renders category-filter with All / Women / Men / Artist tabs', async () => {
    renderModels();
    await screen.findByTestId('model-list');
    const filter = screen.getByTestId('category-filter');
    expect(filter).toBeDefined();
    const buttons = filter.querySelectorAll('button');
    const labels = Array.from(buttons).map((b) => b.textContent);
    expect(labels).toEqual(['All', 'Women', 'Men', 'Artist']);
  });

  it('filters models by category when tab is clicked', async () => {
    renderModels();
    const filter = await screen.findByTestId('category-filter');

    fireEvent.click(filter.querySelector('button:nth-child(2)')!); // Women
    const womenCards = screen.getAllByTestId('model-card');
    expect(womenCards.length).toBe(2); // model-1, model-3

    fireEvent.click(filter.querySelector('button:nth-child(3)')!); // Men
    const menCards = screen.getAllByTestId('model-card');
    expect(menCards.length).toBe(1); // model-2

    fireEvent.click(filter.querySelector('button:nth-child(1)')!); // All
    const allCards = screen.getAllByTestId('model-card');
    expect(allCards.length).toBe(3);
  });

  // ── Retry on error ──
  it('retries fetching on ErrorState retry click', async () => {
    vi.mocked(getModels).mockRejectedValueOnce(new Error('fail'));
    renderModels();
    await screen.findByTestId('error-state');
    vi.mocked(getModels).mockResolvedValue(mockModels);
    fireEvent.click(screen.getByText('다시 시도'));
    expect(await screen.findByTestId('model-list')).toBeDefined();
  });
});
