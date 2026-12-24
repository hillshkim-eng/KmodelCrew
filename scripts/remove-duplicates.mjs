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

async function removeDuplicates() {
  const sections = ["awards", "academy_gallery", "activities_gallery"];
  let totalRemoved = 0;

  for (const key of sections) {
    const { data: content } = await sb.from("site_content").select("id").eq("key", key).maybeSingle();
    if (!content) continue;

    const { data: images } = await sb
      .from("content_images")
      .select("id, image_url, created_at")
      .eq("content_id", content.id)
      .order("created_at", { ascending: true });

    // Group by image_url, keep the first (oldest), delete the rest
    const seen = new Set();
    const toDelete = [];

    for (const img of images) {
      if (seen.has(img.image_url)) {
        toDelete.push(img.id);
      } else {
        seen.add(img.image_url);
      }
    }

    if (toDelete.length > 0) {
      const { error } = await sb.from("content_images").delete().in("id", toDelete);
      if (error) {
        console.error(`❌ ${key}: 삭제 실패 -`, error.message);
      } else {
        console.log(`✅ ${key}: ${toDelete.length}개 중복 삭제 (${images.length - toDelete.length}개 유지)`);
        totalRemoved += toDelete.length;
      }
    } else {
      console.log(`✅ ${key}: 중복 없음 (${images.length}개)`);
    }
  }

  console.log(`\n🎉 총 ${totalRemoved}개 중복 레코드 삭제 완료`);
}

removeDuplicates().catch(console.error);
