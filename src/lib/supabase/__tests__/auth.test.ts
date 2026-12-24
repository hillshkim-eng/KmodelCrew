import { describe, expect, it, vi, beforeEach } from "vitest";

// Mock supabaseAuth as null to test null-guard paths
vi.mock("../auth", async () => {
  const actual = await vi.importActual<typeof import("../auth")>("../auth");
  return {
    ...actual,
    supabaseAuth: null,
  };
});

describe("Supabase auth null-guard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("signIn returns error when supabaseAuth is null", async () => {
    const { signIn } = await import("../auth");
    const result = await signIn("test@test.com", "password");
    expect(result.user).toBeNull();
    expect(result.error).toBeTruthy();
  });

  it("signOut does not throw when supabaseAuth is null", async () => {
    const { signOut } = await import("../auth");
    await expect(signOut()).resolves.not.toThrow();
  });

  it("getSession returns null when supabaseAuth is null", async () => {
    const { getSession } = await import("../auth");
    const session = await getSession();
    expect(session).toBeNull();
  });

  it("getUser returns null when supabaseAuth is null", async () => {
    const { getUser } = await import("../auth");
    const user = await getUser();
    expect(user).toBeNull();
  });

  it("onAuthStateChange returns noop unsubscribe when supabaseAuth is null", async () => {
    const { onAuthStateChange } = await import("../auth");
    const result = onAuthStateChange(() => {});
    expect(result).toHaveProperty("unsubscribe");
    expect(typeof result.unsubscribe).toBe("function");
    result.unsubscribe(); // should not throw
  });
});
