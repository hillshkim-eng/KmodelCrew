# Hostinger Docker Supabase 운영 설계

## 원칙

이 프로젝트에서 DB와 Storage에 반영되는 데이터의 기준은 Hostinger VPS Docker 안의 self-hosted Supabase입니다.

- Supabase URL: `http://72.61.116.250:8000`
- Docker compose stack: `supabase`
- Public API gateway container: `supabase-kong`
- Database container: `supabase-db`
- Storage container: `supabase-storage`

Supabase Cloud 프로젝트나 로컬 임시 DB를 운영 기준으로 사용하지 않습니다.

## 환경 변수

브라우저, 관리자 화면, 시드/관리 스크립트는 모두 `.env.local`의 Supabase URL을 기준으로 동작합니다.

```env
VITE_SUPABASE_URL=http://72.61.116.250:8000
NEXT_PUBLIC_SUPABASE_URL=http://72.61.116.250:8000
VITE_SUPABASE_PUBLISHABLE_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
```

DB 반영 작업 전에는 아래 명령으로 연결 대상이 Hostinger Docker Supabase인지 확인합니다.

```bash
npm run db:check-target
```

## 애플리케이션 반영 흐름

- 공개 페이지 읽기: `src/lib/supabase/client.ts`가 `.env.local`의 Docker Supabase URL을 사용합니다.
- 관리자 로그인/쓰기: `src/lib/supabase/auth.ts`가 같은 Docker Supabase Auth를 사용합니다.
- 관리자 업로드: Storage bucket은 Docker Supabase의 `site`, `instructors` 등을 사용합니다.
- 히어로 영상 업로드: Storage 컨테이너의 `FILE_SIZE_LIMIT`은 `58720256`(56MiB)로 맞춥니다.
- 서버/시드 스크립트: `SUPABASE_SERVICE_ROLE_KEY`와 Docker Supabase URL로만 실행합니다.

## Vercel 프로덕션 연결

Vercel 운영 사이트는 HTTPS로 서비스되므로 브라우저가 `http://72.61.116.250:8000`을 직접 호출하면 차단될 수 있습니다.

운영 배포에서는 `vercel.json`의 `/supabase/:path*` rewrite가 Hostinger Docker Supabase로 프록시합니다.

```env
VITE_SUPABASE_URL=https://kmodelcrew.com/supabase
VITE_SUPABASE_ANON_KEY=...
```

이 값은 Vercel Production 환경 변수에 설정하며, 실제 DB/Storage 대상은 여전히 Hostinger Docker Supabase입니다.

## 관리자 권한

관리자 UI에서 DB를 수정하려면 Supabase Auth 사용자와 `public.admins` 테이블이 같은 사용자 ID로 연결되어야 합니다.

```bash
npm run admin:sync
```

이 명령은 `.env.local`의 `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`을 기준으로 Auth 계정과 `admins` 테이블을 동기화합니다.

## 직접 DB 작업

RLS 정책, 긴급 SQL, 운영 점검처럼 직접 DB에 접근해야 하는 경우에는 Hostinger Docker의 `supabase-db` 컨테이너에서만 실행합니다.

```bash
/Users/user01/plugins/hostinger-docker/scripts/hostinger-docker run \
  "docker exec supabase-db psql -U postgres -d postgres -c 'select current_database();'"
```

운영 DB와 다른 타깃에 쓰는 작업은 금지합니다.
