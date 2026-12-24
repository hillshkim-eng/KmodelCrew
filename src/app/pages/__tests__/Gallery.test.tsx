/**
 * P5-S2-T1: Gallery 화면 계약 테스트
 */
import './setup';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import type { GalleryImage } from '../../../lib/supabase/queries/gallery';

afterEach(() => cleanup());

vi.mock('../../../lib/supabase/queries/gallery', () => ({
  getGalleryImages: vi.fn(),
}));

import { getGalleryImages } from '../../../lib/supabase/queries/gallery';
import Gallery from '../Gallery';

const mockAwardsImages: GalleryImage[] = [
  { id: 'aw-1', imageUrl: '/award1.jpg', altText: '수상1', displayOrder: 1 },
  { id: 'aw-2', imageUrl: '/award2.jpg', altText: '수상2', displayOrder: 2 },
];

const mockAcademyImages: GalleryImage[] = [
  { id: 'ac-1', imageUrl: '/academy1.jpg', altText: '학원1', displayOrder: 1 },
];

function renderGallery() {
  return render(<MemoryRouter><Gallery /></MemoryRouter>);
}

describe('Gallery page', () => {
  beforeEach(() => {
    vi.mocked(getGalleryImages).mockImplementation(async (section) => {
      if (section === 'awards') return mockAwardsImages;
      if (section === 'academy_gallery') return mockAcademyImages;
      return [];
    });
  });

  // ── Loading state ──
  it('shows LoadingState while fetching', () => {
    vi.mocked(getGalleryImages).mockReturnValue(new Promise(() => {}));
    renderGallery();
    expect(screen.getByTestId('loading-state')).toBeDefined();
  });

  // ── data-testid: gallery-tabs ──
  it('renders gallery-tabs with awards and academy', async () => {
    renderGallery();
    const tabs = await screen.findByTestId('gallery-tabs');
    expect(tabs).toBeDefined();
    const buttons = tabs.querySelectorAll('button');
    expect(buttons.length).toBe(2);
  });

  // ── data-testid: gallery-grid ──
  it('renders gallery-grid with images', async () => {
    renderGallery();
    const grid = await screen.findByTestId('gallery-grid');
    expect(grid).toBeDefined();
    const images = grid.querySelectorAll('img');
    expect(images.length).toBe(2); // awards tab by default
  });

  // ── Tab switching ──
  it('switches to academy tab and shows academy images', async () => {
    renderGallery();
    await screen.findByTestId('gallery-grid');

    const tabs = screen.getByTestId('gallery-tabs');
    const academyBtn = tabs.querySelectorAll('button')[1];
    fireEvent.click(academyBtn);

    await waitFor(() => {
      const grid = screen.getByTestId('gallery-grid');
      const images = grid.querySelectorAll('img');
      expect(images.length).toBe(1);
    });
  });

  // ── Empty state ──
  it('shows EmptyState when no images', async () => {
    vi.mocked(getGalleryImages).mockResolvedValue([]);
    renderGallery();
    expect(await screen.findByTestId('empty-state')).toBeDefined();
  });

  // ── Error state ──
  it('shows ErrorState on fetch failure', async () => {
    vi.mocked(getGalleryImages).mockRejectedValue(new Error('fail'));
    renderGallery();
    expect(await screen.findByTestId('error-state')).toBeDefined();
  });

  // ── Lightbox ──
  it('opens lightbox on image click', async () => {
    renderGallery();
    const grid = await screen.findByTestId('gallery-grid');
    const firstImage = grid.querySelector('img')!;
    fireEvent.click(firstImage.closest('[data-testid="gallery-item"]')!);

    expect(await screen.findByTestId('gallery-lightbox')).toBeDefined();
  });

  it('closes lightbox on close button click', async () => {
    renderGallery();
    const grid = await screen.findByTestId('gallery-grid');
    const firstItem = grid.querySelector('[data-testid="gallery-item"]')!;
    fireEvent.click(firstItem);

    const lightbox = await screen.findByTestId('gallery-lightbox');
    const closeBtn = lightbox.querySelector('button')!;
    fireEvent.click(closeBtn);

    await waitFor(() => {
      expect(screen.queryByTestId('gallery-lightbox')).toBeNull();
    });
  });
});
