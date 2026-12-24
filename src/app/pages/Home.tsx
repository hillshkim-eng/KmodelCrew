import { Link } from 'react-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, MapPin, Phone, Instagram } from 'lucide-react';
import { PolicyLinks } from '../components/PolicyLinks';
import { getPrograms } from '../../lib/supabase/queries/programs';
import { getHeroSectionMedia, type HeroSectionMedia } from '../../lib/supabase/queries/siteContent';
import type { Program } from '../../types/database';

const initialHeroMedia: HeroSectionMedia = {
  mediaUrl: "",
  mediaType: "image",
  posterUrl: null,
  imageUrls: [],
};

const HERO_IMAGE_INTERVAL_MS = 3000;
const HERO_IMAGE_TRANSITION_MS = 700;
const heroMediaClassName = "absolute inset-0 h-full min-h-full w-full min-w-full max-w-none object-cover object-center";
const heroSlideImageClassName = "h-full min-h-full w-full min-w-full flex-none object-cover object-center";

function playHeroVideo(video: HTMLVideoElement) {
  try {
    const playResult = video.play() as Promise<void> | undefined;
    if (playResult && typeof playResult.catch === "function") {
      void playResult.catch(() => {});
    }
  } catch {
    // Some mobile in-app browsers delay autoplay until enough data is buffered.
  }
}

export default function Home() {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [heroMedia, setHeroMedia] = useState<HeroSectionMedia>(initialHeroMedia);
  const [heroImageIndex, setHeroImageIndex] = useState(0);
  const [isHeroTrackResetting, setIsHeroTrackResetting] = useState(false);
  const [isHeroVideoReady, setIsHeroVideoReady] = useState(initialHeroMedia.mediaType !== "video");
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);
  const heroImageResetTimeoutRef = useRef<number | null>(null);
  const programCarouselRef = useRef<HTMLDivElement | null>(null);
  const programCarouselIndexRef = useRef(0);
  const programCarouselResetRef = useRef<number | null>(null);
  const featuredPrograms = programs;
  const carouselPrograms = useMemo(
    () => featuredPrograms.length > 1 ? [...featuredPrograms, ...featuredPrograms] : featuredPrograms,
    [featuredPrograms],
  );
  const heroImageUrls = useMemo(() => {
    if (heroMedia.mediaType !== "image") return [];

    const seen = new Set<string>();
    return [
      ...(heroMedia.imageUrls ?? []),
      heroMedia.mediaUrl,
    ].filter((url) => {
      if (!url || seen.has(url)) return false;
      seen.add(url);
      return true;
    });
  }, [heroMedia.imageUrls, heroMedia.mediaType, heroMedia.mediaUrl]);
  const heroSlideUrls = useMemo(
    () => heroImageUrls.length > 1 ? [...heroImageUrls, heroImageUrls[0]] : heroImageUrls,
    [heroImageUrls],
  );

  useEffect(() => {
    const load = async () => {
      const [rows, media] = await Promise.all([
        getPrograms(),
        getHeroSectionMedia(),
      ]);
      setPrograms(rows);
      if (media) setHeroMedia(media);
    };
    void load();
  }, []);

  useEffect(() => {
    setIsHeroVideoReady(heroMedia.mediaType !== "video");

    if (heroMedia.mediaType !== "video") return;

    const video = heroVideoRef.current;
    if (!video) return;

    video.muted = true;
    video.playsInline = true;
    playHeroVideo(video);
  }, [heroMedia.mediaType, heroMedia.mediaUrl]);

  useEffect(() => {
    if (heroImageResetTimeoutRef.current) {
      window.clearTimeout(heroImageResetTimeoutRef.current);
      heroImageResetTimeoutRef.current = null;
    }
    setIsHeroTrackResetting(false);
    setHeroImageIndex(0);
  }, [heroImageUrls]);

  useEffect(() => {
    if (heroImageUrls.length <= 1) return;

    const intervalId = window.setInterval(() => {
      setIsHeroTrackResetting(false);
      setHeroImageIndex((current) => {
        const nextIndex = current + 1;

        if (heroImageResetTimeoutRef.current) {
          window.clearTimeout(heroImageResetTimeoutRef.current);
        }

        if (nextIndex >= heroImageUrls.length) {
          heroImageResetTimeoutRef.current = window.setTimeout(() => {
            setIsHeroTrackResetting(true);
            setHeroImageIndex(0);

            heroImageResetTimeoutRef.current = window.setTimeout(() => {
              setIsHeroTrackResetting(false);
              heroImageResetTimeoutRef.current = null;
            }, 50);
          }, HERO_IMAGE_TRANSITION_MS);
        }

        return nextIndex;
      });
    }, HERO_IMAGE_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
      if (heroImageResetTimeoutRef.current) {
        window.clearTimeout(heroImageResetTimeoutRef.current);
        heroImageResetTimeoutRef.current = null;
      }
    };
  }, [heroImageUrls.length]);

  useEffect(() => {
    programCarouselIndexRef.current = 0;
    if (programCarouselRef.current) {
      programCarouselRef.current.scrollLeft = 0;
    }
  }, [featuredPrograms.length]);

  useEffect(() => {
    if (featuredPrograms.length <= 1) return;

    const intervalId = window.setInterval(() => {
      const carousel = programCarouselRef.current;
      const firstCard = carousel?.querySelector<HTMLElement>('[data-testid="home-program-card"]');
      if (!carousel || !firstCard) return;

      const styles = window.getComputedStyle(carousel);
      const gap = Number.parseFloat(styles.columnGap || styles.gap || "0") || 0;
      const step = firstCard.getBoundingClientRect().width + gap;

      if (step <= 1) return;

      const originalWidth = step * featuredPrograms.length;
      programCarouselIndexRef.current += 1;

      if (programCarouselResetRef.current) {
        window.clearTimeout(programCarouselResetRef.current);
      }

      carousel.scrollTo({
        left: programCarouselIndexRef.current * step,
        behavior: "smooth",
      });

      if (programCarouselIndexRef.current >= featuredPrograms.length) {
        programCarouselResetRef.current = window.setTimeout(() => {
          const activeCarousel = programCarouselRef.current;
          if (!activeCarousel) return;

          activeCarousel.scrollLeft = activeCarousel.scrollLeft - originalWidth;
          programCarouselIndexRef.current -= featuredPrograms.length;
        }, 900);
      }
    }, 5000);

    return () => {
      window.clearInterval(intervalId);
      if (programCarouselResetRef.current) {
        window.clearTimeout(programCarouselResetRef.current);
      }
    };
  }, [featuredPrograms.length]);

  return (
    <div className="bg-[var(--color-pale-canvas)] text-[var(--color-deep-forest)]">
      {/* Hero Section */}
      <section data-testid="home-hero" className="relative h-[calc(100dvh-4rem)] min-h-[calc(100dvh-4rem)] w-full overflow-hidden bg-black md:h-screen md:min-h-[680px]">
        {heroMedia.mediaType === "image" ? (
          <div
            aria-hidden="true"
            data-testid="hero-image-track"
            className={`absolute inset-0 flex h-full w-full ${isHeroTrackResetting ? "transition-none" : "transition-transform duration-700 ease-in-out"}`}
            style={{ transform: `translate3d(-${heroImageIndex * 100}%, 0, 0)` }}
          >
            {heroSlideUrls.map((url, index) => (
              <img
                key={`${url}-${index}`}
                src={url}
                alt=""
                data-testid="hero-slide-image"
                loading={index === 0 ? "eager" : "lazy"}
                className={heroSlideImageClassName}
              />
            ))}
          </div>
        ) : (
          <video
            ref={heroVideoRef}
            data-testid="hero-video"
            key={heroMedia.mediaUrl || "runway-video"}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            disablePictureInPicture
            controlsList="nodownload noplaybackrate noremoteplayback"
            poster={heroMedia.posterUrl || undefined}
            onLoadedData={(event) => {
              setIsHeroVideoReady(true);
              playHeroVideo(event.currentTarget);
            }}
            onCanPlay={(event) => {
              playHeroVideo(event.currentTarget);
            }}
            onPlaying={() => setIsHeroVideoReady(true)}
            className={`${heroMediaClassName} transition-opacity duration-300 ${isHeroVideoReady ? "opacity-100" : "opacity-0"}`}
          >
            {heroMedia.mediaUrl ? <source src={heroMedia.mediaUrl} type="video/mp4" /> : null}
          </video>
        )}
        <div className="absolute inset-x-0 bottom-0 px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-6 md:px-12 md:pb-16">
          <div className="mx-auto w-full max-w-md md:mx-0 md:max-w-4xl">
            <div className="grid grid-cols-1 gap-3 min-[380px]:grid-cols-2 md:flex md:flex-wrap">
              <Link
                to="/programs"
                className="foudre-button w-full text-sm md:w-auto md:text-base"
              >
                Explore Program <ArrowRight size={16} />
              </Link>
              <Link
                to="/contact"
                className="inline-flex w-full items-center justify-center gap-2 rounded-[10px] border border-[var(--color-foudre-pink)] bg-[rgba(255,248,246,0.74)] px-[13px] py-[11px] text-sm font-bold uppercase leading-tight text-[var(--color-deep-forest)] transition-colors hover:bg-[var(--color-foudre-pink)] hover:text-[var(--color-pale-canvas)] md:w-auto md:bg-transparent md:text-base"
              >
                Apply Now
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Programs */}
      <section data-testid="home-programs" className="border-t border-[rgba(0,82,45,0.18)] bg-[var(--color-pale-canvas)] px-4 py-14 text-[var(--color-deep-forest)] sm:px-6 md:px-12 md:py-20">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8 flex items-end justify-between border-b border-[rgba(0,82,45,0.18)] pb-5 md:mb-12 md:pb-6">
            <h2 className="foudre-title-sm">Program</h2>
            <Link to="/programs" className="foudre-link hidden md:flex text-sm">
              View All <ArrowRight size={16} />
            </Link>
          </div>

          <div className="relative overflow-hidden">
            <div
              ref={programCarouselRef}
              data-testid="home-program-carousel"
              className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none] md:gap-4 [&::-webkit-scrollbar]:hidden"
            >
              {carouselPrograms.map((program, index) => (
                <motion.div
                  key={`${program.id}-${index}`}
                  data-testid="home-program-card"
                  initial={false}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.15 }}
                  className="foudre-card group relative min-w-[78%] snap-start cursor-pointer sm:min-w-[48%] lg:min-w-[31.5%] xl:min-w-[23.5%]"
                >
                  <Link to="/programs" className="block relative aspect-[3/4] overflow-hidden bg-[var(--color-deep-forest)]">
                    <img
                      src={program.thumbnail_url || ''}
                      alt={program.title}
                      className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[rgba(0,82,45,0.76)] via-transparent to-transparent" />

                    <div className="absolute bottom-0 left-0 right-0 p-3 text-[var(--color-pale-canvas)]">
                      <h3 className="border-b-2 border-[var(--color-bubblegum-blush)] pb-1 font-[var(--font-beni)] text-[clamp(1.65rem,7vw,1.875rem)] font-black uppercase leading-[0.86] tracking-normal md:text-3xl">{program.title}</h3>
                      {program.subtitle ? (
                        <p className="mt-1 text-[10px] font-bold uppercase tracking-normal text-[rgba(255,248,246,0.72)] md:text-[11px]">{program.subtitle}</p>
                      ) : null}
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="mt-10 text-center md:hidden">
            <Link to="/programs" className="foudre-link text-sm">
              View All <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* About Teaser */}
      <section className="border-t border-[rgba(0,82,45,0.18)] bg-white px-4 py-14 text-[var(--color-deep-forest)] sm:px-6 md:px-12 md:py-20">
        <div className="max-w-7xl mx-auto grid grid-cols-1 items-center gap-10 md:grid-cols-2 md:gap-16">
          <div className="order-2 md:order-1">
            <p className="foudre-eyebrow">Training System</p>
            <h2 className="foudre-title-sm mb-6">
              We scout. We develop. We manage.
            </h2>
            <p className="mb-8 whitespace-pre-line text-base leading-[1.45] text-[rgba(0,82,45,0.72)]">
              {`시니어 모델로 인생의 두 번째 런웨이를 준비하는 분들께는 새로운 도전의 기회를,

브랜드와 기업에는 깊이 있는 가치를 전하는 든든한 파트너가 되겠습니다`}
            </p>
            <Link
              to="/about"
              className="foudre-link text-sm"
            >
              Read Our Story
            </Link>
          </div>
          <div className="foudre-photo-frame order-1 h-[340px] sm:h-[420px] md:order-2 md:h-[500px]">
            <img
              src="/about-academy.png"
              alt="Office Architecture"
              className="w-full h-full object-cover grayscale transition-all duration-700 hover:grayscale-0"
            />
          </div>
        </div>
      </section>

      {/* Newsletter / CTA */}
      <section data-testid="home-cta" className="border-y border-[rgba(0,82,45,0.18)] bg-[var(--color-foudre-pink)] px-4 py-14 text-center text-[var(--color-pale-canvas)] sm:px-6 md:px-12 md:py-20">
        <div className="max-w-2xl mx-auto">
          <p className="mb-4 text-sm font-bold uppercase tracking-normal text-[var(--color-ash-whisper)]">Open Call</p>
          <h2 className="mb-6 font-[var(--font-beni)] text-[clamp(3.25rem,16vw,8rem)] font-black uppercase leading-[0.78] tracking-normal md:leading-[0.72]">Become a Model</h2>
          <p className="mb-10 text-base leading-[1.45] text-[rgba(255,248,246,0.82)]">
            We are always looking for new faces. If you think you have what it takes, apply now.
          </p>
          <Link
            to="/contact"
            className="inline-flex items-center justify-center rounded-[10px] bg-[var(--color-bubblegum-blush)] px-5 py-4 text-base font-bold uppercase leading-tight text-[var(--color-pale-canvas)] transition-colors hover:bg-[var(--color-deep-forest)]"
          >
            Apply Now
          </Link>
        </div>
      </section>

      {/* Contact Info */}
      <section className="bg-white px-4 py-12 text-[var(--color-deep-forest)] sm:px-6 md:px-12 md:py-16">
        <div className="max-w-7xl mx-auto grid grid-cols-1 gap-7 md:grid-cols-3 md:gap-8">
          <div className="space-y-3 border-l-2 border-[var(--color-foudre-pink)] pl-4">
            <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-normal text-[rgba(0,82,45,0.72)]">
              <Phone size={16} /> Phone
            </h3>
            <a href="tel:02-6369-2580" className="block text-lg font-bold hover:text-[var(--color-foudre-pink)] transition-colors">
              02.6369.2580
            </a>
          </div>

          <div className="space-y-3 border-l-2 border-[var(--color-foudre-pink)] pl-4">
            <h3 className="text-sm font-bold uppercase tracking-normal text-[rgba(0,82,45,0.72)]">Follow</h3>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <a
                href="https://www.instagram.com/k_modelcrew"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[var(--color-deep-forest)] hover:text-[var(--color-foudre-pink)] transition-colors"
              >
                <Instagram size={22} />
                <span className="text-sm font-bold">교수 및 강사진</span>
              </a>
              <a
                href="https://blog.naver.com/kookminkma2019"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[var(--color-deep-forest)] hover:text-[var(--color-foudre-pink)] transition-colors"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M16.273 12.845 7.376 0H0v24h7.727V11.155L16.624 24H24V0h-7.727v12.845Z"/></svg>
                <span className="text-sm font-bold">Blog</span>
              </a>
              <a
                href="https://www.instagram.com/kmodel_crew/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[var(--color-deep-forest)] transition-colors hover:text-[var(--color-foudre-pink)]"
              >
                <span className="inline-flex h-[22px] w-[22px] items-center justify-center rounded-[6px] bg-[radial-gradient(circle_at_30%_107%,#fdf497_0%,#fdf497_5%,#fd5949_45%,#d6249f_60%,#285aeb_90%)] text-white shadow-sm">
                  <Instagram size={15} strokeWidth={2.3} />
                </span>
                <span className="text-sm font-bold">K Model Crew</span>
              </a>
            </div>
          </div>

          <div className="space-y-3 border-l-2 border-[var(--color-foudre-pink)] pl-4">
            <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-normal text-[rgba(0,82,45,0.72)]">
              <MapPin size={16} /> Address
            </h3>
            <p className="text-sm leading-relaxed text-[rgba(0,82,45,0.72)]">
              서울특별시 강남구 논현로72길 11<br />
              K Model Crew Academy
            </p>
          </div>
        </div>
        <div className="mt-10 border-t border-[rgba(0,82,45,0.14)] pt-6 text-center">
          <PolicyLinks className="justify-center" />
          <p className="mt-3 text-xs font-bold tracking-normal text-[rgba(0,82,45,0.56)]">
            Copyright ⓒ 2026 K Model Crew All rights reserved.
          </p>
        </div>
      </section>
    </div>
  );
}
