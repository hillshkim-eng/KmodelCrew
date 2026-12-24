import { describe, expect, it, vi } from "vitest";

// Mock auth module — supabaseAuth = null (no connection)
vi.mock("../../auth", () => ({
  supabaseAuth: null,
}));

import {
  getAdminPrograms,
  createProgram,
  updateProgram,
  deleteProgram,
  getAdminInstructors,
  createInstructor,
  updateInstructor,
  deleteInstructor,
  getAdminGalleryImages,
  createGalleryImage,
  getNextGalleryDisplayOrder,
  deleteGalleryImage,
  getAdminHeroSection,
  updateAdminHeroSection,
  getAdminInquiries,
  updateInquiryStatus,
  deleteInquiry,
  uploadImage,
} from "../admin";

// ── P6-R1-T1: Admin Programs CRUD ────────────────────────────

describe("P6-R1-T1: Admin Programs CRUD", () => {
  describe("getAdminPrograms", () => {
    it("returns empty array when not connected", async () => {
      const result = await getAdminPrograms();
      expect(result).toEqual([]);
    });

    it("return type is ProgramRow[]", async () => {
      const result = await getAdminPrograms();
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe("createProgram", () => {
    it("returns {ok: false} when not connected", async () => {
      const result = await createProgram({
        title: "테스트 프로그램",
        subtitle: null,
        target_audience: "테스트",
        duration_weeks: 8,
        capacity: 10,
        price_krw: null,
        tuition_label: null,
        thumbnail_url: null,
        description: "설명",
        instructor_id: null,
        is_active: true,
        display_order: 1,
        starts_at: null,
      });
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.error).toBe("Not connected");
    });
  });

  describe("updateProgram", () => {
    it("returns {ok: false} when not connected", async () => {
      const result = await updateProgram("prog-1", { title: "Updated" });
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.error).toBe("Not connected");
    });
  });

  describe("deleteProgram", () => {
    it("returns {ok: false} when not connected", async () => {
      const result = await deleteProgram("prog-1");
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.error).toBe("Not connected");
    });
  });
});

// ── P6-R2-T1: Admin Instructors CRUD ─────────────────────────

describe("P6-R2-T1: Admin Instructors CRUD", () => {
  describe("getAdminInstructors", () => {
    it("returns empty array when not connected", async () => {
      const result = await getAdminInstructors();
      expect(result).toEqual([]);
    });
  });

  describe("createInstructor", () => {
    it("returns {ok: false} when not connected", async () => {
      const result = await createInstructor({
        name: "테스트 강사",
        role: "Coach",
        bio: null,
        photo_url: null,
        is_active: true,
        display_order: 1,
      });
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.error).toBe("Not connected");
    });
  });

  describe("updateInstructor", () => {
    it("returns {ok: false} when not connected", async () => {
      const result = await updateInstructor("inst-1", { name: "Updated" });
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.error).toBe("Not connected");
    });
  });

  describe("deleteInstructor", () => {
    it("returns {ok: false} when not connected", async () => {
      const result = await deleteInstructor("inst-1");
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.error).toBe("Not connected");
    });
  });
});

// ── P6-R3-T1: Admin Gallery CRUD + Upload ────────────────────

describe("P6-R3-T1: Admin Gallery CRUD", () => {
  describe("getAdminGalleryImages", () => {
    it("returns empty array when not connected", async () => {
      const result = await getAdminGalleryImages("awards");
      expect(result).toEqual([]);
    });
  });

  describe("createGalleryImage", () => {
    it("returns {ok: false} when not connected", async () => {
      const result = await createGalleryImage("awards", "/img.jpg", "alt");
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.error).toBe("Not connected");
    });

    it("assigns a display order before the current first image", () => {
      expect(getNextGalleryDisplayOrder([{ display_order: 1 }])).toBe(0);
      expect(getNextGalleryDisplayOrder([{ display_order: -3 }])).toBe(-4);
      expect(getNextGalleryDisplayOrder([])).toBe(1);
      expect(getNextGalleryDisplayOrder(null)).toBe(1);
    });
  });

  describe("deleteGalleryImage", () => {
    it("returns {ok: false} when not connected", async () => {
      const result = await deleteGalleryImage("img-1");
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.error).toBe("Not connected");
    });

    it("returns {ok: false} for empty id (not connected takes precedence)", async () => {
      const result = await deleteGalleryImage("");
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.error).toBe("Not connected");
    });

    it("returns {ok: false} for whitespace-only id (not connected takes precedence)", async () => {
      const result = await deleteGalleryImage("   ");
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.error).toBe("Not connected");
    });
  });

  describe("uploadImage", () => {
    it("returns {url: null, error} when not connected", async () => {
      const fakeFile = new File(["data"], "test.jpg", { type: "image/jpeg" });
      const result = await uploadImage("gallery", fakeFile);
      expect(result.url).toBeNull();
      expect(result.error).toBe("Not connected");
    });
  });
});

// ── Hero Section Admin ───────────────────────────────────────

describe("Hero section admin", () => {
  it("returns null when hero section is not connected", async () => {
    const result = await getAdminHeroSection();
    expect(result).toBeNull();
  });

  it("returns {ok: false} when saving hero section while not connected", async () => {
    const result = await updateAdminHeroSection({
      mediaUrl: "/hero.mp4",
      mediaType: "video",
      posterUrl: null,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBe("Not connected");
  });
});

// ── P6-R4-T1: Admin Inquiries read + status update ──────────

describe("P6-R4-T1: Admin Inquiries", () => {
  describe("getAdminInquiries", () => {
    it("returns empty array when not connected", async () => {
      const result = await getAdminInquiries();
      expect(result).toEqual([]);
    });

    it("return type is array", async () => {
      const result = await getAdminInquiries();
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe("updateInquiryStatus", () => {
    it("returns {ok: false} when not connected", async () => {
      const result = await updateInquiryStatus("inq-1", "in_progress");
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.error).toBe("Not connected");
    });
  });

  describe("deleteInquiry", () => {
    it("returns {ok: false} when not connected", async () => {
      const result = await deleteInquiry("inq-1");
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.error).toBe("Not connected");
    });
  });
});
