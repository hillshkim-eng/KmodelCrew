#!/usr/bin/env node
/**
 * Sync the Supabase Auth admin account from .env / .env.local.
 *
 * Required:
 *   ADMIN_EMAIL
 *   ADMIN_PASSWORD
 *
 * Optional:
 *   ADMIN_NAME
 *   ADMIN_USER_ID       Existing auth.users id to update
 *   ADMIN_CURRENT_EMAIL Existing email to rename to ADMIN_EMAIL
 */

import { createClient } from "@supabase/supabase-js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

function parseEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};

  const env = {};
  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const separatorIndex = trimmed.indexOf("=");
    if (separatorIndex === -1) continue;

    const key = trimmed.slice(0, separatorIndex).trim();
    let value = trimmed.slice(separatorIndex + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    env[key] = value;
  }

  return env;
}

function loadEnv() {
  return {
    ...parseEnvFile(path.resolve(ROOT, ".env")),
    ...parseEnvFile(path.resolve(ROOT, ".env.local")),
    ...process.env,
  };
}

function requireValue(env, key) {
  const value = env[key]?.trim();
  if (!value) {
    console.error(`Missing required env value: ${key}`);
    process.exit(1);
  }
  return value;
}

function getSupabaseConfig(env) {
  return {
    url:
      env.SUPABASE_URL ||
      env.VITE_SUPABASE_URL ||
      env.NEXT_PUBLIC_SUPABASE_URL,
    serviceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY,
  };
}

async function findUserByEmail(supabase, email) {
  const targetEmail = email.toLowerCase();
  const perPage = 1000;
  let page = 1;

  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({
      page,
      perPage,
    });

    if (error) throw error;

    const user = data.users.find(
      (candidate) => candidate.email?.toLowerCase() === targetEmail,
    );
    if (user) return user;

    if (data.users.length < perPage || (data.lastPage && page >= data.lastPage)) {
      return null;
    }

    page += 1;
  }
}

async function resolveExistingUser(supabase, env, adminEmail) {
  const adminUserId = env.ADMIN_USER_ID?.trim();
  if (adminUserId) {
    const { data, error } = await supabase.auth.admin.getUserById(adminUserId);
    if (error) throw error;
    if (data.user) return data.user;
  }

  const currentEmail = env.ADMIN_CURRENT_EMAIL?.trim();
  if (currentEmail) {
    return findUserByEmail(supabase, currentEmail);
  }

  return findUserByEmail(supabase, adminEmail);
}

async function syncAdminProfile(supabase, user, adminEmail, adminName) {
  if (!user?.id) return;

  const { error } = await supabase
    .from("admins")
    .upsert(
      {
        id: user.id,
        email: adminEmail,
        name: adminName,
        last_login: null,
      },
      { onConflict: "id" },
    );

  if (error) throw error;
}

async function syncAdmin() {
  const env = loadEnv();
  const { url, serviceRoleKey } = getSupabaseConfig(env);
  const adminEmail = requireValue(env, "ADMIN_EMAIL");
  const adminPassword = requireValue(env, "ADMIN_PASSWORD");
  const adminName = env.ADMIN_NAME?.trim() || "관리자";

  if (!url || !serviceRoleKey) {
    console.error(
      "Missing Supabase config. Set SUPABASE_URL or VITE_SUPABASE_URL, and SUPABASE_SERVICE_ROLE_KEY.",
    );
    process.exit(1);
  }

  if (adminPassword.length < 6) {
    console.error("ADMIN_PASSWORD must be at least 6 characters.");
    process.exit(1);
  }

  const supabase = createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  const userAttributes = {
    email: adminEmail,
    password: adminPassword,
    email_confirm: true,
    user_metadata: {
      name: adminName,
      role: "admin",
    },
    app_metadata: {
      role: "admin",
    },
  };

  const existingUser = await resolveExistingUser(supabase, env, adminEmail);

  if (existingUser) {
    const { data, error } = await supabase.auth.admin.updateUserById(
      existingUser.id,
      userAttributes,
    );

    if (error) throw error;

    await syncAdminProfile(supabase, data.user, adminEmail, adminName);

    console.log(`Updated admin user: ${data.user?.email ?? adminEmail}`);
    console.log(`Admin user id: ${data.user?.id ?? existingUser.id}`);
    return;
  }

  const { data, error } = await supabase.auth.admin.createUser(userAttributes);
  if (error) throw error;

  await syncAdminProfile(supabase, data.user, adminEmail, adminName);

  console.log(`Created admin user: ${data.user?.email ?? adminEmail}`);
  console.log(`Admin user id: ${data.user?.id ?? "(unknown)"}`);
}

syncAdmin().catch((error) => {
  console.error(error?.message ?? error);
  process.exit(1);
});
