import { createClient } from "@supabase/supabase-js";

import type { Database } from "../../types/database";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL ?? import.meta.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const serviceRoleKey = import.meta.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

export function createServerSupabaseClient() {
  if (!supabaseUrl || !serviceRoleKey) {
    return null;
  }

  return createClient<Database>(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
