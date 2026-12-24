import { describe, expect, it, vi } from "vitest";

vi.mock("../../auth", () => ({
  supabaseAuth: null,
}));

import {
  writeAuditLog,
  getAuditLogs,
  validateAuditInput,
} from "../audit";
import type { WriteAuditLogInput } from "../audit";

// ── P6-R5-T1: Audit logs write contract ─────────────────────

describe("P6-R5-T1: Audit logs write contract", () => {
  const validInput: WriteAuditLogInput = {
    adminId: "admin-1",
    action: "create",
    tableName: "programs",
    recordId: "prog-1",
    changes: { title: "New Program" },
  };

  describe("validateAuditInput", () => {
    it("returns null for valid input", () => {
      expect(validateAuditInput(validInput)).toBeNull();
    });

    it("rejects empty adminId", () => {
      expect(validateAuditInput({ ...validInput, adminId: "" })).toBe(
        "Admin ID is required"
      );
    });

    it("rejects whitespace-only adminId", () => {
      expect(validateAuditInput({ ...validInput, adminId: "   " })).toBe(
        "Admin ID is required"
      );
    });

    it("rejects empty tableName", () => {
      expect(validateAuditInput({ ...validInput, tableName: "" })).toBe(
        "Table name is required"
      );
    });

    it("accepts input without optional recordId", () => {
      const { recordId, ...minimal } = validInput;
      expect(validateAuditInput(minimal)).toBeNull();
    });

    it("accepts input without optional changes", () => {
      const { changes, ...minimal } = validInput;
      expect(validateAuditInput(minimal)).toBeNull();
    });

    it("accepts all valid action types", () => {
      const actions = ["create", "update", "delete", "upload", "status_change"] as const;
      for (const action of actions) {
        expect(validateAuditInput({ ...validInput, action })).toBeNull();
      }
    });
  });

  describe("writeAuditLog", () => {
    it("returns validation error for empty adminId", async () => {
      const result = await writeAuditLog({ ...validInput, adminId: "" });
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.error).toBe("Admin ID is required");
    });

    it("returns validation error for empty tableName", async () => {
      const result = await writeAuditLog({ ...validInput, tableName: "" });
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.error).toBe("Table name is required");
    });

    it("returns {ok: false} when not connected (valid input)", async () => {
      const result = await writeAuditLog(validInput);
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.error).toBe("Not connected");
    });
  });

  describe("getAuditLogs", () => {
    it("returns empty array when not connected", async () => {
      const result = await getAuditLogs();
      expect(result).toEqual([]);
    });

    it("returns empty array with tableName filter", async () => {
      const result = await getAuditLogs({ tableName: "programs" });
      expect(result).toEqual([]);
    });

    it("returns empty array with adminId filter", async () => {
      const result = await getAuditLogs({ adminId: "admin-1" });
      expect(result).toEqual([]);
    });

    it("returns empty array with limit", async () => {
      const result = await getAuditLogs({ limit: 10 });
      expect(result).toEqual([]);
    });

    it("return type is array", async () => {
      const result = await getAuditLogs();
      expect(Array.isArray(result)).toBe(true);
    });
  });
});
