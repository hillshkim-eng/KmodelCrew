import { createClient } from "@supabase/supabase-js";
import type { Session, User } from "@supabase/supabase-js";
import type { Database } from "../../types/database";

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL ??
  import.meta.env.NEXT_PUBLIC_SUPABASE_URL ??
  "";
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ??
  import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  import.meta.env.VITE_SUPABASE_ANON_KEY ??
  import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  "";

export const supabaseAuth = supabaseUrl && supabaseAnonKey
  ? createClient<Database>(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

export async function signIn(email: string, password: string) {
  if (!supabaseAuth) {
    return { user: null, error: "Supabase가 설정되지 않았습니다." };
  }

  const { data, error } = await supabaseAuth.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { user: null, error: error.message };
  }

  return { user: data.user, error: null };
}

export async function signOut() {
  if (!supabaseAuth) return;
  await supabaseAuth.auth.signOut();
}

export async function getSession(): Promise<Session | null> {
  if (!supabaseAuth) return null;
  const { data } = await supabaseAuth.auth.getSession();
  return data.session;
}

export async function getUser(): Promise<User | null> {
  if (!supabaseAuth) return null;
  const { data } = await supabaseAuth.auth.getUser();
  return data.user;
}

export function onAuthStateChange(
  callback: (session: Session | null) => void,
) {
  if (!supabaseAuth) return { unsubscribe: () => {} };

  const { data } = supabaseAuth.auth.onAuthStateChange((_event, session) => {
    callback(session);
  });

  return { unsubscribe: () => data.subscription.unsubscribe() };
}
