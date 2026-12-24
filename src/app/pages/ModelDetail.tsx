import { useParams, Link } from 'react-router';
import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Instagram } from 'lucide-react';
import { LoadingState } from '../components/ui/LoadingState';
import { ErrorState } from '../components/ui/ErrorState';
import { EmptyState } from '../components/ui/EmptyState';
import { getModelById } from '../../lib/supabase/queries/models';
import type { Model } from '../../types/database';

const SPEC_FIELDS: Array<{ label: string; key: keyof Model }> = [
  { label: 'Height', key: 'height' },
  { label: 'Bust', key: 'bust' },
  { label: 'Waist', key: 'waist' },
  { label: 'Hips', key: 'hips' },
  { label: 'Shoe', key: 'shoe' },
  { label: 'Hair', key: 'hair' },
  { label: 'Eyes', key: 'eyes' },
];

export default function ModelDetail() {
  const { id } = useParams();
  const [model, setModel] = useState<Model | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    if (!id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const row = await getModelById(id);
      setModel(row);
    } catch {
      setError('모델 정보를 불러오지 못했습니다');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [id]);

  if (loading) {
    return <LoadingState message="모델 정보를 불러오는 중..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={() => void load()} />;
  }

  if (!model) {
    return (
      <EmptyState
        title="모델을 찾을 수 없습니다"
        message="요청하신 모델이 존재하지 않거나 삭제되었습니다"
        actionLabel="모델 목록으로"
        onAction={() => { window.location.href = '/models'; }}
      />
    );
  }

  const displaySpec = (value: string): string => value || '-';

  return (
    <div data-testid="model-detail" className="foudre-page">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <Link to="/models" className="foudre-link mb-8 text-sm">
          <ArrowLeft size={16} /> Back to Models
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mb-24">
          {/* Main Image + Spec Sheet */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="foudre-photo-frame mb-8 aspect-[3/4]"
            >
              <img
                src={model.image}
                alt={model.name}
                className="w-full h-full object-cover"
              />
            </motion.div>

            <div className="foudre-panel p-8">
              <h1 className="mb-2 font-[var(--font-beni)] text-6xl font-black uppercase leading-[0.78] tracking-normal text-[var(--color-foudre-pink)]">{model.name}</h1>
              <p className="mb-6 text-sm font-bold uppercase tracking-normal text-[var(--color-foudre-pink)]">{model.category}</p>

              <div data-testid="spec-sheet" className="grid grid-cols-2 gap-y-4 border-t border-[rgba(0,82,45,0.18)] pt-6 text-sm font-bold uppercase tracking-normal">
                {SPEC_FIELDS.map(({ label, key }) => (
                  <div key={key} className="contents">
                    <div className="text-[rgba(0,82,45,0.62)]">{label}</div>
                    <div className="text-right font-bold">{displaySpec(model[key] as string)}</div>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex justify-center border-t border-[rgba(0,82,45,0.18)] pt-6">
                <a href="#" className="flex items-center gap-2 text-sm font-bold uppercase tracking-normal transition-colors hover:text-[var(--color-foudre-pink)]">
                  <Instagram size={18} /> @{model.name.toLowerCase().replace(/\s+/g, '_')}
                </a>
              </div>

              <button
                data-testid="cta-download"
                className="foudre-button mt-8 w-full text-sm"
              >
                Download Composite Card
              </button>

              <button
                data-testid="cta-book"
                className="mt-3 w-full rounded-[10px] border border-[var(--color-foudre-pink)] px-[13px] py-[11px] text-sm font-bold uppercase leading-tight text-[var(--color-deep-forest)] transition-colors hover:bg-[var(--color-foudre-pink)] hover:text-[var(--color-pale-canvas)]"
              >
                Book This Model
              </button>
            </div>
          </div>

          {/* Portfolio Gallery */}
          <div className="lg:col-span-2">
            <h2 className="mb-8 border-b border-[rgba(0,82,45,0.18)] pb-4 font-[var(--font-beni)] text-5xl uppercase leading-[0.85] tracking-normal text-[var(--color-foudre-pink)]">Portfolio</h2>

            <div data-testid="portfolio-gallery" className="columns-1 md:columns-2 gap-4 space-y-4">
              {model.portfolio.map((img, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="foudre-photo-frame break-inside-avoid"
                >
                  <img
                    src={img}
                    alt={`${model.name} portfolio ${index + 1}`}
                    className="w-full h-auto object-cover hover:scale-105 transition-transform duration-700"
                  />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
