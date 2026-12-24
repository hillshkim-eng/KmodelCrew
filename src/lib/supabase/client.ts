import { createClient } from "@supabase/supabase-js";

import type { Database } from "../../types/database";

export interface EnvValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateSupabaseEnv(url: string, publicKey: string): EnvValidationResult {
  const errors: string[] = [];

  if (!url) {
    errors.push("VITE_SUPABASE_URL is not set");
  } else {
    try {
      new URL(url);
    } catch {
      errors.push("VITE_SUPABASE_URL is not a valid URL");
    }
  }

  if (!publicKey) {
    errors.push("VITE_SUPABASE_PUBLISHABLE_KEY or VITE_SUPABASE_ANON_KEY is not set");
  }

  return { valid: errors.length === 0, errors };
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL ?? import.meta.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabasePublicKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ??
  import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  import.meta.env.VITE_SUPABASE_ANON_KEY ??
  import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  "";

const envCheck = validateSupabaseEnv(supabaseUrl, supabasePublicKey);
if (!envCheck.valid && import.meta.env.DEV) {
  console.warn("[Supabase] Environment validation failed:", envCheck.errors.join(", "));
}

export const hasSupabaseClientEnv = envCheck.valid;

export const supabaseClient = hasSupabaseClientEnv
  ? createClient<Database>(supabaseUrl, supabasePublicKey, {
      auth: {
        persistSession: false,
      },
    })
  : null;
