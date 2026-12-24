-- ── 인증된 사용자(authenticated)에게 스토리지 업로드/수정/삭제 권한 부여 ──
-- Supabase SQL Editor에서 실행하세요.

-- 기존 서비스 전용 정책 삭제 (충돌 방지)
DROP POLICY IF EXISTS "service_write_instructors_storage" ON storage.objects;
DROP POLICY IF EXISTS "service_write_site_storage" ON storage.objects;
DROP POLICY IF EXISTS "service_update_instructors_storage" ON storage.objects;
DROP POLICY IF EXISTS "service_update_site_storage" ON storage.objects;

-- 인증된 사용자용 INSERT 정책
CREATE POLICY "auth_insert_instructors_storage" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'instructors');

CREATE POLICY "auth_insert_site_storage" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'site');

-- 인증된 사용자용 UPDATE 정책
CREATE POLICY "auth_update_instructors_storage" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'instructors');

CREATE POLICY "auth_update_site_storage" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'site');

-- 인증된 사용자용 DELETE 정책
CREATE POLICY "auth_delete_instructors_storage" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'instructors');

CREATE POLICY "auth_delete_site_storage" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'site');
