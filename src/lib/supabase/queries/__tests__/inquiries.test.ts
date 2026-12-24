import { describe, expect, it, vi } from "vitest";

vi.mock("../../client", () => ({
  hasSupabaseClientEnv: false,
  supabaseClient: null,
}));

vi.mock("../utils", () => ({
  cloneData: <T>(v: T): T => structuredClone(v),
  withDelay: <T>(v: T): Promise<T> => Promise.resolve(v),
}));

import {
  createInquiry,
  validateInquiryInput,
  isValidStatusTransition,
  getNextStatuses,
} from "../inquiries";

// ── P4-R1-T1: createInquiry validation contract ─────────────

describe("P4-R1-T1: createInquiry validation", () => {
  const validInput = {
    name: "홍길동",
    phone: "010-1234-5678",
    message: "문의 드립니다",
    privacyAgreed: true,
  };

  describe("validateInquiryInput", () => {
    it("returns null for valid input", () => {
      expect(validateInquiryInput(validInput)).toBeNull();
    });

    it("rejects empty name", () => {
      expect(validateInquiryInput({ ...validInput, name: "" })).toBe(
        "이름을 입력해 주세요."
      );
    });

    it("rejects whitespace-only name", () => {
      expect(validateInquiryInput({ ...validInput, name: "   " })).toBe(
        "이름을 입력해 주세요."
      );
    });

    it("rejects short phone number", () => {
      expect(validateInquiryInput({ ...validInput, phone: "1234" })).toBe(
        "연락처를 정확히 입력해 주세요."
      );
    });

    it("rejects empty phone", () => {
      expect(validateInquiryInput({ ...validInput, phone: "" })).toBe(
        "연락처를 정확히 입력해 주세요."
      );
    });

    it("rejects when privacy not agreed", () => {
      expect(
        validateInquiryInput({ ...validInput, privacyAgreed: false })
      ).toBe("개인정보 수집 동의가 필요합니다.");
    });

    it("rejects empty message", () => {
      expect(validateInquiryInput({ ...validInput, message: "" })).toBe(
        "문의 내용을 입력해 주세요."
      );
    });

    it("accepts phone with hyphens (normalizes digits)", () => {
      expect(
        validateInquiryInput({ ...validInput, phone: "010-1234-5678" })
      ).toBeNull();
    });
  });

  describe("createInquiry", () => {
    it("returns validation error for invalid input", async () => {
      const result = await createInquiry({ ...validInput, name: "" });
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.message).toBe("이름을 입력해 주세요.");
      }
    });

    it("returns backend error when no Supabase connection", async () => {
      const result = await createInquiry(validInput);
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.message).toContain("백엔드 연결");
      }
    });
  });
});

// ── P4-R1-T1: Status lifecycle contract ─────────────────────

describe("P4-R1-T1: Inquiry status lifecycle", () => {
  describe("isValidStatusTransition", () => {
    it("allows new -> in_progress", () => {
      expect(isValidStatusTransition("new", "in_progress")).toBe(true);
    });

    it("allows new -> cancelled", () => {
      expect(isValidStatusTransition("new", "cancelled")).toBe(true);
    });

    it("disallows new -> completed", () => {
      expect(isValidStatusTransition("new", "completed")).toBe(false);
    });

    it("allows in_progress -> completed", () => {
      expect(isValidStatusTransition("in_progress", "completed")).toBe(true);
    });

    it("allows in_progress -> cancelled", () => {
      expect(isValidStatusTransition("in_progress", "cancelled")).toBe(true);
    });

    it("disallows completed -> any", () => {
      expect(isValidStatusTransition("completed", "new")).toBe(false);
      expect(isValidStatusTransition("completed", "in_progress")).toBe(false);
      expect(isValidStatusTransition("completed", "cancelled")).toBe(false);
    });

    it("disallows cancelled -> any", () => {
      expect(isValidStatusTransition("cancelled", "new")).toBe(false);
      expect(isValidStatusTransition("cancelled", "in_progress")).toBe(false);
      expect(isValidStatusTransition("cancelled", "completed")).toBe(false);
    });
  });

  describe("getNextStatuses", () => {
    it("returns [in_progress, cancelled] for new", () => {
      expect(getNextStatuses("new")).toEqual(["in_progress", "cancelled"]);
    });

    it("returns [completed, cancelled] for in_progress", () => {
      expect(getNextStatuses("in_progress")).toEqual([
        "completed",
        "cancelled",
      ]);
    });

    it("returns empty for completed", () => {
      expect(getNextStatuses("completed")).toEqual([]);
    });

    it("returns empty for cancelled", () => {
      expect(getNextStatuses("cancelled")).toEqual([]);
    });
  });
});
