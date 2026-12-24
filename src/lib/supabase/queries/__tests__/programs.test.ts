import { describe, expect, it, vi, beforeEach } from "vitest";

// Mock the Supabase client module before importing programs
vi.mock("../../client", () => ({
  hasSupabaseClientEnv: false,
  supabaseClient: null,
}));

// Mock utils to skip delays
vi.mock("../utils", () => ({
  cloneData: <T>(v: T): T => structuredClone(v),
  withDelay: <T>(v: T): Promise<T> => Promise.resolve(v),
}));

import {
  getPrograms,
  getProgramById,
  getInstructors,
  getProgramByIdWithInstructor,
} from "../programs";

// ── P2-R1-T1: getPrograms + getProgramById ────────────────────

describe("P2-R1-T1: Programs resource read contract", () => {
  describe("getPrograms", () => {
    it("returns only active programs by default", async () => {
      const programs = await getPrograms();
      expect(programs.length).toBeGreaterThan(0);
      for (const p of programs) {
        expect(p.is_active).toBe(true);
      }
    });

    it("returns programs sorted by display_order ascending", async () => {
      const programs = await getPrograms();
      for (let i = 1; i < programs.length; i++) {
        expect(programs[i].display_order).toBeGreaterThanOrEqual(
          programs[i - 1].display_order
        );
      }
    });

    it("respects limit parameter", async () => {
      const programs = await getPrograms({ limit: 2 });
      expect(programs.length).toBeLessThanOrEqual(2);
    });

    it("includes inactive programs when includeInactive is true", async () => {
      const all = await getPrograms({ includeInactive: true });
      const active = await getPrograms();
      expect(all.length).toBeGreaterThanOrEqual(active.length);
    });

    it("each program has required fields", async () => {
      const programs = await getPrograms();
      for (const p of programs) {
        expect(p).toHaveProperty("id");
        expect(p).toHaveProperty("title");
        expect(p).toHaveProperty("target_audience");
        expect(p).toHaveProperty("duration_weeks");
        expect(p).toHaveProperty("description");
        expect(p).toHaveProperty("is_active");
        expect(p).toHaveProperty("display_order");
        expect(p).toHaveProperty("curriculum");
        expect(Array.isArray(p.curriculum)).toBe(true);
      }
    });
  });

  describe("getProgramById", () => {
    it("returns a program when given a valid ID", async () => {
      const program = await getProgramById("prog-beginner");
      expect(program).not.toBeNull();
      expect(program!.id).toBe("prog-beginner");
      expect(program!.title).toBe("입문반");
    });

    it("returns null for empty string ID", async () => {
      const program = await getProgramById("");
      expect(program).toBeNull();
    });

    it("returns null for non-existent ID", async () => {
      const program = await getProgramById("non-existent-id");
      expect(program).toBeNull();
    });

    it("returns a deep clone (mutation-safe)", async () => {
      const a = await getProgramById("prog-beginner");
      const b = await getProgramById("prog-beginner");
      expect(a).toEqual(b);
      expect(a).not.toBe(b);
    });

    it("includes curriculum array", async () => {
      const program = await getProgramById("prog-beginner");
      expect(program).not.toBeNull();
      expect(Array.isArray(program!.curriculum)).toBe(true);
    });
  });
});

// ── P2-R1-T2: Instructors resource contract ───────────────────

describe("P2-R1-T2: Instructors resource contract", () => {
  describe("getInstructors", () => {
    it("returns only active instructors", async () => {
      const instructors = await getInstructors();
      expect(instructors.length).toBeGreaterThan(0);
      for (const inst of instructors) {
        expect(inst.is_active).toBe(true);
      }
    });

    it("returns instructors sorted by display_order ascending", async () => {
      const instructors = await getInstructors();
      for (let i = 1; i < instructors.length; i++) {
        expect(instructors[i].display_order).toBeGreaterThanOrEqual(
          instructors[i - 1].display_order
        );
      }
    });

    it("each instructor has required fields matching Instructor type", async () => {
      const instructors = await getInstructors();
      for (const inst of instructors) {
        expect(typeof inst.id).toBe("string");
        expect(typeof inst.name).toBe("string");
        expect(typeof inst.role).toBe("string");
        expect(inst.bio === null || typeof inst.bio === "string").toBe(true);
        expect(
          inst.photo_url === null || typeof inst.photo_url === "string"
        ).toBe(true);
        expect(typeof inst.is_active).toBe("boolean");
        expect(typeof inst.display_order).toBe("number");
        expect(typeof inst.created_at).toBe("string");
        expect(typeof inst.updated_at).toBe("string");
      }
    });

    it("returns a deep clone (mutation-safe)", async () => {
      const a = await getInstructors();
      const b = await getInstructors();
      expect(a).toEqual(b);
      expect(a).not.toBe(b);
    });
  });
});

// ── P2-R1-T3: Program detail aggregator contract ──────────────

describe("P2-R1-T3: Program detail aggregator contract", () => {
  describe("getProgramByIdWithInstructor", () => {
    it("returns { program, instructor } shape", async () => {
      const result = await getProgramByIdWithInstructor("prog-beginner");
      expect(result).toHaveProperty("program");
      expect(result).toHaveProperty("instructor");
    });

    it("returns both null for empty ID", async () => {
      const result = await getProgramByIdWithInstructor("");
      expect(result.program).toBeNull();
      expect(result.instructor).toBeNull();
    });

    it("returns both null for non-existent ID", async () => {
      const result = await getProgramByIdWithInstructor("non-existent");
      expect(result.program).toBeNull();
      expect(result.instructor).toBeNull();
    });

    it("returns program with null instructor when instructor_id is null", async () => {
      // prog-beginner has instructor_id: null in mock data
      const result = await getProgramByIdWithInstructor("prog-beginner");
      expect(result.program).not.toBeNull();
      expect(result.program!.id).toBe("prog-beginner");
      expect(result.instructor).toBeNull();
    });

    it("program and instructor are deep clones", async () => {
      const a = await getProgramByIdWithInstructor("prog-beginner");
      const b = await getProgramByIdWithInstructor("prog-beginner");
      expect(a.program).toEqual(b.program);
      expect(a.program).not.toBe(b.program);
    });

    it("returns valid program data with curriculum", async () => {
      const result = await getProgramByIdWithInstructor("prog-beginner");
      expect(result.program).not.toBeNull();
      expect(Array.isArray(result.program!.curriculum)).toBe(true);
    });
  });
});
