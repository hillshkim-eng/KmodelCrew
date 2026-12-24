import { describe, expect, it, vi } from "vitest";

vi.mock("../../client", () => ({
  hasSupabaseClientEnv: false,
  supabaseClient: null,
}));

vi.mock("../utils", () => ({
  cloneData: <T>(v: T): T => structuredClone(v),
  withDelay: <T>(v: T): Promise<T> => Promise.resolve(v),
}));

import { getSiteContentByKey, getContactInfo, getHeroSectionMedia } from "../siteContent";

// ── P4-R1-T2 + P5-R1-T1: siteContent query contract ────────

describe("P5-R1-T1: getSiteContentByKey", () => {
  it("returns content for valid key 'about_intro'", async () => {
    const content = await getSiteContentByKey("about_intro");
    expect(content).not.toBeNull();
    expect(content!.key).toBe("about_intro");
    expect(typeof content!.title).toBe("string");
    expect(typeof content!.content).toBe("string");
  });

  it("returns content for 'about_philosophy'", async () => {
    const content = await getSiteContentByKey("about_philosophy");
    expect(content).not.toBeNull();
    expect(content!.key).toBe("about_philosophy");
  });

  it("returns content for 'contact_info'", async () => {
    const content = await getSiteContentByKey("contact_info");
    expect(content).not.toBeNull();
    expect(content!.key).toBe("contact_info");
    expect(content!.metadata).not.toBeNull();
  });

  it("returns null for empty key", async () => {
    const content = await getSiteContentByKey("");
    expect(content).toBeNull();
  });

  it("returns null for non-existent key", async () => {
    const content = await getSiteContentByKey("non_existent_key");
    expect(content).toBeNull();
  });

  it("each row has required SiteContentRow fields", async () => {
    const content = await getSiteContentByKey("about_intro");
    expect(content).not.toBeNull();
    expect(typeof content!.id).toBe("string");
    expect(typeof content!.key).toBe("string");
    expect(typeof content!.updated_at).toBe("string");
  });

  it("returns deep clones (mutation-safe)", async () => {
    const a = await getSiteContentByKey("about_intro");
    const b = await getSiteContentByKey("about_intro");
    expect(a).toEqual(b);
    expect(a).not.toBe(b);
  });
});

describe("Hero section media", () => {
  it("returns null when hero section metadata is not configured", async () => {
    const media = await getHeroSectionMedia();
    expect(media).toBeNull();
  });
});

// ── P4-R1-T2: getContactInfo contract ───────────────────────

describe("P4-R1-T2: getContactInfo", () => {
  it("returns contact info object", async () => {
    const info = await getContactInfo();
    expect(info).toHaveProperty("phone");
    expect(info).toHaveProperty("email");
    expect(info).toHaveProperty("addressLines");
  });

  it("phone is a non-empty string", async () => {
    const info = await getContactInfo();
    expect(typeof info.phone).toBe("string");
    expect(info.phone.length).toBeGreaterThan(0);
  });

  it("email is a non-empty string", async () => {
    const info = await getContactInfo();
    expect(typeof info.email).toBe("string");
    expect(info.email.length).toBeGreaterThan(0);
  });

  it("addressLines is a non-empty string array", async () => {
    const info = await getContactInfo();
    expect(Array.isArray(info.addressLines)).toBe(true);
    expect(info.addressLines.length).toBeGreaterThan(0);
    for (const line of info.addressLines) {
      expect(typeof line).toBe("string");
    }
  });

  it("returns deep clones (mutation-safe)", async () => {
    const a = await getContactInfo();
    const b = await getContactInfo();
    expect(a).toEqual(b);
    expect(a).not.toBe(b);
  });
});
