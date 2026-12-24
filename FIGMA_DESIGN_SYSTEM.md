# Figma 디자인 시스템 규칙 - Model Agency

> 이 프로젝트에서 Figma 디자인을 코드로 변환하기 위한 규칙입니다. Figma-to-code 워크플로우를 구현할 때 이 문서를 참조하세요.

---

## 1. 기술 스택

| 계층 | 기술 | 버전 |
|------|------|------|
| 프레임워크 | React | 18.3.1 |
| 빌드 | Vite | 6.3.5 |
| 스타일링 | Tailwind CSS | 4.1.12 (v4) |
| CSS 플러그인 | `@tailwindcss/vite` | 4.1.12 |
| 애니메이션 | Framer Motion (`motion/react`) | 12.23.24 |
| 라우팅 | React Router | 7.13.0 |
| UI 프리미티브 | Radix UI | 다양 |
| 변형 시스템 | class-variance-authority (CVA) | 0.7.1 |
| 클래스 병합 | clsx + tailwind-merge | 2.1.1 / 3.2.0 |
| 아이콘 | Lucide React | 0.487.0 |
| 애니메이션 CSS | tw-animate-css | 1.3.8 |

**경로 별칭:** `@`는 `./src`에 매핑됩니다 (`vite.config.ts`에서 설정).

---

## 2. 디자인 토큰

모든 토큰은 `src/styles/theme.css`에서 CSS 커스텀 프로퍼티로 정의되며, `@theme inline`을 통해 Tailwind에 매핑됩니다.

### 색상 토큰

#### 라이트 모드 (`:root`)

| 토큰 | 값 | Tailwind 클래스 |
|------|-----|----------------|
| `--background` | `#ffffff` | `bg-background` |
| `--foreground` | `oklch(0.145 0 0)` | `text-foreground` |
| `--primary` | `#030213` | `bg-primary`, `text-primary` |
| `--primary-foreground` | `oklch(1 0 0)` | `text-primary-foreground` |
| `--secondary` | `oklch(0.95 0.0058 264.53)` | `bg-secondary` |
| `--secondary-foreground` | `#030213` | `text-secondary-foreground` |
| `--muted` | `#ececf0` | `bg-muted` |
| `--muted-foreground` | `#717182` | `text-muted-foreground` |
| `--accent` | `#e9ebef` | `bg-accent` |
| `--accent-foreground` | `#030213` | `text-accent-foreground` |
| `--destructive` | `#d4183d` | `bg-destructive` |
| `--destructive-foreground` | `#ffffff` | `text-destructive-foreground` |
| `--border` | `rgba(0, 0, 0, 0.1)` | `border-border` |
| `--input` | `transparent` | `border-input` |
| `--input-background` | `#f3f3f5` | `bg-input-background` |
| `--ring` | `oklch(0.708 0 0)` | `ring-ring` |
| `--card` | `#ffffff` | `bg-card` |
| `--card-foreground` | `oklch(0.145 0 0)` | `text-card-foreground` |
| `--popover` | `oklch(1 0 0)` | `bg-popover` |
| `--popover-foreground` | `oklch(0.145 0 0)` | `text-popover-foreground` |

#### 차트 색상

| 토큰 | Tailwind 클래스 |
|------|----------------|
| `--chart-1` | `bg-chart-1`, `stroke-chart-1` |
| `--chart-2` | `bg-chart-2`, `stroke-chart-2` |
| `--chart-3` | `bg-chart-3`, `stroke-chart-3` |
| `--chart-4` | `bg-chart-4`, `stroke-chart-4` |
| `--chart-5` | `bg-chart-5`, `stroke-chart-5` |

#### 사이드바 색상

| 토큰 | 값 | Tailwind 클래스 |
|------|-----|----------------|
| `--sidebar` | `oklch(0.985 0 0)` | `bg-sidebar` |
| `--sidebar-foreground` | `oklch(0.145 0 0)` | `text-sidebar-foreground` |
| `--sidebar-primary` | `#030213` | `bg-sidebar-primary` |
| `--sidebar-accent` | `oklch(0.97 0 0)` | `bg-sidebar-accent` |
| `--sidebar-border` | `oklch(0.922 0 0)` | `border-sidebar-border` |

#### 다크 모드 (`.dark`)

다크 모드는 부모 요소의 `.dark` 클래스로 활성화됩니다.
커스텀 변형 정의: `@custom-variant dark (&:is(.dark *));`

주요 다크 모드 오버라이드:
- `--background`: `oklch(0.145 0 0)` (거의 검정)
- `--foreground`: `oklch(0.985 0 0)` (거의 흰색)
- `--primary`: `oklch(0.985 0 0)` (반전)
- `--border`: `oklch(0.269 0 0)` (어두운 회색)

### 둥근 모서리(Radius) 토큰

| 토큰 | 값 | Tailwind 클래스 |
|------|-----|----------------|
| `--radius` | `0.625rem` (10px) | — |
| `--radius-sm` | `calc(var(--radius) - 4px)` = 6px | `rounded-sm` |
| `--radius-md` | `calc(var(--radius) - 2px)` = 8px | `rounded-md` |
| `--radius-lg` | `var(--radius)` = 10px | `rounded-lg` |
| `--radius-xl` | `calc(var(--radius) + 4px)` = 14px | `rounded-xl` |

### 타이포그래피 토큰

| 토큰 | 값 |
|------|-----|
| `--font-size` | `16px` (기본) |
| `--font-weight-medium` | `500` |
| `--font-weight-normal` | `400` |

기본 타이포그래피 규칙 (`theme.css`의 `@layer base`에서 정의):

| 요소 | 크기 | 굵기 | 줄 높이 |
|------|------|------|---------|
| `h1` | `--text-2xl` | 500 (medium) | 1.5 |
| `h2` | `--text-xl` | 500 | 1.5 |
| `h3` | `--text-lg` | 500 | 1.5 |
| `h4` | `--text-base` | 500 | 1.5 |
| `label` | `--text-base` | 500 | 1.5 |
| `button` | `--text-base` | 500 | 1.5 |
| `input` | `--text-base` | 400 (normal) | 1.5 |

### Figma 색상 매핑 규칙

Figma 색상을 코드로 변환할 때:

| Figma 색상 | 매핑 대상 |
|------------|----------|
| `#030213` 또는 거의 검정 | `primary` / `text-foreground` |
| `#ffffff` 또는 흰색 | `background` / `primary-foreground` |
| `#ececf0` 밝은 회색 | `muted` |
| `#717182` 중간 회색 | `muted-foreground` |
| `#e9ebef` 밝은 강조 회색 | `accent` |
| `#d4183d` 빨강 | `destructive` |
| `rgba(0,0,0,0.1)` 또는 얇은 회색 | `border` |
| 기타 회색 계열 | Tailwind `gray-*` 스케일 사용 (프로젝트에서 `gray-50`, `gray-100`, `gray-400`, `gray-500` 사용) |

**규칙:** 항상 시맨틱 토큰 클래스(`bg-primary`, `text-muted-foreground`)를 원시 hex/oklch 값보다 우선 사용하세요. 일치하는 토큰이 없을 때만 하드코딩된 색상을 사용합니다.

---

## 3. 컴포넌트 라이브러리

### 위치

모든 재사용 가능한 UI 컴포넌트는 `src/app/components/ui/`에 있습니다. 커스텀 프로젝트 컴포넌트는 `src/app/components/` 또는 `src/app/components/figma/`에 배치합니다.

### 사용 가능한 shadcn/ui 컴포넌트 (46개)

```
accordion     alert-dialog  alert         aspect-ratio  avatar
badge         breadcrumb    button        calendar      card
carousel      chart         checkbox      collapsible   command
context-menu  dialog        drawer        dropdown-menu form
hover-card    input-otp     input         label         menubar
navigation-menu  pagination  popover     progress      radio-group
resizable     scroll-area   select        separator     sheet
sidebar       skeleton      slider        sonner        switch
table         tabs          textarea      toggle-group  toggle
tooltip
```

**유틸리티:** `utils.ts` (`cn()` 함수), `use-mobile.ts` (반응형 훅)

### 컴포넌트 패턴

모든 UI 컴포넌트는 **shadcn/ui 패턴**을 따릅니다: Radix UI 프리미티브 + CVA 변형 + `cn()` 유틸리티.

#### 참조: Button 컴포넌트 (`src/app/components/ui/button.tsx`)

```tsx
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all ...",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive: "bg-destructive text-white hover:bg-destructive/90 ...",
        outline: "border bg-background text-foreground hover:bg-accent ...",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground ...",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
        icon: "size-9 rounded-md",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

function Button({ className, variant, size, asChild = false, ...props }) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}
```

#### 참조: Card 컴포넌트 (복합 패턴)

```tsx
// Card는 복합 컴포넌트를 사용합니다: Card, CardHeader, CardTitle, CardDescription,
// CardAction, CardContent, CardFooter
// 각 하위 컴포넌트는 스타일링 훅을 위해 data-slot 속성을 사용합니다
<Card>
  <CardHeader>
    <CardTitle>제목</CardTitle>
    <CardDescription>설명</CardDescription>
  </CardHeader>
  <CardContent>...</CardContent>
  <CardFooter>...</CardFooter>
</Card>
```

### 새 컴포넌트 생성

Figma 컴포넌트를 코드로 변환할 때 다음 패턴을 따르세요:

1. **먼저 shadcn/ui 컴포넌트가 이미 존재하는지 확인하세요** - `src/app/components/ui/`에서 확인.
2. **기존 컴포넌트를 확장하는 경우**, 별도 컴포넌트를 만들지 말고 CVA 정의에 새 변형을 추가하세요.
3. **새 컴포넌트를 만드는 경우**, 다음 템플릿을 따르세요:

```tsx
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./utils";

const myComponentVariants = cva(
  "기본-클래스-여기에",
  {
    variants: {
      variant: { default: "...", secondary: "..." },
      size: { default: "...", sm: "...", lg: "..." },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

function MyComponent({
  className,
  variant,
  size,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof myComponentVariants>) {
  return (
    <div
      data-slot="my-component"
      className={cn(myComponentVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { MyComponent, myComponentVariants };
```

### `cn()` 유틸리티

```tsx
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

className props를 병합할 때 항상 `cn()`을 사용하세요. `@/app/components/ui/utils`에서 임포트합니다.

---

## 4. 프로젝트 구조

```
src/
  app/
    components/
      ui/               # 46개 shadcn/ui 컴포넌트 + utils.ts + use-mobile.ts
      figma/            # 커스텀 Figma 관련 컴포넌트 (ImageWithFallback)
      Layout.tsx         # 앱 셸: 사이드바 (데스크톱) + 헤더 (모바일) + 푸터
      ScrollToTop.tsx    # 라우트 변경 시 스크롤 최상단 이동
    pages/
      Home.tsx           # 랜딩 페이지 (히어로, 추천 모델)
      Models.tsx         # 모델 그리드/목록 (필터 포함)
      ModelDetail.tsx    # 개별 모델 프로필 + 포트폴리오
      About.tsx          # 에이전시 소개 페이지
      Contact.tsx        # 연락처 폼 + 정보
    data/
      models.ts          # TypeScript 모델 데이터 (Model 인터페이스 + 배열)
  styles/
    index.css            # CSS 진입점: fonts.css, tailwind.css, theme.css 임포트
    fonts.css            # 폰트 정의
    tailwind.css         # Tailwind 설정: source(none), @source 지시자, tw-animate-css
    theme.css            # 모든 디자인 토큰 + 기본 레이어 스타일
  main.tsx               # 앱 진입점
```

### 데이터 타입

```tsx
interface Model {
  id: string;
  name: string;
  category: 'Women' | 'Men' | 'Artist';
  height: string;
  bust: string;
  waist: string;
  hips: string;
  shoe: string;
  hair: string;
  eyes: string;
  image: string;        // 외부 URL (Unsplash)
  portfolio: string[];  // 외부 URL 배열
}
```

---

## 5. 레이아웃 & 반응형 패턴

### 앱 레이아웃 (`Layout.tsx`)

앱은 데스크톱에서 고정 사이드바, 모바일에서 상단 헤더 + 오버레이 메뉴를 사용합니다.

| 브레이크포인트 | 레이아웃 | 사이드바 너비 |
|--------------|---------|-------------|
| `< md` (< 768px) | 상단 헤더 64px (`h-16`) + 슬라이드인 오버레이 메뉴 | 해당 없음 |
| `md` (768px+) | 고정 좌측 사이드바 | 256px (`w-64`) |
| `lg` (1024px+) | 고정 좌측 사이드바 | 288px (`w-72`) |

메인 콘텐츠 오프셋: `md:ml-64 lg:ml-72`

### 반응형 브레이크포인트

| 접두사 | 최소 너비 | 용도 |
|--------|----------|------|
| (없음) | 0px | 모바일 우선 기본 |
| `sm:` | 640px | 소형 태블릿 |
| `md:` | 768px | 태블릿 / 데스크톱 사이드바 |
| `lg:` | 1024px | 데스크톱 |

### 일반적인 그리드 패턴

```tsx
// 모델 그리드 (반응형 컬럼)
className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"

// 2열 정보 레이아웃
className="grid grid-cols-1 md:grid-cols-2 gap-8"

// 푸터 레이아웃
className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm text-gray-500"
```

### Figma에서 반응형으로 변환 규칙

1. **항상 모바일 우선으로 디자인하세요.** 기본 클래스는 모바일을 대상으로 하고, 더 큰 화면에는 `md:` 및 `lg:` 접두사를 추가합니다.
2. **콘텐츠 영역에 고정 픽셀 너비를 사용하지 마세요.** `max-w-*`, 분수(`w-1/2`), 또는 그리드를 사용합니다.
3. **브레이크포인트별 요소 표시/숨김:** `hidden md:flex` 또는 `md:hidden`.
4. **콘텐츠 패딩:** 모바일에서 `px-6`, 데스크톱에서 `px-6 md:px-12`.
5. **모바일 상단 패딩:** 고정 모바일 헤더를 고려하여 `pt-16`을 추가하고, 데스크톱에서는 `md:pt-0`으로 제거합니다.

---

## 6. 아이콘 시스템

### 라이브러리: Lucide React (`lucide-react` v0.487.0)

```tsx
import { Menu, X, Instagram, Facebook, Mail, ArrowRight, MapPin, Phone } from 'lucide-react';

// 사용법
<Menu size={24} />            // 모바일 메뉴 햄버거
<X size={24} />               // 닫기 버튼
<Instagram size={18} />       // 소셜 아이콘 (사이드바)
<ArrowRight className="w-4 h-4" />  // 인라인 화살표
```

### 크기 규칙

| 컨텍스트 | 크기 |
|---------|------|
| 모바일 헤더 액션 | `size={24}` |
| 사이드바 소셜 아이콘 | `size={18}` |
| 인라인 / 버튼 아이콘 | `size={16}` 또는 `class="size-4"` |

### Figma 아이콘 매핑 규칙

1. **아이콘에는 항상 Lucide React를 사용하세요.** [Lucide 아이콘 세트](https://lucide.dev/icons)에서 가장 가까운 매치를 검색합니다.
2. 아이콘은 개별적으로 임포트합니다: `import { IconName } from 'lucide-react'`
3. Figma의 SVG 아이콘이 Lucide에 매치되지 않는 경우, Vite의 raw SVG 임포트를 사용합니다: `import icon from './icon.svg'`

---

## 7. 이미지 처리

### 외부 이미지

이 프로젝트는 모든 이미지에 **외부 URL** (주로 Unsplash)을 사용합니다. `public/`에 로컬 이미지 파일이 없습니다.

```tsx
// 프로젝트에서 사용하는 Unsplash URL 패턴
"https://images.unsplash.com/photo-{id}?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080"
```

### ImageWithFallback 컴포넌트

`src/app/components/figma/ImageWithFallback.tsx`에 위치합니다. 로드에 실패할 수 있는 모든 이미지에 이 컴포넌트를 사용하세요.

```tsx
import { ImageWithFallback } from '@/app/components/figma/ImageWithFallback';

<ImageWithFallback
  src="https://images.unsplash.com/..."
  alt="모델 초상화"
  className="w-full h-full object-cover"
/>
```

오류 시 SVG "깨진 이미지" 아이콘이 포함된 회색 플레이스홀더를 표시합니다.

### 이미지 스타일링 패턴

```tsx
// 컨테이너에 꽉 차는 이미지
className="w-full h-full object-cover"

// 종횡비 제약
className="aspect-[3/4] object-cover"

// 호버 시 확대 효과
className="transition-transform duration-500 hover:scale-105"
```

---

## 8. 애니메이션 패턴

### Framer Motion (`motion/react`)

`motion/react`에서 임포트합니다 (`framer-motion`이 아님):

```tsx
import { motion, AnimatePresence } from 'motion/react';
```

### 주요 애니메이션 패턴

#### 페이지/섹션 진입 (페이드 + 위로 슬라이드)

```tsx
<motion.div
  initial={{ opacity: 0, y: 30 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.8, ease: "easeOut" }}
>
  {content}
</motion.div>
```

#### 순차적 자식 요소 (Stagger)

```tsx
<motion.div
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  transition={{ staggerChildren: 0.1 }}
>
  {items.map((item, i) => (
    <motion.div
      key={i}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: i * 0.1 }}
    />
  ))}
</motion.div>
```

#### 스크롤 시 애니메이션 (whileInView)

```tsx
<motion.div
  initial={{ opacity: 0, scale: 0.95 }}
  whileInView={{ opacity: 1, scale: 1 }}
  viewport={{ once: true, amount: 0.3 }}
  transition={{ duration: 0.6 }}
>
  {content}
</motion.div>
```

#### 모바일 메뉴 슬라이드 (Layout.tsx에서 사용)

```tsx
<AnimatePresence>
  {isOpen && (
    <motion.div
      initial={{ opacity: 0, x: '100%' }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: '100%' }}
      transition={{ type: "tween", duration: 0.3, ease: "easeInOut" }}
    >
      {menuContent}
    </motion.div>
  )}
</AnimatePresence>
```

### Tailwind 트랜지션 클래스

더 간단한 호버/상태 트랜지션에는 Framer Motion 대신 Tailwind 클래스를 사용합니다:

```tsx
// 호버 시 색상 트랜지션
className="transition-colors duration-300"

// 모든 속성 표준 지속시간
className="transition-all duration-300"

// 호버 시 이동 (내비게이션 링크)
className="hover:translate-x-1 duration-300"

// 호버 시 이미지 확대
className="transition-transform duration-500 hover:scale-105"
```

### 언제 무엇을 사용할지

| 시나리오 | 사용 도구 |
|---------|----------|
| 간단한 호버 효과 (색상, 투명도, 변환) | Tailwind `transition-*` 클래스 |
| 페이지/섹션 진입 애니메이션 | Framer Motion `initial`/`animate` |
| 스크롤 트리거 애니메이션 | Framer Motion `whileInView` |
| 마운트/언마운트 애니메이션 | Framer Motion `AnimatePresence` |
| 복잡한 오케스트레이션 시퀀스 | Framer Motion (stagger/delay 활용) |

---

## 9. 스타일링 방식

### 유틸리티 우선 Tailwind CSS v4

이 프로젝트는 **유틸리티 우선 Tailwind CSS v4**만 사용합니다. CSS Modules이나 styled-components는 없습니다.

### CSS 진입점

`src/styles/index.css`는 다음 순서로 임포트합니다:
1. `fonts.css` - 폰트 페이스 정의
2. `tailwind.css` - Tailwind 지시자 + tw-animate-css
3. `theme.css` - 디자인 토큰 + 기본 레이어

### Tailwind v4 설정

Tailwind v4는 CSS 기반 설정을 사용합니다 (`tailwind.config.js`가 아님):

```css
/* src/styles/tailwind.css */
@import 'tailwindcss' source(none);
@source '../**/*.{js,ts,jsx,tsx}';
@import 'tw-animate-css';
```

토큰-Tailwind 매핑은 `theme.css`의 `@theme inline { ... }`에 있습니다.

### 다크 모드

다크 모드는 `.dark` 클래스 변형을 사용합니다:

```css
@custom-variant dark (&:is(.dark *));
```

Tailwind 클래스에서의 사용:
```tsx
className="bg-background dark:bg-input/30"
className="text-foreground dark:text-foreground/80"
```

### 자주 사용되는 유틸리티 패턴

```tsx
// 내비게이션 링크 (활성 상태)
className={clsx(
  "hover:text-gray-500 transition-colors hover:translate-x-1 duration-300 inline-block",
  isActive && "text-black decoration-2 underline-offset-4"
)}

// 섹션 컨테이너
className="py-12 px-6 md:px-12"

// 텍스트 계층 구조
className="text-2xl font-bold tracking-tighter uppercase"  // 제목
className="text-sm font-bold uppercase tracking-widest"     // 내비게이션 링크
className="text-xs text-gray-400 uppercase tracking-widest" // 작은 글씨
className="text-sm text-gray-500"                           // 본문 텍스트

// 카드형 컨테이너
className="border-r border-gray-100 bg-white"
className="bg-gray-50 border-t border-gray-100"

// 선택 영역 스타일링 (글로벌)
className="selection:bg-black selection:text-white"
```

---

## 10. 파일 명명 & 임포트 규칙

### 파일 명명

| 유형 | 규칙 | 예시 |
|------|------|------|
| 페이지 | PascalCase | `Home.tsx`, `ModelDetail.tsx` |
| UI 컴포넌트 | kebab-case | `button.tsx`, `hover-card.tsx` |
| 커스텀 컴포넌트 | PascalCase | `Layout.tsx`, `ImageWithFallback.tsx` |
| 데이터 파일 | camelCase | `models.ts` |
| 스타일 파일 | kebab-case | `theme.css`, `index.css` |

### 임포트 패턴

```tsx
// src/ 경로 별칭
import { Button } from '@/app/components/ui/button';
import { cn } from '@/app/components/ui/utils';
import { ImageWithFallback } from '@/app/components/figma/ImageWithFallback';
import { models } from '@/app/data/models';

// Lucide 아이콘 - 개별 네임드 임포트
import { Menu, X, ArrowRight } from 'lucide-react';

// Framer Motion
import { motion, AnimatePresence } from 'motion/react';

// React Router
import { Link, Outlet, useLocation } from 'react-router';

// Radix UI (컴포넌트 파일 내부)
import { Slot } from '@radix-ui/react-slot';

// CVA
import { cva, type VariantProps } from 'class-variance-authority';

// clsx (cn() 외부에서 직접 사용)
import clsx from 'clsx';
```

---

## 11. Figma-to-Code 변환 체크리스트

이 프로젝트에서 Figma 디자인을 구현할 때:

- [ ] **기존 컴포넌트 먼저 확인** - `src/app/components/ui/`에서 일치하는 shadcn/ui 컴포넌트 검색
- [ ] **색상을 토큰에 매핑** - 원시 hex 값 대신 시맨틱 토큰(`bg-primary`, `text-muted-foreground`) 사용
- [ ] **둥근 모서리 스케일 사용** - `rounded-sm` (6px), `rounded-md` (8px), `rounded-lg` (10px), `rounded-xl` (14px)
- [ ] **반응형 패턴 적용** - 모바일 우선으로 시작, `md:` 및 `lg:` 브레이크포인트 추가
- [ ] **사이드바 오프셋 고려** - 콘텐츠에 `md:ml-64 lg:ml-72`와 `pt-16 md:pt-0` 필요
- [ ] **className 병합에 cn() 사용** - className 문자열을 수동으로 연결하지 않기
- [ ] **올바른 애니메이션 방식 선택** - 호버에는 Tailwind 트랜지션, 진입/퇴장에는 Framer Motion
- [ ] **아이콘에 Lucide 사용** - 원시 SVG가 아닌 `lucide-react`에서 임포트
- [ ] **ImageWithFallback 사용** - 외부/사용자 제공 이미지에 적용
- [ ] **CVA 패턴 따르기** - 시각적 변형이 있는 모든 새 컴포넌트에 적용
- [ ] **data-slot 속성 추가** - 컴포넌트 루트 요소에 (shadcn/ui 관례)
- [ ] **motion/react에서 임포트** - `framer-motion`이 아닌 `motion/react` 사용
