import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Users } from 'lucide-react';
import { LoadingState } from '../components/ui/LoadingState';
import { ErrorState } from '../components/ui/ErrorState';
import { EmptyState } from '../components/ui/EmptyState';
import OptimizedImage from '../components/ui/OptimizedImage';
import { getInstructors } from '../../lib/supabase/queries/programs';
import type { Instructor } from '../../types/database';

export default function Models() {
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<Instructor | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const rows = await getInstructors();
      setInstructors(rows);
    } catch {
      setError('강사진 데이터를 불러오지 못했습니다');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleImgError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    e.currentTarget.style.display = 'none';
  };

  return (
    <div className="foudre-page">
      <div className="foudre-container">
        <header className="foudre-header space-y-4">
          <p className="foudre-eyebrow">KMODEL Academy</p>
          <h1 className="foudre-title">Instructor</h1>
          <p className="foudre-copy">
            K모델크루 아카데미의 전문 교수진과 강사진을 소개합니다. 현장 경험이 풍부한 전문가들이 체계적인 커리큘럼으로 지도합니다.
          </p>
        </header>

        {loading ? (
          <LoadingState message="강사진을 불러오는 중..." />
        ) : error ? (
          <ErrorState message={error} onRetry={() => void load()} />
        ) : instructors.length === 0 ? (
          <EmptyState message="등록된 강사진이 없습니다" />
        ) : (
          <section data-testid="instructor-list" className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {instructors.map((instructor, index) => (
              <motion.div
                key={instructor.id}
                data-testid="instructor-card"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                className="foudre-card group cursor-pointer p-6"
                onClick={() => setLightbox(instructor)}
              >
                <div className="mx-auto mb-5 h-48 w-48 overflow-hidden rounded-full border-2 border-[var(--color-foudre-pink)] bg-[var(--color-deep-forest)] md:h-56 md:w-56">
                  {instructor.photo_url ? (
                    <OptimizedImage
                      src={instructor.photo_url}
                      alt={instructor.name}
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                      width={400}
                      loading="lazy"
                      onError={handleImgError}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[var(--color-bubblegum-blush)]">
                      <Users size={48} />
                    </div>
                  )}
                </div>
                <div className="text-center">
                  <h3 className="font-[var(--font-beni)] text-4xl font-black uppercase leading-[0.85] tracking-normal text-[var(--color-foudre-pink)]">{instructor.name}</h3>
                  <p className="mt-2 text-sm leading-[1.45] text-[rgba(0,82,45,0.72)]">{instructor.role}</p>
                </div>
              </motion.div>
            ))}
          </section>
        )}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[rgba(0,82,45,0.96)] flex items-center justify-center p-4 cursor-pointer"
            onClick={() => setLightbox(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative max-w-lg w-full"
              onClick={(e) => e.stopPropagation()}
            >
              {lightbox.photo_url && (
                <img
                  src={lightbox.photo_url}
                  alt={lightbox.name}
                  className="w-full h-auto max-h-[80vh] object-contain"
                  onError={handleImgError}
                />
              )}
              <div className="text-center mt-4 text-[var(--color-pale-canvas)]">
                <h3 className="font-[var(--font-beni)] text-5xl uppercase leading-[0.85] tracking-normal">{lightbox.name}</h3>
                <p className="text-sm text-[rgba(255,248,246,0.72)] mt-1">{lightbox.role}</p>
              </div>
            </motion.div>
            <button
              onClick={() => setLightbox(null)}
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
