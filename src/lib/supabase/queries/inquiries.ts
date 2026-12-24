import type { InquiryInsert, InquiryStatus } from "../../../types/database";
import { hasSupabaseClientEnv, supabaseClient } from "../client";
import { withDelay } from "./utils";

export type CreateInquiryInput = {
  name: string;
  phone: string;
  message: string;
  programId?: string | null;
  programTitle?: string | null;
  privacyAgreed: boolean;
};

export type CreateInquiryResult =
  | { ok: true }
  | {
      ok: false;
      message: string;
    };

/** Valid status transitions for inquiry lifecycle */
const STATUS_TRANSITIONS: Record<InquiryStatus, InquiryStatus[]> = {
  new: ["in_progress", "cancelled"],
  in_progress: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

export function isValidStatusTransition(
  from: InquiryStatus,
  to: InquiryStatus
): boolean {
  return STATUS_TRANSITIONS[from]?.includes(to) ?? false;
}

export function getNextStatuses(current: InquiryStatus): InquiryStatus[] {
  return STATUS_TRANSITIONS[current] ?? [];
}

function normalizePhone(raw: string): string {
  return raw.replace(/[^0-9]/g, "");
}

async function notifyAdminInquiry(input: CreateInquiryInput): Promise<void> {
  if (typeof fetch !== "function") return;

  const response = await fetch("/api/inquiry-email", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: input.name.trim(),
      phone: input.phone.trim(),
      programTitle: input.programTitle?.trim() || "General Inquiry",
      message: input.message.trim(),
      privacyAgreed: input.privacyAgreed,
    }),
  });

  if (!response.ok) {
    throw new Error("Inquiry notification email failed");
  }
}

export function validateInquiryInput(input: CreateInquiryInput): string | null {
  if (!input.name || !input.name.trim()) {
    return "이름을 입력해 주세요.";
  }

  if (!input.phone || normalizePhone(input.phone).length < 9) {
    return "연락처를 정확히 입력해 주세요.";
  }

  if (!input.privacyAgreed) {
    return "개인정보 수집 동의가 필요합니다.";
  }

  if (!input.message || !input.message.trim()) {
    return "문의 내용을 입력해 주세요.";
  }

  return null;
}

export async function createInquiry(input: CreateInquiryInput): Promise<CreateInquiryResult> {
  const validationMessage = validateInquiryInput(input);
  if (validationMessage) {
    return withDelay({
      ok: false,
      message: validationMessage,
    });
  }

  if (!hasSupabaseClientEnv || !supabaseClient) {
    return withDelay({
      ok: false,
      message: "백엔드 연결 정보가 없어 문의를 저장할 수 없습니다.",
    });
  }

  const payload: InquiryInsert = {
    name: input.name.trim(),
    phone: input.phone.trim(),
    program_id: input.programId ?? null,
    message: input.message.trim(),
    privacy_agreed: input.privacyAgreed,
  };

  // Note: `.select()` after insert is intentionally omitted so that
  // anonymous users don't need SELECT RLS privilege on `inquiries`.
  const result = await (supabaseClient
    .from("inquiries") as unknown as {
      insert: (values: InquiryInsert) => Promise<{ error: unknown | null }>;
    })
    .insert(payload);

  if (result.error) {
    return withDelay({
      ok: false,
      message: "문의 저장에 실패했습니다. 잠시 후 다시 시도해 주세요.",
    });
  }

  try {
    await notifyAdminInquiry(input);
  } catch (error) {
    console.warn("Inquiry was saved, but email notification failed.", error);
  }

  return withDelay({ ok: true });
}
