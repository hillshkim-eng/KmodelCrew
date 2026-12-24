import type {
  Instructor,
  InquiryRow,
  LegacyProgramRow as ProgramRow,
  ContentImageRow,
} from "../../../types/database";
import { normalizeSupabaseAssetUrl } from "../assets";
import { supabaseAuth } from "../auth";
import type { HeroMediaType, HeroSectionMedia } from "./siteContent";

function normalizeProgramRow(row: ProgramRow): ProgramRow {
  return {
    ...row,
    thumbnail_url: row.thumbnail_url ? normalizeSupabaseAssetUrl(row.thumbnail_url) : row.thumbnail_url,
  };
}

function normalizeInstructorRow(row: Instructor): Instructor {
  return {
    ...row,
    photo_url: row.photo_url ? normalizeSupabaseAssetUrl(row.photo_url) : row.photo_url,
  };
}

function normalizeContentImageRow(row: ContentImageRow): ContentImageRow {
  return {
    ...row,
    image_url: normalizeSupabaseAssetUrl(row.image_url),
  };
}

function normalizeHeroImageUrls(value: unknown): string[] {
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

// ─── Programs ───────────────────────────────────────────────

export async function getAdminPrograms(): Promise<ProgramRow[]> {
  if (!supabaseAuth) return [];
  const { data, error } = await supabaseAuth
    .from("programs")
    .select("*")
    .order("display_order", { ascending: true });
  if (error || !data) return [];
  return (data as ProgramRow[]).map(normalizeProgramRow);
}

export async function createProgram(
  input: Omit<ProgramRow, "id" | "created_at" | "updated_at">,
) {
  if (!supabaseAuth) return { ok: false as const, error: "Not connected" };
  const { error } = await supabaseAuth.from("programs").insert(input);
  if (error) return { ok: false as const, error: error.message };
  return { ok: true as const };
}

export async function updateProgram(
  id: string,
  input: Partial<Omit<ProgramRow, "id" | "created_at" | "updated_at">>,
) {
  if (!supabaseAuth) return { ok: false as const, error: "Not connected" };
  const { error } = await supabaseAuth
    .from("programs")
    .update(input)
    .eq("id", id);
  if (error) return { ok: false as const, error: error.message };
  return { ok: true as const };
}

export async function deleteProgram(id: string) {
  if (!supabaseAuth) return { ok: false as const, error: "Not connected" };
  const { error } = await supabaseAuth
    .from("programs")
    .delete()
    .eq("id", id);
  if (error) return { ok: false as const, error: error.message };
  return { ok: true as const };
}

// ─── Instructors ────────────────────────────────────────────

export async function getAdminInstructors(): Promise<Instructor[]> {
  if (!supabaseAuth) return [];
  const { data, error } = await supabaseAuth
    .from("instructors")
    .select("*")
    .order("display_order", { ascending: true });
  if (error || !data) return [];
  return (data as Instructor[]).map(normalizeInstructorRow);
}

export async function createInstructor(
  input: Omit<Instructor, "id" | "created_at" | "updated_at">,
) {
  if (!supabaseAuth) return { ok: false as const, error: "Not connected" };
  const { error } = await supabaseAuth.from("instructors").insert(input);
  if (error) return { ok: false as const, error: error.message };
  return { ok: true as const };
}

export async function updateInstructor(
  id: string,
  input: Partial<Omit<Instructor, "id" | "created_at" | "updated_at">>,
) {
  if (!supabaseAuth) return { ok: false as const, error: "Not connected" };
  const { error } = await supabaseAuth
    .from("instructors")
    .update(input)
    .eq("id", id);
  if (error) return { ok: false as const, error: error.message };
  return { ok: true as const };
}

export async function deleteInstructor(id: string) {
  if (!supabaseAuth) return { ok: false as const, error: "Not connected" };
  const { error } = await supabaseAuth
    .from("instructors")
    .delete()
    .eq("id", id);
  if (error) return { ok: false as const, error: error.message };
  return { ok: true as const };
}

// ─── Gallery (content_images) ───────────────────────────────

export async function getAdminGalleryImages(
  section: string,
): Promise<ContentImageRow[]> {
  if (!supabaseAuth) return [];

  const contentResult = await supabaseAuth
    .from("site_content")
    .select("id")
    .eq("key", section)
    .maybeSingle();

  if (contentResult.error || !contentResult.data) return [];

  const { data, error } = await supabaseAuth
    .from("content_images")
    .select("*")
    .eq("content_id", contentResult.data.id)
    .order("created_at", { ascending: false })
    .order("display_order", { ascending: true });

  if (error || !data) return [];
  return (data as ContentImageRow[]).map(normalizeContentImageRow);
}

export async function getOrCreateSiteContentId(
  section: string,
): Promise<string | null> {
  if (!supabaseAuth) return null;

  const { data } = await supabaseAuth
    .from("site_content")
    .select("id")
    .eq("key", section)
    .maybeSingle();

  if (data) return data.id;

  const { data: newData, error } = await supabaseAuth
    .from("site_content")
    .insert({ key: section, title: section })
    .select("id")
    .single();

  if (error || !newData) return null;
  return newData.id;
}

export function getNextGalleryDisplayOrder(
  existing: Pick<ContentImageRow, "display_order">[] | null,
) {
  return existing && existing.length > 0
    ? existing[0].display_order - 1
    : 1;
}

export async function createGalleryImage(
  section: string,
  imageUrl: string,
  altText?: string,
) {
  if (!supabaseAuth) return { ok: false as const, error: "Not connected" };

  const contentId = await getOrCreateSiteContentId(section);
  if (!contentId) return { ok: false as const, error: "Section not found" };

  const { data: existing } = await supabaseAuth
    .from("content_images")
    .select("display_order")
    .eq("content_id", contentId)
    .order("display_order", { ascending: true })
    .limit(1);

  const nextOrder = getNextGalleryDisplayOrder(
    existing as Pick<ContentImageRow, "display_order">[] | null,
  );

  const { error } = await supabaseAuth.from("content_images").insert({
    content_id: contentId,
    image_url: imageUrl,
    alt_text: altText ?? null,
    display_order: nextOrder,
  });

  if (error) return { ok: false as const, error: error.message };
  return { ok: true as const };
}

export async function deleteGalleryImage(id: string) {
  const targetId = id.trim();

  if (!supabaseAuth) return { ok: false as const, error: "Not connected" };
  if (!targetId) return { ok: false as const, error: "Invalid image id" };

  const { data, error } = await supabaseAuth
    .from("content_images")
    .delete()
    .eq("id", targetId)
    .select("id");

  if (error) return { ok: false as const, error: error.message };
  if (!data || data.length === 0) {
    return { ok: false as const, error: "삭제할 이미지가 없습니다." };
  }
  return { ok: true as const };
}

// ─── Inquiries ──────────────────────────────────────────────

export async function getAdminInquiries(): Promise<
  (InquiryRow & { program_title?: string })[]
> {
  if (!supabaseAuth) return [];

  const { data, error } = await supabaseAuth
    .from("inquiries")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !data) return [];

  const rows = data as InquiryRow[];

  const programIds = [...new Set(rows.filter(r => r.program_id).map(r => r.program_id!))];
  let programMap: Record<string, string> = {};

  if (programIds.length > 0) {
    const { data: programs } = await supabaseAuth
      .from("programs")
      .select("id, title")
      .in("id", programIds);
    if (programs) {
      programMap = Object.fromEntries(
        (programs as { id: string; title: string }[]).map(p => [p.id, p.title]),
      );
    }
  }

  return rows.map(row => ({
    ...row,
    program_title: row.program_id ? programMap[row.program_id] : undefined,
  }));
}

export async function updateInquiryStatus(id: string, status: string) {
  if (!supabaseAuth) return { ok: false as const, error: "Not connected" };
  const { error } = await supabaseAuth
    .from("inquiries")
    .update({ status })
    .eq("id", id);
  if (error) return { ok: false as const, error: error.message };
  return { ok: true as const };
}

export async function deleteInquiry(id: string) {
  const targetId = id.trim();

  if (!supabaseAuth) return { ok: false as const, error: "Not connected" };
  if (!targetId) return { ok: false as const, error: "Invalid inquiry id" };

  const { data, error } = await supabaseAuth
    .from("inquiries")
    .delete()
    .eq("id", targetId)
    .select("id");

  if (error) return { ok: false as const, error: error.message };
  if (!data || data.length === 0) {
    return { ok: false as const, error: "삭제할 문의가 없습니다." };
  }
  return { ok: true as const };
}

// ─── Hero Section ───────────────────────────────────────────

export async function getAdminHeroSection(): Promise<HeroSectionMedia | null> {
  if (!supabaseAuth) return null;

  const { data, error } = await supabaseAuth
    .from("site_content")
    .select("metadata")
    .eq("key", "hero_section")
    .maybeSingle();

  if (error || !data || !data.metadata || typeof data.metadata !== "object" || Array.isArray(data.metadata)) {
    return null;
  }

  const metadata = data.metadata as Record<string, unknown>;
  const mediaUrl = typeof metadata.mediaUrl === "string" ? normalizeSupabaseAssetUrl(metadata.mediaUrl) : "";
  const configuredImageUrls = normalizeHeroImageUrls(metadata.imageUrls ?? metadata.mediaUrls);
  const mediaType: HeroMediaType = metadata.mediaType === "image" || configuredImageUrls.length > 0 || isImageMediaUrl(mediaUrl)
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

export async function updateAdminHeroSection(
  input: HeroSectionMedia,
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!supabaseAuth) return { ok: false, error: "Not connected" };
  if (!input.mediaUrl.trim()) return { ok: false, error: "히어로 미디어 URL이 필요합니다." };

  const { error } = await supabaseAuth
    .from("site_content")
    .upsert(
      {
        key: "hero_section",
        title: "Hero Section",
        content: null,
        metadata: {
          mediaUrl: input.mediaUrl.trim(),
          mediaType: input.mediaType,
          posterUrl: input.posterUrl?.trim() || null,
          imageUrls: input.mediaType === "image"
            ? (input.imageUrls ?? [input.mediaUrl])
                .map((url) => url.trim())
                .filter(Boolean)
            : [],
        },
      },
      { onConflict: "key" },
    );

  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

// ─── Image Upload ───────────────────────────────────────────

export async function uploadImage(
  bucket: string,
  file: File,
  options: { directory?: string } = {},
): Promise<{ url: string | null; error: string | null }> {
  if (!supabaseAuth) return { url: null, error: "Not connected" };

  const ext = file.name.split(".").pop() ?? "jpg";
  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const directory = options.directory?.replace(/^\/+|\/+$/g, "");
  const filePath = directory ? `${directory}/${fileName}` : fileName;

  const { error } = await supabaseAuth.storage
    .from(bucket)
    .upload(filePath, file, {
      cacheControl: "0",
      contentType: file.type || undefined,
      upsert: false,
    });

  if (error) return { url: null, error: error.message };

  const { data } = supabaseAuth.storage.from(bucket).getPublicUrl(filePath);
  return { url: data.publicUrl, error: null };
}
