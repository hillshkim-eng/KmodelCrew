import { describe, expect, it, vi } from "vitest";

vi.mock("../../client", () => ({
  hasSupabaseClientEnv: false,
  supabaseClient: null,
}));

vi.mock("../utils", () => ({
  cloneData: <T>(v: T): T => structuredClone(v),
  withDelay: <T>(v: T): Promise<T> => Promise.resolve(v),
}));

import { getGalleryImages, sortContentImagesByNewest } from "../gallery";
import type { GallerySection } from "../gallery";
import type { ContentImageRow } from "../../../types/database";

// ── P5-R1-T2: getGalleryImages with section key mapping ─────

describe("P5-R1-T2: getGalleryImages", () => {
  const sections: GallerySection[] = [
    "awards",
    "academy_gallery",
    "activities_gallery",
  ];

  for (const section of sections) {
    it(`returns images for section '${section}'`, async () => {
      const images = await getGalleryImages(section);
      expect(images.length).toBeGreaterThan(0);
      for (const img of images) {
        expect(typeof img.id).toBe("string");
        expect(typeof img.imageUrl).toBe("string");
        expect(typeof img.altText).toBe("string");
        expect(typeof img.displayOrder).toBe("number");
      }
    });
  }

  it("returns images sorted by displayOrder ascending", async () => {
    const images = await getGalleryImages("academy_gallery");
    for (let i = 1; i < images.length; i++) {
      expect(images[i].displayOrder).toBeGreaterThanOrEqual(
        images[i - 1].displayOrder
      );
    }
  });

  it("sorts raw content images by newest created_at first", () => {
    const rows: ContentImageRow[] = [
      {
        id: "old",
        content_id: "content",
        image_url: "/old.jpg",
        alt_text: "old",
        display_order: 1,
        created_at: "2024-01-01T00:00:00.000Z",
      },
      {
        id: "new-later-order",
        content_id: "content",
        image_url: "/new-later-order.jpg",
        alt_text: "new",
        display_order: 2,
        created_at: "2025-01-01T00:00:00.000Z",
      },
      {
        id: "new-first-order",
        content_id: "content",
        image_url: "/new-first-order.jpg",
        alt_text: "new",
        display_order: 1,
        created_at: "2025-01-01T00:00:00.000Z",
      },
    ];

    expect(sortContentImagesByNewest(rows).map((row) => row.id)).toEqual([
      "new-first-order",
      "new-later-order",
      "old",
    ]);
  });

  it("academy_gallery has 3 fallback images", async () => {
    const images = await getGalleryImages("academy_gallery");
    expect(images.length).toBe(3);
  });

  it("awards has 2 fallback images", async () => {
    const images = await getGalleryImages("awards");
    expect(images.length).toBe(2);
  });

  it("activities_gallery has 1 fallback image", async () => {
    const images = await getGalleryImages("activities_gallery");
    expect(images.length).toBe(1);
  });

  it("each image has GalleryImage shape", async () => {
    const images = await getGalleryImages("awards");
    for (const img of images) {
      expect(img).toHaveProperty("id");
      expect(img).toHaveProperty("imageUrl");
      expect(img).toHaveProperty("altText");
      expect(img).toHaveProperty("displayOrder");
    }
  });

  it("returns deep clones (mutation-safe)", async () => {
    const a = await getGalleryImages("awards");
    const b = await getGalleryImages("awards");
    expect(a).toEqual(b);
    expect(a).not.toBe(b);
    expect(a[0]).not.toBe(b[0]);
  });
});
