# KmodelCrew

K모델크루 아카데미의 소개, 교육 프로그램, 모델 포트폴리오와 상담 안내를 한곳에서 보여주는 웹사이트입니다. Next.js App Router로 만든 단일 랜딩 페이지이며, 정적 사이트로 빌드하도록 설정되어 있습니다.

## 주요 화면

- **홈**: 아카데미 소개 영상과 프로그램·모델 섹션으로 이동하는 버튼
- **아카데미 소개**: 교육 철학과 아카데미 안내
- **교육 프로그램**: 프로그램 카드와 슬라이드 탐색
- **모델 포트폴리오**: 이미지 갤러리와 확대 보기
- **상담 안내**: 연락처, 위치 안내 및 상담 신청 양식
- **모바일 메뉴와 위치 안내**: 반응형 내비게이션, 지도 모달 및 외부 지도 링크

> ****현재 구현 범위:** 상담 신청 내용은 Supabase `inquiries` 테이블에 저장되며, Supabase 대시보드의 Table Editor에서 확인합니다. 관심 프로그램 선택지는 `programs` 테이블의 공개 항목을 불러옵니다.

## 기술 스택

- Next.js 14.2.35, React 18, TypeScript
- Tailwind CSS 3, Lucide React
- Next.js 정적 내보내기와 Netlify 배포 설정

## 시작하기

### 준비 사항

- Node.js **18.17 이상** 및 npm
- 패키지 설치를 위한 네트워크 연결. 빌드 시 `next/font/google`이 사용하는 글꼴을 가져올 수 있어야 합니다.

### 설치와 실행

```bash
git clone https://github.com/hillshkim-eng/KmodelCrew.git
cd KmodelCrew
npm ci
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 엽니다. 메인 페이지 구성은 `src/app/page.tsx`에서 확인할 수 있습니다.

## 명령어

```bash
npm run dev    # 개발 서버 실행
npm run lint   # Next.js ESLint 검사
npm run build  # 프로덕션 정적 사이트 빌드
```

빌드 결과는 `out/`에 생성됩니다. 이 프로젝트는 `output: 'export'` 설정을 사용하므로, 결과물을 정적 파일 호스팅 서비스에 배포하세요. `package.json`에 `start` 스크립트가 있지만 정적 내보내기 결과에는 `next start`가 아닌 정적 파일 서버를 사용합니다.

## 배포

`netlify.toml`에 다음 설정이 포함되어 있습니다.

- 빌드 명령어: `npm run build`
- 게시 디렉터리: `out`

저장소를 Netlify에 연결하면 위 설정을 기준으로 빌드 및 배포할 수 있습니다. 현재 설정은 정적 내보내기이므로 서버 전용 기능이나 API가 필요해지면 배포 구조를 함께 변경해야 합니다.

## 프로젝트 구조

```text
KmodelCrew/
├── src/
│   ├── app/                  # App Router 레이아웃과 메인 페이지
│   └── components/
│       ├── layout/           # 헤더와 푸터
│       ├── sections/         # 홈, 소개, 프로그램, 포트폴리오, 문의 섹션
│       └── ui/               # 공통 UI 컴포넌트
├── public/
│   ├── images/               # 프로그램 및 모델 이미지
│   └── videos/               # 메인 배경 영상
├── Design/                   # 별도의 Vite 기반 디자인 시안
├── 01_PRD.md ~ 07_CodingConvention.md  # 기획·설계 문서
├── next.config.mjs
└── netlify.toml
```

`Design/`은 루트의 Next.js 앱과 별도로 관리되는 시안입니다. 실행 방법과 환경 변수 안내는 [Design/README.md](Design/README.md)를 참고하세요.

## 현재 상태와 운영 전 확인 사항

- 아카데미 소개 카드와 갤러리 데이터는 코드에 포함되어 있습니다. 데이터베이스는 상담 신청 양식에만 연결되어 있습니다.
- 관리자 화면과 개별 상세 페이지는 아직 구현되지 않았습니다. 관련 폴더와 기획 문서가 있더라도 완성된 기능을 의미하지 않습니다.
- 푸터의 사업자 정보와 일부 링크는 임시 값입니다. 실제 서비스에 맞게 확인하고 수정해야 합니다.
- 메인 영상의 대체 이미지 경로(`/images/hero-bg.jpg`)에 해당하는 파일이 현재 없습니다. 필요하면 이미지를 추가하거나 경로를 변경하세요.
- Supabase URL과 공개(publishable) 키는 `.env`에 있습니다. secret/service_role 키는 `.env.local`에만 보관하고 저장소에 커밋하지 마세요.

## 프로젝트 문서

기획 문서는 현재 구현과 다를 수 있습니다.

- [제품 요구사항](01_PRD.md)
- [기술 요구사항](02_TRD.md)
- [사용자 흐름](03_UserFlow.md)
- [데이터베이스 설계](04_DatabaseDesign.md)
- [디자인 시스템](05_DesignSystem.md)
- [작업 목록](06_TASKS.md)
- [코딩 컨벤션](07_CodingConvention.md)

