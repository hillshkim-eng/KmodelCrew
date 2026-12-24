import type { SiteContent } from "../../../types/database";
import { dropMissingAssets, normalizeSupabaseAssetUrl } from "../assets";
import { hasSupabaseClientEnv, supabaseClient } from "../client";
import { cloneData, withDelay } from "./utils";

type ContactInfo = {
  phone: string;
  email: string;
  addressLines: string[];
};

export type HeroMediaType = "image" | "video";

export type HeroSectionMedia = {
  mediaUrl: string;
  mediaType: HeroMediaType;
  posterUrl: string | null;
  imageUrls?: string[];
};

const fallbackSiteContent: SiteContent[] = [
  {
    id: "fallback-about-intro",
    key: "about_intro",
    title: "About Us",
    content:
      "MODEL AGNCY represents the new wave of fashion. We are not just an agency; we are a creative force that shapes the industry through diversity, inclusivity, and unparalleled professionalism.",
    metadata: null,
    updated_at: new Date().toISOString(),
  },
  {
    id: "fallback-about-philosophy",
    key: "about_philosophy",
    title: "Our Philosophy",
    content:
      "Founded in 2026, we have quickly become the go-to agency for international brands looking for fresh faces and authentic talent. We believe in the power of individuality and amplify each model's unique story through the art of fashion.",
    metadata: null,
    updated_at: new Date().toISOString(),
  },
  {
    id: "fallback-contact-info",
    key: "contact_info",
    title: "Contact",
    content: null,
    metadata: {
      phone: "02-6369-2580",
      email: "hillshkim@gmail.com",
      addressLines: ["서울특별시 강남구 논현로72길 11", "지하1층"],
    },
    updated_at: new Date().toISOString(),
  },
];

function getFallbackByKey(key: string): SiteContent | null {
  return fallbackSiteContent.find((row) => row.key === key) ?? null;
}

function asString(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim().length > 0 ? value : fallback;
}

function asStringList(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) {
    return fallback;
  }

  const rows = value.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
  return rows.length > 0 ? rows : fallback;
}

function normalizeImageUrlList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];

  const seen = new Set<string>();
  return value
    .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
    .map((item) => normalizeSupabaseAssetUrl(item.trim()))
    .filter((url) => {
      if (seen.has(url)) return false;
      seen.add(url);
      return true;
    });
}

function isImageMediaUrl(url: string): boolean {
  const path = url.split(/[?#]/)[0].toLowerCase();
  return /\.(avif|gif|jpe?g|png|webp)$/.test(path);
}

function parseHeroMedia(row: SiteContent | null): HeroSectionMedia | null {
  if (!row || !row.metadata || typeof row.metadata !== "object" || Array.isArray(row.metadata)) {
    return null;
  }

  const metadata = row.metadata as Record<string, unknown>;
  const mediaUrl = typeof metadata.mediaUrl === "string" ? normalizeSupabaseAssetUrl(metadata.mediaUrl) : "";
  const configuredImageUrls = normalizeImageUrlList(metadata.imageUrls ?? metadata.mediaUrls);
  const mediaType = metadata.mediaType === "image" || configuredImageUrls.length > 0 || isImageMediaUrl(mediaUrl)
    ? "image"
    : "video";
  const imageUrls = mediaType === "image"
    ? configuredImageUrls
    : [];
  const posterUrl = typeof metadata.posterUrl === "string" && metadata.posterUrl.trim().length > 0
    ? normalizeSupabaseAssetUrl(metadata.posterUrl)
    : null;

  if (!mediaUrl && imageUrls.length === 0) return null;

  const nextMediaUrl = mediaUrl || imageUrls[0];
  const nextImageUrls = mediaType === "image"
    ? [nextMediaUrl, ...imageUrls.filter((url) => url !== nextMediaUrl)]
    : undefined;

  return { mediaUrl: nextMediaUrl, mediaType, posterUrl, imageUrls: nextImageUrls };
}

export async function getSiteContentByKey(key: string): Promise<SiteContent | null> {
  if (!key) {
    return withDelay(null);
  }

  if (!hasSupabaseClientEnv || !supabaseClient) {
    return withDelay(cloneData(getFallbackByKey(key)));
  }

  const result = await supabaseClient
    .from("site_content")
    .select("*")
    .eq("key", key)
    .maybeSingle();

  if (result.error || !result.data) {
    return withDelay(cloneData(getFallbackByKey(key)));
  }

  return withDelay(cloneData(result.data as SiteContent));
}

export async function getHeroSectionMedia(): Promise<HeroSectionMedia | null> {
  const row = await getSiteContentByKey("hero_section");
  const media = parseHeroMedia(row);

  if (media?.mediaType === "image" && media.imageUrls) {
    const imageUrls = await dropMissingAssets(media.imageUrls);
    if (imageUrls.length > 0) {
      return withDelay(cloneData({ ...media, mediaUrl: imageUrls[0], imageUrls }));
    }
  }

  return withDelay(cloneData(media));
}

export async function getContactInfo(): Promise<ContactInfo> {
  const fallback = {
    phone: "02-6369-2580",
    email: "hillshkim@gmail.com",
    addressLines: ["서울특별시 강남구 논현로72길 11", "지하1층"],
  };

  const row = await getSiteContentByKey("contact_info");

  if (!row || !row.metadata || typeof row.metadata !== "object" || Array.isArray(row.metadata)) {
    return withDelay(cloneData(fallback));
  }

  const metadata = row.metadata as Record<string, unknown>;

  return withDelay(
    cloneData({
      phone: asString(metadata.phone, fallback.phone),
      email: asString(metadata.email, fallback.email),
      addressLines: asStringList(metadata.addressLines, fallback.addressLines),
    }),
  );
}
