import { describe, expect, it, vi } from "vitest";

// Mock the Supabase client module — fallback-only mode
vi.mock("../../client", () => ({
  hasSupabaseClientEnv: false,
  supabaseClient: null,
}));

vi.mock("../utils", () => ({
  cloneData: <T>(v: T): T => structuredClone(v),
  withDelay: <T>(v: T): Promise<T> => Promise.resolve(v),
}));

import { getModels, getModelById, getModelActivities } from "../models";

// ── P3-R1: getModels resource read contract ───────────────────

describe("P3-R1: getModels resource read contract", () => {
  it("returns all seed models by default", async () => {
    const models = await getModels();
    expect(models.length).toBeGreaterThan(0);
  });

  it("each model has required fields", async () => {
    const models = await getModels();
    for (const m of models) {
      expect(typeof m.id).toBe("string");
      expect(typeof m.name).toBe("string");
      expect(["Women", "Men", "Artist"]).toContain(m.category);
      expect(typeof m.height).toBe("string");
      expect(typeof m.image).toBe("string");
      expect(Array.isArray(m.portfolio)).toBe(true);
    }
  });

  it("filters by category 'Women'", async () => {
    const women = await getModels({ category: "Women" });
    expect(women.length).toBeGreaterThan(0);
    for (const m of women) {
      expect(m.category).toBe("Women");
    }
  });

  it("filters by category 'Men'", async () => {
    const men = await getModels({ category: "Men" });
    expect(men.length).toBeGreaterThan(0);
    for (const m of men) {
      expect(m.category).toBe("Men");
    }
  });

  it("filters by category 'Artist'", async () => {
    const artists = await getModels({ category: "Artist" });
    expect(artists.length).toBeGreaterThan(0);
    for (const m of artists) {
      expect(m.category).toBe("Artist");
    }
  });

  it("respects limit parameter", async () => {
    const models = await getModels({ limit: 2 });
    expect(models.length).toBeLessThanOrEqual(2);
  });

  it("every model has a non-empty portfolio", async () => {
    const models = await getModels();
    for (const m of models) {
      expect(m.portfolio.length).toBeGreaterThan(0);
    }
  });

  it("returns deep clones (mutation-safe)", async () => {
    const a = await getModels();
    const b = await getModels();
    expect(a).toEqual(b);
    expect(a).not.toBe(b);
    expect(a[0]).not.toBe(b[0]);
  });
});

// ── P3-R2: getModelById with image hydration ─────────────────

describe("P3-R2: getModelById with image hydration", () => {
  it("returns a model for valid id", async () => {
    const model = await getModelById("1");
    expect(model).not.toBeNull();
    expect(model!.id).toBe("1");
    expect(model!.name).toBe("JI-WOO KIM");
  });

  it("returns null for empty string id", async () => {
    const model = await getModelById("");
    expect(model).toBeNull();
  });

  it("returns null for non-existent id", async () => {
    const model = await getModelById("non-existent-id");
    expect(model).toBeNull();
  });

  it("includes portfolio array (image hydration)", async () => {
    const model = await getModelById("1");
    expect(model).not.toBeNull();
    expect(Array.isArray(model!.portfolio)).toBe(true);
    expect(model!.portfolio.length).toBeGreaterThan(0);
  });

  it("model.image is a non-empty string", async () => {
    const model = await getModelById("1");
    expect(model).not.toBeNull();
    expect(typeof model!.image).toBe("string");
    expect(model!.image.length).toBeGreaterThan(0);
  });

  it("returns a deep clone (mutation-safe)", async () => {
    const a = await getModelById("1");
    const b = await getModelById("1");
    expect(a).toEqual(b);
    expect(a).not.toBe(b);
  });
});

// ── P3-R3: getModelActivities query contract ─────────────────

describe("P3-R3: getModelActivities query contract", () => {
  it("returns activities for a model with activities", async () => {
    const activities = await getModelActivities({ modelId: "1" });
    expect(activities.length).toBeGreaterThan(0);
    for (const a of activities) {
      expect(a.model_id).toBe("1");
    }
  });

  it("returns empty array for empty modelId", async () => {
    const activities = await getModelActivities({ modelId: "" });
    expect(activities).toEqual([]);
  });

  it("returns empty array for model with no activities", async () => {
    const activities = await getModelActivities({ modelId: "999" });
    expect(activities).toEqual([]);
  });

  it("each activity has required fields", async () => {
    const activities = await getModelActivities({ modelId: "1" });
    for (const a of activities) {
      expect(typeof a.id).toBe("string");
      expect(typeof a.model_id).toBe("string");
      expect(typeof a.title).toBe("string");
      expect(["fashion_show", "photoshoot", "broadcast", "advertisement", "other"]).toContain(a.category);
      expect(typeof a.created_at).toBe("string");
    }
  });

  it("filters by category", async () => {
    const activities = await getModelActivities({
      modelId: "1",
      category: "fashion_show",
    });
    expect(activities.length).toBeGreaterThan(0);
    for (const a of activities) {
      expect(a.category).toBe("fashion_show");
    }
  });

  it("returns empty for non-matching category filter", async () => {
    const activities = await getModelActivities({
      modelId: "1",
      category: "broadcast",
    });
    expect(activities).toEqual([]);
  });

  it("respects limit parameter", async () => {
    const activities = await getModelActivities({ modelId: "1", limit: 1 });
    expect(activities.length).toBeLessThanOrEqual(1);
  });

  it("sorts by activity_date descending", async () => {
    const activities = await getModelActivities({ modelId: "1" });
    for (let i = 1; i < activities.length; i++) {
      const prev = activities[i - 1].activity_date ?? "";
      const curr = activities[i].activity_date ?? "";
      expect(prev >= curr).toBe(true);
    }
  });

  it("returns deep clones (mutation-safe)", async () => {
    const a = await getModelActivities({ modelId: "1" });
    const b = await getModelActivities({ modelId: "1" });
    expect(a).toEqual(b);
    expect(a).not.toBe(b);
  });
});
