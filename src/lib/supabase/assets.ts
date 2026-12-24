export const HOSTINGER_DOCKER_SUPABASE_URL = "http://72.61.116.250:8000";
export const LEGACY_HOSTINGER_DOCKER_SUPABASE_URLS = [
  "http://76.13.189.25:8000",
  HOSTINGER_DOCKER_SUPABASE_URL,
];
// 예전 Vercel 배포에서 쓰던 프록시 주소. DB에 저장된 이미지 주소에 남아 있습니다.
export const LEGACY_PUBLIC_PROXY_URL = "https://kmodelcrew.com/supabase";

export function getConfiguredSupabaseUrl(): string {
  return (
    import.meta.env.VITE_SUPABASE_URL ??
    import.meta.env.NEXT_PUBLIC_SUPABASE_URL ??
    ""
  ).replace(/\/+$/, "");
}

export function normalizeSupabaseAssetUrl(
  value: string | null | undefined,
  publicSupabaseUrl = getConfiguredSupabaseUrl(),
): string {
  const source = value?.trim() ?? "";
  if (!source) return "";

  const targetBase = publicSupabaseUrl.replace(/\/+$/, "");
  if (!targetBase) return source;

  if (targetBase !== LEGACY_PUBLIC_PROXY_URL && source.startsWith(`${LEGACY_PUBLIC_PROXY_URL}/`)) {
    return `${targetBase}${source.slice(LEGACY_PUBLIC_PROXY_URL.length)}`;
  }

  try {
    const sourceUrl = new URL(source);
    const hostingerOrigins = new Set(
      LEGACY_HOSTINGER_DOCKER_SUPABASE_URLS.map((url) => new URL(url).origin),
    );

    if (hostingerOrigins.has(sourceUrl.origin) && targetBase !== sourceUrl.origin) {
      return `${targetBase}${sourceUrl.pathname}${sourceUrl.search}${sourceUrl.hash}`;
    }
  } catch {
    return source;
  }

  return source;
}

/** Storage에 실제 파일이 없는 이미지를 제외합니다. 확인에 실패한 주소는 그대로 둡니다. */
export async function dropMissingAssets(urls: string[]): Promise<string[]> {
  const exists = await Promise.all(
    urls.map(async (url) => {
      if (!url.includes("/storage/v1/object/public/")) return true;
      try {
        const response = await fetch(url, { method: "HEAD" });
        return response.status !== 400 && response.status !== 404;
      } catch {
        return true;
      }
    }),
  );

  return urls.filter((_, index) => exists[index]);
}
