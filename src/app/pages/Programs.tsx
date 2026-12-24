import { useEffect, useState } from 'react';
import ProgramCard from '../components/program/ProgramCard';
import { LoadingState } from '../components/ui/LoadingState';
import { ErrorState } from '../components/ui/ErrorState';
import { EmptyState } from '../components/ui/EmptyState';
import { getPrograms } from '../../lib/supabase/queries/programs';
import type { Program } from '../../types/database';

export default function Programs() {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const loadedPrograms = await getPrograms();
      setPrograms(loadedPrograms);
    } catch {
      setError('프로그램 데이터를 불러오지 못했습니다');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  return (
    <div className="foudre-page">
      <div className="foudre-container">
        <header className="foudre-header space-y-4">
          <p className="foudre-eyebrow">KMODEL Academy</p>
          <h1 className="foudre-title">Program</h1>
          <p className="foudre-copy">
            K모델크루 아카데미의 전문 교수진과 강사진을 소개합니다. 현장 경험이 풍부한 전문가들이 체계적인 커리큘럼으로 지도합니다.
          </p>
        </header>

        {loading ? (
          <LoadingState message="프로그램을 불러오는 중..." />
        ) : error ? (
          <ErrorState message={error} onRetry={() => void load()} />
        ) : programs.length === 0 ? (
          <EmptyState message="등록된 프로그램이 없습니다" />
        ) : (
          <section data-testid="program-list" className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {programs.map((program) => (
                <div key={program.id} data-testid="program-card">
                  <ProgramCard program={program} />
                </div>
              ))}
            </section>
        )}
      </div>
    </div>
  );
}
