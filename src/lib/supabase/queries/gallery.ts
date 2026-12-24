import type { ContentImageRow, Instructor } from "../../../types/database";
import { normalizeSupabaseAssetUrl } from "../assets";
import { hasSupabaseClientEnv, supabaseClient } from "../client";
import { cloneData, withDelay } from "./utils";

export type GallerySection = "awards" | "academy_gallery" | "activities_gallery";

export interface GalleryImage {
  id: string;
  imageUrl: string;
  altText: string;
  displayOrder: number;
}

const fallbackGalleryData: Record<GallerySection, ContentImageRow[]> = {
  awards: [
    { id: "gal-awards-1", content_id: "sc-awards", image_url: "/gallery/awards-1.jpg", alt_text: "2024 시니어모델 대상", display_order: 1, created_at: "2024-01-01T00:00:00.000Z" },
    { id: "gal-awards-2", content_id: "sc-awards", image_url: "/gallery/awards-2.jpg", alt_text: "2023 패션위크 수상", display_order: 2, created_at: "2023-01-01T00:00:00.000Z" },
  ],
  academy_gallery: [
    { id: "gal-academy-1", content_id: "sc-academy", image_url: "/gallery/academy-1.jpg", alt_text: "워킹 수업 현장", display_order: 1, created_at: "2024-03-01T00:00:00.000Z" },
    { id: "gal-academy-2", content_id: "sc-academy", image_url: "/gallery/academy-2.jpg", alt_text: "스튜디오 촬영 수업", display_order: 2, created_at: "2024-02-01T00:00:00.000Z" },
    { id: "gal-academy-3", content_id: "sc-academy", image_url: "/gallery/academy-3.jpg", alt_text: "수료식", display_order: 3, created_at: "2024-01-01T00:00:00.000Z" },
  ],
  activities_gallery: [
    { id: "gal-act-1", content_id: "sc-activities", image_url: "/gallery/activities-1.jpg", alt_text: "패션쇼 무대", display_order: 1, created_at: "2024-01-01T00:00:00.000Z" },
  ],
};

function createdAtTime(row: Pick<ContentImageRow, "created_at">): number {
  const time = Date.parse(row.created_at);
  return Number.isNaN(time) ? 0 : time;
}

export function sortContentImagesByNewest(rows: ContentImageRow[]): ContentImageRow[] {
  return [...rows].sort((a, b) => {
    const newestFirst = createdAtTime(b) - createdAtTime(a);
    if (newestFirst !== 0) return newestFirst;
    return a.display_order - b.display_order;
  });
}

function mapContentImage(row: ContentImageRow): GalleryImage {
  return {
    id: row.id,
    imageUrl: normalizeSupabaseAssetUrl(row.image_url),
    altText: row.alt_text ?? "",
    displayOrder: row.display_order,
  };
}

export async function getGalleryImages(section: GallerySection): Promise<GalleryImage[]> {
  if (!hasSupabaseClientEnv || !supabaseClient) {
    const rows = fallbackGalleryData[section] ?? [];
    const images = sortContentImagesByNewest(rows).map(mapContentImage);
    return withDelay(cloneData(images));
  }

  // First get the site_content ID for this section
  const contentResult = await supabaseClient
    .from("site_content")
    .select("id")
    .eq("key", section)
    .maybeSingle();

  if (contentResult.error || !contentResult.data) {
    return withDelay([]);
  }

  const contentId = contentResult.data.id;

  const imagesResult = await supabaseClient
    .from("content_images")
    .select("*")
    .eq("content_id", contentId)
    .order("created_at", { ascending: false })
    .order("display_order", { ascending: true });

  if (imagesResult.error || !imagesResult.data) {
    return withDelay([]);
  }

  const images = sortContentImagesByNewest(imagesResult.data as ContentImageRow[]).map(mapContentImage);
  return withDelay(cloneData(images));
}

export async function getInstructorsList(): Promise<Instructor[]> {
  if (!hasSupabaseClientEnv || !supabaseClient) {
    return withDelay([]);
  }

  const result = await supabaseClient
    .from("instructors")
    .select("*")
    .eq("is_active", true)
    .order("display_order", { ascending: true });

  if (result.error || !result.data) {
    return withDelay([]);
  }

  return withDelay(cloneData(result.data as Instructor[]));
}
