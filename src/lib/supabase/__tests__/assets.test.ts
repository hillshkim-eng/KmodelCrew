import { describe, expect, it } from "vitest";

import {
  HOSTINGER_DOCKER_SUPABASE_URL,
  LEGACY_HOSTINGER_DOCKER_SUPABASE_URLS,
  normalizeSupabaseAssetUrl,
} from "../assets";

describe("normalizeSupabaseAssetUrl", () => {
  it("rewrites Hostinger Docker Supabase assets to the configured public proxy", () => {
    const source = `${HOSTINGER_DOCKER_SUPABASE_URL}/storage/v1/object/public/site/photo.jpg`;

    expect(normalizeSupabaseAssetUrl(source, "https://kmodelcrew.com/supabase")).toBe(
      "https://kmodelcrew.com/supabase/storage/v1/object/public/site/photo.jpg",
    );
  });

  it("rewrites legacy Hostinger Docker Supabase asset urls to the configured public proxy", () => {
    const legacyUrl = LEGACY_HOSTINGER_DOCKER_SUPABASE_URLS[0];
    const source = `${legacyUrl}/storage/v1/object/public/site/photo.jpg`;

    expect(normalizeSupabaseAssetUrl(source, "https://kmodelcrew.com/supabase")).toBe(
      "https://kmodelcrew.com/supabase/storage/v1/object/public/site/photo.jpg",
    );
  });

  it("rewrites the old public proxy url to the configured Supabase project", () => {
    expect(
      normalizeSupabaseAssetUrl(
        "https://kmodelcrew.com/supabase/storage/v1/object/public/site/photo.jpg",
        "https://example.supabase.co",
      ),
    ).toBe("https://example.supabase.co/storage/v1/object/public/site/photo.jpg");
  });

  it("preserves query strings and hashes", () => {
    const source = `${HOSTINGER_DOCKER_SUPABASE_URL}/storage/v1/object/public/site/photo.jpg?width=600#main`;

    expect(normalizeSupabaseAssetUrl(source, "https://kmodelcrew.com/supabase/")).toBe(
      "https://kmodelcrew.com/supabase/storage/v1/object/public/site/photo.jpg?width=600#main",
    );
  });

  it("keeps relative and third-party urls unchanged", () => {
    expect(normalizeSupabaseAssetUrl("/program.png", "https://kmodelcrew.com/supabase")).toBe("/program.png");
    expect(normalizeSupabaseAssetUrl("https://example.com/photo.jpg", "https://kmodelcrew.com/supabase")).toBe(
      "https://example.com/photo.jpg",
    );
  });
});
