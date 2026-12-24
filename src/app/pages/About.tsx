import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { getSiteContentByKey } from '../../lib/supabase/queries/siteContent';
import { getGalleryImages } from '../../lib/supabase/queries/gallery';
import type { GalleryImage } from '../../lib/supabase/queries/gallery';

type AboutContent = {
  intro: string;
  philosophy: string;
  individuality: string;
};

const collaborators = [
  {
    name: 'Lienjang Dental Clinic',
    koreanName: '리엔장치과의원',
    logoSrc: '/assets/partners/lienjang.png',
    logoWidth: 469,
    logoHeight: 91,
  },
  {
    name: 'Lay Back',
    koreanName: 'Lay Back',
    logoSrc: '/assets/partners/layback.png',
    logoWidth: 368,
    logoHeight: 218,
  },
  {
    name: 'Sunshine Garden Clinic',
    koreanName: '햇살담은뜰정원의원',
    logoSrc: '/assets/partners/sunshine-garden.png',
    logoWidth: 475,
    logoHeight: 103,
  },
];

export default function About() {
  const [activities, setActivities] = useState<GalleryImage[]>([]);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [content, setContent] = useState<AboutContent>({
    intro:
      'MODEL AGNCY represents the new wave of fashion. We are not just an agency; we are a creative force that shapes the industry through diversity, inclusivity, and unparalleled professionalism.',
    philosophy:
      'Founded in 2026, we have quickly become the go-to agency for international brands looking for fresh faces and authentic talent. Our models grace the covers of leading magazines and walk the most prestigious runways in Paris, Milan, New York, and Seoul.',
    individuality:
      'We believe in the power of individuality. Every model we represent has a unique story, and our mission is to amplify their voice through the art of fashion.',
  });

  useEffect(() => {
    const load = async () => {
      const [intro, philosophy] = await Promise.all([
        getSiteContentByKey('about_intro'),
        getSiteContentByKey('about_philosophy'),
      ]);

      setContent((prev) => ({
        intro: intro?.content?.trim() || prev.intro,
        philosophy: philosophy?.content?.trim() || prev.philosophy,
        individuality: prev.individuality,
      }));
    };

    void load();

    const loadActivities = async () => {
      const data = await getGalleryImages('activities_gallery');
      setActivities(data);
    };
    void loadActivities();
  }, []);

  return (
    <div className="foudre-page">
      <div className="foudre-container">
        <header className="foudre-header">
          <p className="foudre-eyebrow">Agency System</p>
          <h1 className="foudre-title">About Us</h1>
        </header>

        <div data-testid="about-content" className="foudre-panel grid grid-cols-1 items-start gap-8 md:grid-cols-2">
          <div className="space-y-6 text-base leading-[1.45] text-[rgba(0,82,45,0.78)]">
            <p>{content.intro}</p>
            <p>{content.philosophy}</p>
            <p>{content.individuality}</p>
          </div>

          <div className="space-y-8">
            <img
              src="/about-academy.png"
              alt="Our Office"
              className="foudre-photo-frame aspect-video w-full object-cover grayscale transition-all duration-700 hover:grayscale-0"
            />

            <div className="grid grid-cols-2 gap-8 text-sm">
              <div className="border-l-2 border-[var(--color-foudre-pink)] pl-4">
                <h3 className="mb-4 font-bold uppercase tracking-normal">Our Mission</h3>
                <p className="leading-[1.45] text-[rgba(0,82,45,0.72)]">To redefine beauty standards and provide a platform for diverse talent to shine globally.</p>
              </div>
              <div className="border-l-2 border-[var(--color-foudre-pink)] pl-4">
                <h3 className="mb-4 font-bold uppercase tracking-normal">Our Vision</h3>
                <p className="leading-[1.45] text-[rgba(0,82,45,0.72)]">To be the most respected and innovative model management company in the world.</p>
              </div>
            </div>
          </div>
        </div>

        <section
          id="collaborators"
          data-testid="about-collaborators"
          className="mt-20 border-y border-[rgba(0,82,45,0.18)] py-14 md:py-16"
        >
          <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_24rem] md:items-start">
            <div>
              <span className="inline-flex rounded-[6px] bg-[rgba(0,82,45,0.08)] px-3 py-1 font-mono text-xs font-bold uppercase tracking-normal text-[rgba(0,82,45,0.58)]">
                Collaborators
              </span>
              <h2 className="mt-4 font-[var(--font-beni)] text-[3.75rem] font-black uppercase leading-[0.82] tracking-normal text-[rgba(0,82,45,0.68)] md:whitespace-nowrap md:text-[4.75rem] lg:text-[5.25rem]">
                함께하는 협력사
              </h2>
            </div>
            <p className="text-base leading-[1.7] text-[rgba(0,82,45,0.58)] md:pt-16">
              교육, 의료, 라이프스타일 분야의 파트너와 함께 모델 문화 콘텐츠의 무대를 넓혀갑니다.
            </p>
          </div>

          <div
            className="mt-20 grid grid-cols-1 gap-14 md:grid-cols-3 md:items-end md:gap-10 lg:mt-28"
            aria-label="협력사 로고"
          >
            {collaborators.map((partner) => (
              <figure
                key={partner.name}
                className="flex min-h-[9.5rem] flex-col items-center justify-end gap-9 text-center"
              >
                <img
                  src={partner.logoSrc}
                  alt={`${partner.koreanName} 로고`}
                  width={partner.logoWidth}
                  height={partner.logoHeight}
                  loading="lazy"
                  decoding="async"
                  className="max-h-[6.5rem] w-auto max-w-full object-contain mix-blend-multiply"
                />
                <figcaption className="font-mono text-xs font-bold uppercase tracking-normal text-[rgba(0,82,45,0.45)]">
                  <p>{partner.name}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* 활동 현황 */}
        {activities.length > 0 && (
          <div data-testid="about-activities" className="mt-20 border-t border-[rgba(0,82,45,0.18)] pt-12">
            <h2 className="foudre-title-sm mb-4">활동 현황</h2>
            <p className="foudre-copy mb-12">K모델크루 아카데미의 다양한 활동을 소개합니다.</p>

            <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
              {activities.map((image, index) => (
                <motion.div
                  key={image.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.5) }}
                  className="foudre-card group break-inside-avoid cursor-pointer"
                  onClick={() => setLightboxImage(image.imageUrl)}
                >
                  <img
                    src={image.imageUrl}
                    alt=""
                    className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                    onError={() => setActivities((prev) => prev.filter((item) => item.id !== image.id))}
                  />
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[rgba(0,82,45,0.96)] flex items-center justify-center p-4 cursor-pointer"
            onClick={() => setLightboxImage(null)}
          >
            <motion.img
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              src={lightboxImage}
              alt=""
              className="max-w-full max-h-[90vh] object-contain"
              onClick={(e) => e.stopPropagation()}
            />
            <button
              onClick={() => setLightboxImage(null)}
              className="absolute top-6 right-6 text-[var(--color-pale-canvas)] text-3xl font-bold hover:text-[var(--color-bubblegum-blush)] transition-colors"
            >
              &times;
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
