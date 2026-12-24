import { models as seedModels } from "../../../app/data/models";
import type {
  Model,
  ModelActivityCategory,
  ModelActivityRow,
  ModelImageRow,
  ModelProfileRow,
  ModelQueryParams,
} from "../../../types/database";
import { normalizeSupabaseAssetUrl } from "../assets";
import { hasSupabaseClientEnv, supabaseClient } from "../client";
import { cloneData, withDelay } from "./utils";

export interface ModelActivityQueryParams {
  modelId: string;
  category?: ModelActivityCategory;
  limit?: number;
}

function normalizeModelFromSeed(model: Model): Model {
  return {
    ...model,
    portfolio: model.portfolio.length > 0 ? model.portfolio : [model.image],
  };
}

function toSeedFallback(params: ModelQueryParams = {}): Model[] {
  const category = params.category;

  let rows = seedModels.map(normalizeModelFromSeed);

  if (category) {
    rows = rows.filter((model) => model.category === category);
  }

  if (typeof params.limit === "number") {
    rows = rows.slice(0, params.limit);
  }

  return rows;
}

function mapProfileToModel(profile: ModelProfileRow, imageRows: ModelImageRow[]): Model {
  const portfolio = imageRows
    .filter((image) => image.model_id === profile.id)
    .sort((a, b) => a.display_order - b.display_order)
    .map((image) => normalizeSupabaseAssetUrl(image.image_url));

  const primaryImage = profile.primary_image_url
    ? normalizeSupabaseAssetUrl(profile.primary_image_url)
    : portfolio[0] ?? "";

  return {
    id: profile.id,
    name: profile.name,
    category: profile.category,
    height: profile.height,
    bust: profile.bust ?? "-",
    waist: profile.waist ?? "-",
    hips: profile.hips ?? "-",
    shoe: profile.shoe ?? "-",
    hair: profile.hair ?? "-",
    eyes: profile.eyes ?? "-",
    image: primaryImage,
    portfolio: portfolio.length > 0 ? portfolio : primaryImage ? [primaryImage] : [],
  };
}

export async function getModels(params: ModelQueryParams = {}): Promise<Model[]> {
  const includeInactive = params.includeInactive ?? false;

  if (!hasSupabaseClientEnv || !supabaseClient) {
    return withDelay(cloneData(toSeedFallback(params)));
  }

  let query = supabaseClient
    .from("models")
    .select("*")
    .order("display_order", { ascending: true });

  if (!includeInactive) {
    query = query.eq("is_active", true);
  }

  if (params.category) {
    query = query.eq("category", params.category);
  }

  if (typeof params.limit === "number") {
    query = query.limit(params.limit);
  }

  const profileResult = await query;

  if (profileResult.error || !profileResult.data) {
    return withDelay(cloneData(toSeedFallback(params)));
  }

  const profiles = profileResult.data as ModelProfileRow[];

  if (profiles.length === 0) {
    return withDelay([]);
  }

  const modelIds = profiles.map((profile) => profile.id);
  const imagesResult = await supabaseClient
    .from("model_images")
    .select("*")
    .in("model_id", modelIds)
    .order("display_order", { ascending: true });

  const imageRows = (imagesResult.data ?? []) as ModelImageRow[];

  const rows = profiles.map((profile) => mapProfileToModel(profile, imageRows));
  return withDelay(cloneData(rows));
}

export async function getModelById(id: string): Promise<Model | null> {
  if (!id) {
    return withDelay(null);
  }

  if (!hasSupabaseClientEnv || !supabaseClient) {
    const row = toSeedFallback().find((model) => model.id === id) ?? null;
    return withDelay(cloneData(row));
  }

  const profileResult = await supabaseClient
    .from("models")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (profileResult.error || !profileResult.data) {
    const row = toSeedFallback().find((model) => model.id === id) ?? null;
    return withDelay(cloneData(row));
  }

  const imagesResult = await supabaseClient
    .from("model_images")
    .select("*")
    .eq("model_id", id)
    .order("display_order", { ascending: true });

  const mapped = mapProfileToModel(profileResult.data as ModelProfileRow, (imagesResult.data ?? []) as ModelImageRow[]);
  return withDelay(cloneData(mapped));
}

// ── Mock activity data for fallback ──────────────────────────

const seedActivities: ModelActivityRow[] = [
  {
    id: "act-1",
    model_id: "1",
    title: "Seoul Fashion Week SS25",
    category: "fashion_show",
    activity_date: "2025-03-15",
    description: "Main runway show at DDP",
    created_at: new Date().toISOString(),
  },
  {
    id: "act-2",
    model_id: "1",
    title: "Vogue Korea Editorial",
    category: "photoshoot",
    activity_date: "2025-02-10",
    description: "Spring editorial feature",
    created_at: new Date().toISOString(),
  },
  {
    id: "act-3",
    model_id: "2",
    title: "Samsung Galaxy Ad Campaign",
    category: "advertisement",
    activity_date: "2025-01-20",
    description: "Global ad campaign",
    created_at: new Date().toISOString(),
  },
];

export async function getModelActivities(
  params: ModelActivityQueryParams
): Promise<ModelActivityRow[]> {
  const { modelId, category, limit } = params;

  if (!modelId) {
    return withDelay([]);
  }

  if (hasSupabaseClientEnv && supabaseClient) {
    let query = supabaseClient
      .from("model_activities")
      .select("*")
      .eq("model_id", modelId)
      .order("activity_date", { ascending: false });

    if (category) {
      query = query.eq("category", category);
    }

    if (typeof limit === "number") {
      query = query.limit(limit);
    }

    const result = await query;

    if (!result.error && result.data) {
      return withDelay(cloneData(result.data as ModelActivityRow[]));
    }
  }

  // Fallback to seed data
  let rows = seedActivities.filter((a) => a.model_id === modelId);

  if (category) {
    rows = rows.filter((a) => a.category === category);
  }

  rows.sort((a, b) => {
    const dateA = a.activity_date ?? "";
    const dateB = b.activity_date ?? "";
    return dateB.localeCompare(dateA);
  });

  if (typeof limit === "number") {
    rows = rows.slice(0, limit);
  }

  return withDelay(cloneData(rows));
}
