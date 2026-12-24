/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;

  readonly NEXT_PUBLIC_SUPABASE_URL?: string;
  readonly NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?: string;
  readonly NEXT_PUBLIC_SUPABASE_ANON_KEY?: string;
  readonly SUPABASE_SERVICE_ROLE_KEY?: string;

  readonly VITE_AGENTATION_ENABLED?: string;

  readonly KAKAO_MAP_API_KEY?: string;
  readonly INSTAGRAM_ACCESS_TOKEN?: string;
  readonly ALIMTALK_API_KEY?: string;
  readonly ALIMTALK_SENDER_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
