/**
 * P5-S1-T1: Home + About 사이트 콘텐츠 바인딩 테스트
 */
import './setup';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import type { Program, SiteContent } from '../../../types/database';
import type { GalleryImage } from '../../../lib/supabase/queries/gallery';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

// ── Home mocks ──
vi.mock('../../../lib/supabase/queries/programs', () => ({
  getPrograms: vi.fn(),
}));
vi.mock('../../../lib/supabase/queries/siteContent', () => ({
  getSiteContentByKey: vi.fn(),
  getContactInfo: vi.fn(),
  getHeroSectionMedia: vi.fn(),
}));
vi.mock('../../../lib/supabase/queries/gallery', () => ({
  getGalleryImages: vi.fn(),
}));

import { getPrograms } from '../../../lib/supabase/queries/programs';
import { getHeroSectionMedia, getSiteContentByKey } from '../../../lib/supabase/queries/siteContent';
import { getGalleryImages } from '../../../lib/supabase/queries/gallery';
import Home from '../Home';
import About from '../About';
import type { HeroSectionMedia } from '../../../lib/supabase/queries/siteContent';

const now = new Date().toISOString();
const mockPrograms: Program[] = [
  {
    id: 'prog-1', title: '입문반', subtitle: 'BASIC', target_audience: '시니어',
    duration_weeks: 16, capacity: 20, price_krw: null, tuition_label: null,
    thumbnail_url: '/thumb.jpg', description: '설명', instructor_id: null,
    curriculum: [], is_active: true, display_order: 1, starts_at: null,
    created_at: now, updated_at: now,
  },
];

const mockAboutIntro: SiteContent = {
  id: 'sc-1', key: 'about_intro', title: 'About',
  content: 'Custom intro text from DB', metadata: null, updated_at: now,
};

const mockAboutPhilosophy: SiteContent = {
  id: 'sc-2', key: 'about_philosophy', title: 'Philosophy',
  content: 'Custom philosophy text from DB', metadata: null, updated_at: now,
};

const mockGalleryImages: GalleryImage[] = [
  { id: 'gi-1', imageUrl: '/act1.jpg', altText: '활동사진1', displayOrder: 1 },
];

describe('Home page', () => {
  beforeEach(() => {
    vi.mocked(getPrograms).mockResolvedValue(mockPrograms);
    vi.mocked(getHeroSectionMedia).mockResolvedValue(null);
  });

  it('renders home-hero section', async () => {
    render(<MemoryRouter><Home /></MemoryRouter>);
    expect(await screen.findByTestId('home-hero')).toBeDefined();
  });

  it('uses full-bleed mobile sizing for hero media', async () => {
    vi.mocked(getHeroSectionMedia).mockResolvedValue({
      mediaUrl: '/hero-current.mp4',
      mediaType: 'video',
      posterUrl: null,
    });

    render(<MemoryRouter><Home /></MemoryRouter>);
    const hero = await screen.findByTestId('home-hero');
    await screen.findByTestId('hero-video');
    const media = hero.querySelector('video');

    expect(hero.className).toContain('h-[calc(100dvh-4rem)]');
    expect(hero.className).toContain('min-h-[calc(100dvh-4rem)]');
    expect(media?.className).toContain('min-h-full');
    expect(media?.className).toContain('min-w-full');
    expect(media?.className).toContain('object-cover');
    expect(media?.className).toContain('object-center');
    expect(media?.getAttribute('poster')).toBeNull();
    expect(hero.innerHTML).not.toContain('program-walking.png');
    expect(media?.getAttribute('preload')).toBe('auto');
    expect(media?.className).toContain('opacity-0');
    expect(hero.querySelector('source')?.getAttribute('type')).toBe('video/mp4');
    expect(hero.querySelector('source')?.getAttribute('src')).toBe('/hero-current.mp4');
  });

  it('does not flash the fallback hero video before DB media loads', () => {
    let resolveMedia!: (value: HeroSectionMedia | null) => void;
    vi.mocked(getHeroSectionMedia).mockReturnValue(
      new Promise((resolve) => {
        resolveMedia = resolve;
      }),
    );

    render(<MemoryRouter><Home /></MemoryRouter>);
    const hero = screen.getByTestId('home-hero');

    expect(resolveMedia).toBeTypeOf('function');
    expect(hero.querySelector('video')).toBeNull();
    expect(hero.innerHTML).not.toContain('hero-video.mp4');
  });

  it('rotates hero images every 3 seconds without sliding backward to the first image', async () => {
    vi.useFakeTimers();
    vi.mocked(getHeroSectionMedia).mockResolvedValue({
      mediaUrl: '/hero-1.jpg',
      mediaType: 'image',
      posterUrl: null,
      imageUrls: ['/hero-1.jpg', '/hero-2.jpg'],
    });

    render(<MemoryRouter><Home /></MemoryRouter>);

    await act(async () => {
      await Promise.resolve();
    });

    const track = screen.getByTestId('hero-image-track');
    const images = screen.getAllByTestId('hero-slide-image');

    expect(images.length).toBe(3);
    expect(images[2].getAttribute('src')).toBe('/hero-1.jpg');
    expect(track.style.transform).toBe('translate3d(-0%, 0, 0)');

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(track.style.transform).toBe('translate3d(-100%, 0, 0)');

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(track.style.transform).toBe('translate3d(-200%, 0, 0)');

    act(() => {
      vi.advanceTimersByTime(750);
    });

    expect(track.style.transform).toBe('translate3d(-0%, 0, 0)');
    expect(track.className).toContain('transition-transform');
  });

  it('renders home-programs section with program cards', async () => {
    render(<MemoryRouter><Home /></MemoryRouter>);
    const section = await screen.findByTestId('home-programs');
    expect(section).toBeDefined();
    expect(screen.getAllByTestId('home-program-card').length).toBe(1);
  });

  it('renders home-cta section', async () => {
    render(<MemoryRouter><Home /></MemoryRouter>);
    expect(await screen.findByTestId('home-cta')).toBeDefined();
  });
});

describe('About page', () => {
  beforeEach(() => {
    vi.mocked(getSiteContentByKey).mockImplementation(async (key: string) => {
      if (key === 'about_intro') return mockAboutIntro;
      if (key === 'about_philosophy') return mockAboutPhilosophy;
      return null;
    });
    vi.mocked(getGalleryImages).mockResolvedValue(mockGalleryImages);
  });

  it('renders about-content with DB-loaded text', async () => {
    render(<MemoryRouter><About /></MemoryRouter>);
    expect(await screen.findByText('Custom intro text from DB')).toBeDefined();
    expect(screen.getByText('Custom philosophy text from DB')).toBeDefined();
  });

  it('renders about-content with data-testid', async () => {
    render(<MemoryRouter><About /></MemoryRouter>);
    expect(await screen.findByTestId('about-content')).toBeDefined();
  });

  it('renders activities gallery when images exist', async () => {
    render(<MemoryRouter><About /></MemoryRouter>);
    expect(await screen.findByTestId('about-activities')).toBeDefined();
  });

  it('renders collaborators section before activities gallery', async () => {
    render(<MemoryRouter><About /></MemoryRouter>);

    const collaborators = await screen.findByTestId('about-collaborators');
    const activities = await screen.findByTestId('about-activities');

    expect(screen.getByText('함께하는 협력사')).toBeDefined();
    expect(collaborators.compareDocumentPosition(activities) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('hides activities gallery when no images', async () => {
    vi.mocked(getGalleryImages).mockResolvedValue([]);
    render(<MemoryRouter><About /></MemoryRouter>);
    await screen.findByTestId('about-content');
    expect(screen.getByTestId('about-collaborators')).toBeDefined();
    expect(screen.queryByTestId('about-activities')).toBeNull();
  });
});
