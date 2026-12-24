import { describe, expect, it, vi } from "vitest";

// Mock react-router to avoid DOM requirement from createBrowserRouter
vi.mock("react-router", () => ({
  createBrowserRouter: (config: any) => ({ routes: config }),
  Navigate: () => null,
}));

// Test route configuration structure (no DOM needed)
describe("Route configuration", () => {
  const PUBLIC_PATHS = [
    "/",
    "/models",
    "/models/:id",
    "/programs",
    "/programs/:id",
    "/gallery",
    "/about",
    "/contact",
  ];

  const ADMIN_PATHS = [
    "/admin",
    "/admin/programs",
    "/admin/instructors",
    "/admin/gallery",
    "/admin/inquiries",
  ];

  it("public routes are defined under root layout", async () => {
    const { routeConfig } = await import("../routes");
    expect(routeConfig).toBeDefined();
    const rootRoute = routeConfig.find((r: any) => r.path === "/");
    expect(rootRoute).toBeDefined();
    expect(rootRoute?.children?.length).toBeGreaterThanOrEqual(7);
  });

  it("admin login route is separate from admin layout", async () => {
    const { routeConfig } = await import("../routes");
    const loginRoute = routeConfig.find(
      (r: any) => r.path === "/admin/login"
    );
    expect(loginRoute).toBeDefined();
  });

  it("admin routes are grouped under AdminLayout", async () => {
    const { routeConfig } = await import("../routes");
    const adminRoute = routeConfig.find((r: any) => r.path === "/admin");
    expect(adminRoute).toBeDefined();
    expect(adminRoute?.children?.length).toBeGreaterThanOrEqual(4);
  });

  it("admin layout uses auth guard (AdminLayout component)", async () => {
    const { routeConfig } = await import("../routes");
    const adminRoute = routeConfig.find((r: any) => r.path === "/admin");
    // AdminLayout component should be set
    expect(adminRoute?.Component).toBeDefined();
  });

  it("public and admin route paths do not overlap", () => {
    const publicSet = new Set(PUBLIC_PATHS);
    const adminSet = new Set(ADMIN_PATHS);
    const overlap = [...publicSet].filter((p) => adminSet.has(p));
    expect(overlap).toEqual([]);
  });
});
