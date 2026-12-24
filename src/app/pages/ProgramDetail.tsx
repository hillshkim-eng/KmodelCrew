import { useParams } from 'react-router';
import { useEffect, useState } from 'react';
import { LoadingState } from '../components/ui/LoadingState';
import { ErrorState } from '../components/ui/ErrorState';
import { EmptyState } from '../components/ui/EmptyState';
import { getProgramByIdWithInstructor } from '../../lib/supabase/queries/programs';
import type { Program, Instructor } from '../../types/database';

export default function ProgramDetail() {
  const { id } = useParams<{ id: string }>();
  const [program, setProgram] = useState<Program | null>(null);
  const [instructor, setInstructor] = useState<Instructor | null>(null);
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
      const result = await getProgramByIdWithInstructor(id);
      setProgram(result.program);
      setInstructor(result.instructor);
    } catch {
      setError('프로그램 정보를 불러오지 못했습니다');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [id]);

  if (loading) {
    return <LoadingState message="프로그램 정보를 불러오는 중..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={() => void load()} />;
  }

  if (!program) {
    return (
      <EmptyState
        title="프로그램을 찾을 수 없습니다"
        message="요청하신 프로그램이 존재하지 않거나 삭제되었습니다"
        actionLabel="프로그램 목록으로"
        onAction={() => { window.location.href = '/programs'; }}
      />
    );
  }

  const sortedCurriculum = [...program.curriculum].sort((a, b) => a.week - b.week);

  return (
    <div data-testid="program-detail" className="foudre-page">
      <div className="max-w-4xl mx-auto space-y-12">
        <header className="foudre-header space-y-4">
          <h1 className="foudre-title">{program.title}</h1>
          <p className="foudre-eyebrow">{program.target_audience}</p>
          <p className="foudre-copy">{program.description}</p>
          <div className="mt-3 space-y-1 border-l-2 border-[var(--color-foudre-pink)] pl-4 text-sm text-[rgba(0,82,45,0.72)]">
            <p>Duration: {program.duration_weeks} weeks</p>
            <p data-testid="instructor-info">
              Instructor: {instructor?.name ?? 'TBD'}
            </p>
            <p data-testid="tuition-info">
              Tuition: {program.tuition_label ?? (program.price_krw == null ? '상담 문의' : `${program.price_krw.toLocaleString('ko-KR')}원`)}
            </p>
            <p data-testid="capacity-info">Capacity: {program.capacity == null ? '제한 없음' : program.capacity}</p>
          </div>
          <a href="/contact" className="foudre-button mt-4">
            Apply now
          </a>
        </header>

        {sortedCurriculum.length > 0 && (
          <section>
            <h2 className="foudre-title-sm mb-4">Curriculum</h2>
            <div data-testid="curriculum-list" className="foudre-panel divide-y divide-[rgba(0,82,45,0.18)] p-0">
              {sortedCurriculum.map((item) => (
                <article key={item.id} className="p-4 md:p-6 space-y-1">
                  <p data-testid="curriculum-week" className="text-sm font-bold uppercase tracking-normal text-[var(--color-foudre-pink)]">Week {item.week}</p>
                  <h3 className="text-xl font-bold leading-[1.2]">{item.title}</h3>
                  <p className="text-sm leading-[1.45] text-[rgba(0,82,45,0.72)]">{item.summary}</p>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
