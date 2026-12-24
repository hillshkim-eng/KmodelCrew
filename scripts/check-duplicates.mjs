import { createClient } from "@supabase/supabase-js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

function loadEnv() {
  const env = {};
  fs.readFileSync(path.resolve(ROOT, ".env.local"), "utf8").split("\n").forEach((line) => {
    const match = line.match(/^([^#=]+)=(.*)$/);
    if (match) env[match[1].trim()] = match[2].trim();
  });
  return env;
}

const env = loadEnv();
const sb = createClient(
  env.VITE_SUPABASE_URL,
  env.SUPABASE_SERVICE_ROLE_KEY
);

async function check() {
  const sections = ["awards", "academy_gallery"];

  for (const key of sections) {
    const { data: content } = await sb.from("site_content").select("id").eq("key", key).maybeSingle();
    if (!content) {
      console.log(key + ": no content found");
      continue;
    }

    const { data: images } = await sb
      .from("content_images")
      .select("id, image_url, alt_text, display_order")
      .eq("content_id", content.id)
      .order("display_order");

    console.log(`\n=== ${key} (${images.length} images) ===`);

    // Duplicates by URL
    const urlMap = {};
    images.forEach((img) => {
      const url = img.image_url;
      if (!urlMap[url]) urlMap[url] = [];
      urlMap[url].push(img);
    });

    const dupes = Object.entries(urlMap).filter(([, v]) => v.length > 1);
    if (dupes.length > 0) {
      console.log("DUPLICATES by URL:");
      dupes.forEach(([url, items]) => {
        console.log(`  ${url.split("/").pop()} x${items.length} ids: ${items.map((i) => i.id).join(", ")}`);
      });
    }

    // Duplicates by alt_text
    const altMap = {};
    images.forEach((img) => {
      const alt = img.alt_text || "(none)";
      if (!altMap[alt]) altMap[alt] = [];
      altMap[alt].push(img);
    });

    const altDupes = Object.entries(altMap).filter(([, v]) => v.length > 1);
    if (altDupes.length > 0) {
      console.log("DUPLICATES by alt_text:");
      altDupes.forEach(([alt, items]) => {
        console.log(`  "${alt}" x${items.length} ids: ${items.map((i) => i.id).join(", ")}`);
      });
    }

    if (dupes.length === 0 && altDupes.length === 0) {
      console.log("No duplicates found");
    }
  }
}

check().catch(console.error);
