import { describe, expect, it } from "vitest";
import { validateSupabaseEnv } from "../client";

describe("Supabase client environment validation", () => {
  it("returns valid when both URL and key are present", () => {
    const result = validateSupabaseEnv(
      "https://example.supabase.co",
      "anon-key-123"
    );
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it("returns error when URL is missing", () => {
    const result = validateSupabaseEnv("", "anon-key-123");
    expect(result.valid).toBe(false);
    expect(result.errors).toContain("VITE_SUPABASE_URL is not set");
  });

  it("returns error when public key is missing", () => {
    const result = validateSupabaseEnv("https://example.supabase.co", "");
    expect(result.valid).toBe(false);
    expect(result.errors).toContain("VITE_SUPABASE_PUBLISHABLE_KEY or VITE_SUPABASE_ANON_KEY is not set");
  });

  it("returns both errors when both are missing", () => {
    const result = validateSupabaseEnv("", "");
    expect(result.valid).toBe(false);
    expect(result.errors).toHaveLength(2);
  });

  it("returns error for invalid URL format", () => {
    const result = validateSupabaseEnv("not-a-url", "anon-key-123");
    expect(result.valid).toBe(false);
    expect(result.errors[0]).toContain("VITE_SUPABASE_URL");
  });
});
