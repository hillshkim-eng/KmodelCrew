/**
 * P6-S4-T1: AdminGallery 계약 테스트
 */
import './setup';
import type React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fireEvent, render, screen, cleanup, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import type { ContentImageRow } from '../../../../types/database';

afterEach(() => cleanup());

vi.mock('../../../../lib/supabase/queries/admin', () => ({
  getAdminGalleryImages: vi.fn(),
  createGalleryImage: vi.fn(),
  deleteGalleryImage: vi.fn(),
  getAdminHeroSection: vi.fn(),
  updateAdminHeroSection: vi.fn(),
  uploadImage: vi.fn(),
}));

import {
  getAdminGalleryImages,
  getAdminHeroSection,
  uploadImage,
} from '../../../../lib/supabase/queries/admin';
import AdminGallery, {
  HERO_VIDEO_MAX_BYTES,
  isHeroVideoOverUploadLimit,
} from '../AdminGallery';

const mockImages: ContentImageRow[] = [
  { id: 'img-1', content_id: 'c1', image_url: '/a.jpg', alt_text: '수상1', display_order: 1, created_at: '2024-01-01T00:00:00.000Z' },
];

function renderPage(props?: React.ComponentProps<typeof AdminGallery>) {
  return render(<MemoryRouter><AdminGallery {...props} /></MemoryRouter>);
}

describe('AdminGallery page', () => {
  beforeEach(() => {
    vi.mocked(getAdminGalleryImages).mockResolvedValue(mockImages);
    vi.mocked(getAdminHeroSection).mockResolvedValue(null);
    vi.mocked(uploadImage).mockResolvedValue({ url: '/hero.mp4', error: null });
  });

  it('shows LoadingState while fetching', () => {
    vi.mocked(getAdminGalleryImages).mockReturnValue(new Promise(() => {}));
    renderPage();
    expect(screen.getByTestId('loading-state')).toBeDefined();
  });

  it('renders gallery cards with data', async () => {
    renderPage();
    expect(await screen.findByTestId('admin-gallery-card')).toBeDefined();
  });

  it('shows empty state when no images', async () => {
    vi.mocked(getAdminGalleryImages).mockResolvedValue([]);
    renderPage();
    expect(await screen.findByTestId('admin-gallery-empty')).toBeDefined();
  });

  it('uploads gallery images into the existing site bucket gallery directory', async () => {
    renderPage();
    expect(await screen.findByTestId('admin-gallery-card')).toBeDefined();

    fireEvent.click(screen.getByText('이미지 추가'));

    const file = new File(['image'], 'board.jpg', { type: 'image/jpeg' });
    const input = document.querySelector('input[type="file"][accept="image/*"]') as HTMLInputElement | null;
    expect(input).not.toBeNull();

    fireEvent.change(input!, { target: { files: [file] } });

    await waitFor(() => {
      expect(uploadImage).toHaveBeenCalledWith('site', file, { directory: 'gallery' });
    });
  });

  it('shows ErrorState on fetch failure', async () => {
    vi.mocked(getAdminGalleryImages).mockRejectedValue(new Error('fail'));
    renderPage();
    expect(await screen.findByTestId('error-state')).toBeDefined();
  });

  it('detects hero video uploads larger than 120MB', () => {
    const video = new File(['video'], 'large-hero.mp4', { type: 'video/mp4' });
    Object.defineProperty(video, 'size', { value: HERO_VIDEO_MAX_BYTES + 1 });

    const exactLimitVideo = new File(['video'], 'exact-hero.mp4', { type: 'video/mp4' });
    Object.defineProperty(exactLimitVideo, 'size', { value: HERO_VIDEO_MAX_BYTES });

    const image = new File(['image'], 'large-hero.jpg', { type: 'image/jpeg' });
    Object.defineProperty(image, 'size', { value: HERO_VIDEO_MAX_BYTES + 1 });

    expect(isHeroVideoOverUploadLimit(video)).toBe(true);
    expect(isHeroVideoOverUploadLimit(exactLimitVideo)).toBe(false);
    expect(isHeroVideoOverUploadLimit(image)).toBe(false);
  });

  it('uploads multiple hero images and keeps their order', async () => {
    vi.mocked(getAdminHeroSection).mockResolvedValue({
      mediaUrl: '/hero-1.jpg',
      mediaType: 'image',
      posterUrl: null,
      imageUrls: ['/hero-1.jpg'],
    });
    vi.mocked(uploadImage)
      .mockResolvedValueOnce({ url: '/hero-2.jpg', error: null })
      .mockResolvedValueOnce({ url: '/hero-3.jpg', error: null });

    const { container } = renderPage({ initialTab: 'hero_section' });

    expect(await screen.findByText('이미지 URL 목록')).toBeDefined();

    const input = container.querySelector('input[type="file"][multiple]') as HTMLInputElement | null;
    expect(input).not.toBeNull();

    fireEvent.change(input!, {
      target: {
        files: [
          new File(['hero-2'], 'hero-2.jpg', { type: 'image/jpeg' }),
          new File(['hero-3'], 'hero-3.jpg', { type: 'image/jpeg' }),
        ],
      },
    });

    await waitFor(() => expect(uploadImage).toHaveBeenCalledTimes(2));
    expect(await screen.findByText('1번째')).toBeDefined();
    expect(screen.getByText('2번째')).toBeDefined();
    expect(screen.getByText('3번째')).toBeDefined();
  });
});
