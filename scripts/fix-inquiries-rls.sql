-- Contact 폼이 "문의 저장에 실패" 에러를 내는 문제를 해결하는 RLS 정책 패치
-- Docker Supabase Studio → SQL Editor에서 실행:
-- http://72.61.116.250:8000/project/default/sql

-- 기존 정책 (혹시 있을 경우) 제거 후 재생성
DROP POLICY IF EXISTS "public_insert_inquiries" ON inquiries;

-- 익명(anon) 사용자도 문의를 등록할 수 있도록 허용 (모든 role 대상)
CREATE POLICY "public_insert_inquiries"
  ON inquiries
  FOR INSERT
  TO public
  WITH CHECK (true);

-- service_role 전체 권한 정책 (이미 있을 수 있음 - 없으면 생성)
DROP POLICY IF EXISTS "service_all_inquiries" ON inquiries;
CREATE POLICY "service_all_inquiries"
  ON inquiries
  FOR ALL
  USING (auth.role() = 'service_role');

-- RLS가 켜져 있는지 확인
ALTER TABLE inquiries ENABLE ROW LEVEL SECURITY;
