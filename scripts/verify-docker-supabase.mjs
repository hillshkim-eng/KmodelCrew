#!/usr/bin/env node
/**
 * Verifies that this project is targeting the Hostinger Docker Supabase stack.
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const REQUIRED_SUPABASE_URL = "http://72.61.116.250:8000";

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

function normalizeUrl(value) {
  return value?.trim().replace(/\/+$/, "") ?? "";
}

const env = {
  ...parseEnvFile(path.resolve(ROOT, ".env")),
  ...parseEnvFile(path.resolve(ROOT, ".env.local")),
  ...process.env,
};

const publicUrl = normalizeUrl(env.VITE_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL);
const requiredUrl = normalizeUrl(REQUIRED_SUPABASE_URL);
const hasPublicKey = Boolean(
  env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  env.VITE_SUPABASE_ANON_KEY ||
  env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);
const hasServiceRole = Boolean(env.SUPABASE_SERVICE_ROLE_KEY);

const errors = [];

if (publicUrl !== requiredUrl) {
  errors.push(`Supabase URL must be ${requiredUrl}, received ${publicUrl || "(empty)"}`);
}

if (!hasPublicKey) {
  errors.push("Missing Supabase publishable/anon key for browser and admin UI access.");
}

if (!hasServiceRole) {
  errors.push("Missing SUPABASE_SERVICE_ROLE_KEY for server-side scripts.");
}

if (errors.length > 0) {
  console.error("Hostinger Docker Supabase target check failed:");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`Hostinger Docker Supabase target OK: ${requiredUrl}`);
