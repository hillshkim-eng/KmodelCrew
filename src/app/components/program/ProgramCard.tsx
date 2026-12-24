import { Link } from 'react-router';

import OptimizedImage from '../ui/OptimizedImage';
import type { Program } from '../../../types/database';

interface ProgramCardProps {
  program: Program;
}

const formatTuition = (program: Program): string =>
  program.tuition_label ?? (program.price_krw == null ? '상담 문의' : `${program.price_krw.toLocaleString('ko-KR')}원`);

export default function ProgramCard({ program }: ProgramCardProps) {
  return (
    <article className="foudre-card group">
      <Link to={`/programs/${program.id}`} className="block">
        <div className="aspect-[3/4] overflow-hidden bg-[var(--color-deep-forest)]">
          {program.thumbnail_url ? (
            <OptimizedImage
              src={program.thumbnail_url}
              alt={program.title}
              className="w-full h-full object-cover object-top transition-transform duration-700 hover:scale-105"
              loading="lazy"
            />
          ) : null}
        </div>
        <div className="space-y-3 p-6">
          <h2 className="border-b-2 border-[var(--color-foudre-pink)] pb-2 font-[var(--font-beni)] text-4xl font-black uppercase leading-[0.82] tracking-normal text-[var(--color-foudre-pink)]">{program.title}</h2>
          {program.subtitle ? <p className="text-xs font-bold uppercase tracking-normal text-[var(--color-foudre-pink)]">{program.subtitle}</p> : null}
          <p className="text-sm leading-[1.45] text-[rgba(0,82,45,0.72)]">{program.target_audience}</p>
          <p className="text-sm font-bold text-[var(--color-deep-forest)]">
            {formatTuition(program)} · {program.duration_weeks}주 과정
          </p>
          <p className="foudre-link text-sm">상세 보기</p>
        </div>
      </Link>
    </article>
  );
}
