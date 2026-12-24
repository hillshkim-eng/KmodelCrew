-- ============================================================
-- KModel Agency: 전체 DB 스키마 + Storage 생성
-- Supabase Dashboard > SQL Editor에 복사하여 실행하세요
-- ============================================================

-- 1. instructors (강사진)
CREATE TABLE IF NOT EXISTS instructors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  role VARCHAR(100),
  bio TEXT,
  photo_url TEXT,
  is_active BOOLEAN DEFAULT true,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. programs (프로그램)
CREATE TABLE IF NOT EXISTS programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(100) NOT NULL,
  subtitle VARCHAR(200),
  target_audience VARCHAR(100),
  duration_weeks INTEGER DEFAULT 8,
  capacity INTEGER,
  price_krw INTEGER,
  tuition_label VARCHAR(200),
  thumbnail_url TEXT,
  description TEXT,
  instructor_id UUID REFERENCES instructors(id),
  is_active BOOLEAN DEFAULT true,
  display_order INTEGER DEFAULT 0,
  starts_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 3. program_curriculum (커리큘럼)
CREATE TABLE IF NOT EXISTS program_curriculum (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id UUID REFERENCES programs(id) ON DELETE CASCADE,
  week INTEGER NOT NULL,
  title VARCHAR(200) NOT NULL,
  summary TEXT,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 4. models (모델)
CREATE TABLE IF NOT EXISTS models (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  category VARCHAR(20) NOT NULL DEFAULT 'Women',
  height VARCHAR(20) NOT NULL DEFAULT '',
  bust VARCHAR(20),
  waist VARCHAR(20),
  hips VARCHAR(20),
  shoe VARCHAR(20),
  hair VARCHAR(50),
  eyes VARCHAR(50),
  primary_image_url TEXT,
  is_active BOOLEAN DEFAULT true,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 5. model_images (모델 포트폴리오)
CREATE TABLE IF NOT EXISTS model_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  model_id UUID REFERENCES models(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 6. site_content (사이트 콘텐츠)
CREATE TABLE IF NOT EXISTS site_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key VARCHAR(100) UNIQUE NOT NULL,
  title VARCHAR(200),
  content TEXT,
  metadata JSONB DEFAULT '{}',
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 7. content_images (콘텐츠 이미지)
CREATE TABLE IF NOT EXISTS content_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content_id UUID REFERENCES site_content(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  alt_text VARCHAR(200),
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE content_images
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();

-- 8. inquiries (상담 신청)
CREATE TABLE IF NOT EXISTS inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  program_id UUID REFERENCES programs(id),
  message TEXT,
  status VARCHAR(20) DEFAULT 'new',
  privacy_agreed BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ── 인덱스 ──────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_models_active ON models (is_active, display_order);
CREATE INDEX IF NOT EXISTS idx_model_images_model ON model_images (model_id, display_order);
CREATE INDEX IF NOT EXISTS idx_programs_active ON programs (is_active, display_order);
CREATE INDEX IF NOT EXISTS idx_content_images_content ON content_images (content_id, display_order);
CREATE INDEX IF NOT EXISTS idx_content_images_content_created ON content_images (content_id, created_at DESC, display_order);
CREATE INDEX IF NOT EXISTS idx_inquiries_status ON inquiries (status, created_at DESC);

-- ── RLS ─────────────────────────────────────────────
ALTER TABLE instructors ENABLE ROW LEVEL SECURITY;
ALTER TABLE programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE program_curriculum ENABLE ROW LEVEL SECURITY;
ALTER TABLE models ENABLE ROW LEVEL SECURITY;
ALTER TABLE model_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE inquiries ENABLE ROW LEVEL SECURITY;

-- Public SELECT
CREATE POLICY "public_read_instructors" ON instructors FOR SELECT USING (true);
CREATE POLICY "public_read_programs" ON programs FOR SELECT USING (true);
CREATE POLICY "public_read_curriculum" ON program_curriculum FOR SELECT USING (true);
CREATE POLICY "public_read_models" ON models FOR SELECT USING (true);
CREATE POLICY "public_read_model_images" ON model_images FOR SELECT USING (true);
CREATE POLICY "public_read_site_content" ON site_content FOR SELECT USING (true);
CREATE POLICY "public_read_content_images" ON content_images FOR SELECT USING (true);
CREATE POLICY "public_insert_inquiries" ON inquiries FOR INSERT WITH CHECK (true);

-- Service role full access
CREATE POLICY "service_all_instructors" ON instructors FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "service_all_programs" ON programs FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "service_all_curriculum" ON program_curriculum FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "service_all_models" ON models FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "service_all_model_images" ON model_images FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "service_all_site_content" ON site_content FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "service_all_content_images" ON content_images FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "service_all_inquiries" ON inquiries FOR ALL USING (auth.role() = 'service_role');

-- ── site_content 초기 데이터 ──────────────────────────
INSERT INTO site_content (key, title, content, metadata) VALUES
  ('awards', '수상 내역', '소속 모델들의 수상 기록입니다.', '{}'),
  ('academy_gallery', '학원 사진', 'K모델크루 아카데미 시설 사진입니다.', '{}'),
  ('activities_gallery', '활동 현황', '소속 모델들의 활동 현황 사진입니다.', '{}'),
  ('directions_map', '오시는 길', '아카데미 오시는 길 안내입니다.', '{}'),
  ('about_intro', '회사 소개', 'K모델크루 아카데미는 시니어 세대가 모델의 꿈을 실현할 수 있도록 돕습니다.', '{}'),
  ('about_philosophy', '교육 철학', '개인의 개성과 매력을 발견하고 전문 모델로 성장할 수 있도록 체계적으로 교육합니다.', '{}')
ON CONFLICT (key) DO NOTHING;

-- ── Storage 버킷 ──────────────────────────────────────
INSERT INTO storage.buckets (id, name, public) VALUES
  ('instructors', 'instructors', true),
  ('site', 'site', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies: public read
CREATE POLICY "public_read_instructors_storage" ON storage.objects FOR SELECT USING (bucket_id = 'instructors');
CREATE POLICY "public_read_site_storage" ON storage.objects FOR SELECT USING (bucket_id = 'site');

-- Storage policies: authenticated user write (INSERT/UPDATE/DELETE)
CREATE POLICY "auth_insert_instructors_storage" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'instructors');
CREATE POLICY "auth_insert_site_storage" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'site');
CREATE POLICY "auth_update_instructors_storage" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'instructors');
CREATE POLICY "auth_update_site_storage" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'site');
CREATE POLICY "auth_delete_instructors_storage" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'instructors');
CREATE POLICY "auth_delete_site_storage" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'site');

-- Storage policies: service role write (legacy, kept for seed scripts)
CREATE POLICY "service_write_instructors_storage" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'instructors');
CREATE POLICY "service_write_site_storage" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'site');
CREATE POLICY "service_update_instructors_storage" ON storage.objects FOR UPDATE USING (bucket_id = 'instructors');
CREATE POLICY "service_update_site_storage" ON storage.objects FOR UPDATE USING (bucket_id = 'site');
