/**
 * P3-S2: ModelDetail 화면 계약 테스트
 */
import './setup';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import type { Model } from '../../../types/database';

afterEach(() => cleanup());

vi.mock('../../../lib/supabase/queries/models', () => ({
  getModelById: vi.fn(),
}));

import { getModelById } from '../../../lib/supabase/queries/models';
import ModelDetail from '../ModelDetail';

const mockModel: Model = {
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
};

const mockModelNullableSpecs: Model = {
  ...mockModel,
  id: 'model-2',
  bust: '-',
  waist: '-',
  hips: '-',
  shoe: '-',
  hair: '-',
  eyes: '-',
};

function renderModelDetail(id = 'model-1') {
  return render(
    <MemoryRouter initialEntries={[`/models/${id}`]}>
      <Routes>
        <Route path="/models/:id" element={<ModelDetail />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('ModelDetail page', () => {
  beforeEach(() => {
    vi.mocked(getModelById).mockResolvedValue(mockModel);
  });

  // ── Loading state ──
  it('shows LoadingState while fetching', () => {
    vi.mocked(getModelById).mockReturnValue(new Promise(() => {}));
    renderModelDetail();
    expect(screen.getByTestId('loading-state')).toBeDefined();
  });

  // ── data-testid: model-detail ──
  it('renders model-detail container', async () => {
    renderModelDetail();
    expect(await screen.findByTestId('model-detail')).toBeDefined();
  });

  // ── data-testid: spec-sheet ──
  it('renders spec-sheet with model measurements', async () => {
    renderModelDetail();
    const sheet = await screen.findByTestId('spec-sheet');
    expect(sheet).toBeDefined();
    expect(sheet.textContent).toContain('175');
    expect(sheet.textContent).toContain('82');
    expect(sheet.textContent).toContain('60');
  });

  // ── Nullable spec fields show "-" ──
  it('shows "-" for nullable spec fields', async () => {
    vi.mocked(getModelById).mockResolvedValue(mockModelNullableSpecs);
    renderModelDetail();
    const sheet = await screen.findByTestId('spec-sheet');
    // All nullable specs mapped to "-"
    const dashCount = (sheet.textContent?.match(/-/g) ?? []).length;
    expect(dashCount).toBeGreaterThanOrEqual(6);
  });

  // ── data-testid: portfolio-gallery ──
  it('renders portfolio-gallery with images', async () => {
    renderModelDetail();
    const gallery = await screen.findByTestId('portfolio-gallery');
    expect(gallery).toBeDefined();
    const images = gallery.querySelectorAll('img');
    expect(images.length).toBeGreaterThanOrEqual(2);
  });

  // ── CTA buttons ──
  it('renders CTA buttons for booking and download', async () => {
    renderModelDetail();
    await screen.findByTestId('model-detail');
    expect(screen.getByTestId('cta-download')).toBeDefined();
    expect(screen.getByTestId('cta-book')).toBeDefined();
  });

  // ── Error state ──
  it('shows ErrorState on fetch failure', async () => {
    vi.mocked(getModelById).mockRejectedValue(new Error('fail'));
    renderModelDetail();
    expect(await screen.findByTestId('error-state')).toBeDefined();
  });

  // ── Not found ──
  it('shows EmptyState when model is null', async () => {
    vi.mocked(getModelById).mockResolvedValue(null);
    renderModelDetail();
    expect(await screen.findByTestId('empty-state')).toBeDefined();
  });

  // ── Model name displayed ──
  it('displays model name', async () => {
    renderModelDetail();
    expect(await screen.findByText('KIM YUNA')).toBeDefined();
  });

  // ── Category displayed ──
  it('displays model category', async () => {
    renderModelDetail();
    await screen.findByTestId('model-detail');
    expect(screen.getByText('Women')).toBeDefined();
  });
});
