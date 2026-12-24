import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import clsx from 'clsx';
import { Trophy, Building2 } from 'lucide-react';
import { LoadingState } from '../components/ui/LoadingState';
import { ErrorState } from '../components/ui/ErrorState';
import { EmptyState } from '../components/ui/EmptyState';
import OptimizedImage from '../components/ui/OptimizedImage';
import { getGalleryImages } from '../../lib/supabase/queries/gallery';
import type { GalleryImage } from '../../lib/supabase/queries/gallery';

type GalleryTab = 'awards' | 'academy';

const tabs: { key: GalleryTab; label: string; icon: React.ReactNode }[] = [
  { key: 'awards', label: '수상 내역', icon: <Trophy size={16} /> },
  { key: 'academy', label: '학원 사진', icon: <Building2 size={16} /> },
];

export default function Gallery() {
  const [activeTab, setActiveTab] = useState<GalleryTab>('awards');
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  const load = async (tab: GalleryTab) => {
    setLoading(true);
    setError(null);
    try {
      const sectionMap = {
        awards: 'awards' as const,
        academy: 'academy_gallery' as const,
      };
      const data = await getGalleryImages(sectionMap[tab]);
      setImages(data);
    } catch {
      setError('갤러리를 불러오지 못했습니다');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load(activeTab);
  }, [activeTab]);

  return (
    <div className="foudre-page">
      <div className="foudre-container">
        {/* Header */}
        <div className="foudre-header">
          <p className="foudre-eyebrow">Archive</p>
          <h1 className="foudre-title">Gallery</h1>
          <p className="foudre-copy mt-4">K모델크루 아카데미의 활동과 성과를 확인하세요.</p>
        </div>

        {/* Tab Navigation */}
        <div data-testid="gallery-tabs" className="flex flex-wrap gap-2 mb-12">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={clsx(
                "inline-flex items-center gap-2 border px-[13px] py-[11px] text-sm font-bold uppercase tracking-normal transition-colors duration-200",
                activeTab === tab.key
                  ? "rounded-[10px] border-[var(--color-foudre-pink)] bg-[var(--color-foudre-pink)] text-[var(--color-pale-canvas)]"
                  : "rounded-[10px] border-[rgba(0,82,45,0.18)] text-[rgba(0,82,45,0.72)] hover:border-[var(--color-foudre-pink)] hover:text-[var(--color-foudre-pink)]"
              )}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        {loading ? (
          <LoadingState message="갤러리를 불러오는 중..." />
        ) : error ? (
          <ErrorState message={error} onRetry={() => void load(activeTab)} />
        ) : images.length === 0 ? (
          <EmptyState message="이 카테고리에 등록된 사진이 없습니다" />
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div data-testid="gallery-grid" className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
                {images.map((image, index) => (
                  <motion.div
                    key={image.id}
                    data-testid="gallery-item"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.5) }}
                    className="foudre-card group break-inside-avoid cursor-pointer"
                    onClick={() => setLightboxImage(image.imageUrl)}
                  >
                    <OptimizedImage
                      src={image.imageUrl}
                      alt={image.altText}
                      className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-105"
                      width={500}
                      loading="lazy"
                      onError={() => setImages((prev) => prev.filter((item) => item.id !== image.id))}
                    />
                    {image.altText && (
                      <div className="bg-white p-3">
                        <p className="border-l-2 border-[var(--color-foudre-pink)] pl-3 text-xs font-bold tracking-normal text-[var(--color-deep-forest)]">{image.altText}</p>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxImage && (
          <motion.div
            data-testid="gallery-lightbox"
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
