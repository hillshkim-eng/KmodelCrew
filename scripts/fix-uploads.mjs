#!/usr/bin/env node
/**
 * 한글 파일명으로 업로드 실패한 파일들을 재업로드하는 보수 스크립트
 * - 교수진및 강사진 (10명 전원 실패)
 * - 수상 (13개 실패)
 * - 오시는길.png → directions_map으로 재매칭
 */

import { createClient } from "@supabase/supabase-js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const PICTURE_DIR = path.resolve(ROOT, "picture");

// ── .env.local 파싱 ──
function loadEnv() {
  const envPath = path.resolve(ROOT, ".env.local");
  const env = {};
  fs.readFileSync(envPath, "utf8").split("\n").forEach((line) => {
    const match = line.match(/^([^#=]+)=(.*)$/);
    if (match) env[match[1].trim()] = match[2].trim();
  });
  return env;
}

const env = loadEnv();
const SUPABASE_URL = env.VITE_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

function getFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort();
}

async function uploadFile(bucket, storagePath, filePath) {
  const fileBuffer = fs.readFileSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const contentType =
    ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";

  const { error } = await supabase.storage
    .from(bucket)
    .upload(storagePath, fileBuffer, { contentType, upsert: true });

  if (error) {
    console.warn(`  ⚠️  업로드 실패: ${storagePath} - ${error.message}`);
    return null;
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(storagePath);
  return data.publicUrl;
}

// ── 1. 교수진및 강사진 재업로드 ──
async function fixInstructors() {
  console.log("\n📌 [1/3] 교수진 재업로드 (ASCII 파일명)...");
  const dir = path.join(PICTURE_DIR, "교수진및 강사진");
  const files = getFiles(dir);

  const KNOWN_ROLES = ["교수", "팀장", "쇼호스트", "작가", "강사", "원장"];

  // Name to romanized mapping
  const nameMap = {
    "김봉희": "kim_bonghee",
    "박연주": "park_yeonju",
    "백승현": "baek_seunghyun",
    "송진영": "song_jinyoung",
    "윤익": "yoon_ik",
    "장세민": "jang_semin",
    "전동주": "jeon_dongju",
    "정여아": "jung_yeoa",
    "진장품": "jin_jangpum",
    "최정은": "choi_jungeun",
  };

  function parseFilename(filename) {
    const base = path.basename(filename, path.extname(filename));
    const clean = base.replace(/\s*\(\d+\)\s*/g, "").trim();

    for (const role of KNOWN_ROLES) {
      if (clean.endsWith(role) && clean.length > role.length) {
        const name = clean.slice(0, -role.length).trim();
        if (name.length >= 2) return { name, role };
      }
    }

    const parts = clean.split(/\s+/);
    if (parts.length >= 2) {
      const lastPart = parts[parts.length - 1];
      if (KNOWN_ROLES.includes(lastPart)) {
        return { name: parts.slice(0, -1).join(" "), role: lastPart };
      }
      return { name: parts[0], role: parts.slice(1).join(" ") };
    }
    return { name: clean, role: "" };
  }

  // Group by name
  const byName = {};
  for (const f of files) {
    const p = parseFilename(f);
    if (!byName[p.name]) byName[p.name] = { role: p.role, files: [] };
    if (p.role && !byName[p.name].role) byName[p.name].role = p.role;
    byName[p.name].files.push(f);
  }

  let order = 1;
  for (const [name, info] of Object.entries(byName)) {
    const primaryFile = info.files[0];
    const filePath = path.join(dir, primaryFile);
    const romanized = nameMap[name] || `instructor_${order}`;
    const storageName = `profiles/${romanized}${path.extname(primaryFile)}`;
    const storageUrl = await uploadFile("instructors", storageName, filePath);

    if (!storageUrl) continue;

    // Check if instructor exists
    const { data: existing } = await supabase
      .from("instructors")
      .select("id")
      .eq("name", name)
      .maybeSingle();

    if (existing) {
      const { error } = await supabase
        .from("instructors")
        .update({ photo_url: storageUrl, role: info.role || undefined })
        .eq("id", existing.id);
      if (error) console.warn(`  ⚠️  ${name} 업데이트 실패: ${error.message}`);
      else console.log(`  ✅ ${name} 업데이트 완료`);
    } else {
      // Handle special case: "윤익쇼호스트" was parsed as one name
      const actualName = name === "윤익쇼호스트" ? "윤익" : name;
      const actualRole = name === "윤익쇼호스트" ? "쇼호스트" : (info.role || "강사");

      const { error } = await supabase.from("instructors").insert({
        name: actualName,
        role: actualRole,
        photo_url: storageUrl,
        is_active: true,
        display_order: order,
      });
      if (error) console.warn(`  ⚠️  ${actualName} 삽입 실패: ${error.message}`);
      else console.log(`  ✅ ${actualName} (${actualRole}) 삽입 완료`);
    }
    order++;
  }
}

// ── 2. 수상 실패분 재업로드 ──
async function fixAwards() {
  console.log("\n📌 [2/3] 수상 실패분 재업로드...");
  const dir = path.join(PICTURE_DIR, "수상");

  const { data: sc } = await supabase
    .from("site_content")
    .select("id")
    .eq("key", "awards")
    .maybeSingle();

  if (!sc) {
    console.error("  ❌ awards 키 없음");
    return;
  }

  // These are the files that failed (had Korean in storage path)
  const failedFiles = [
    "2025 댕댕런웨이 장영희.jpg",
    "2025 슈퍼퀸 광고모델 2nd 최정현.jpg",
    "2025 아시아모델페스티발 2관왕 김지은.jpg",
    "2025 아시아모델페스티발 3관왕 구현성.jpg",
    "2025 아시아모델페스티발 구현성.jpg",
    "2025 아시아모델페스티발 김지은.jpg",
    "2025 탑모델오브더월드 2nd 최정현.jpg",
    "2025 탑모델오브더월드 2관왕 최정현.jpg",
    "2025 탑모델오브더월드 김지은.jpg",
    "2025 탑모델오브더월드 우수상 최정현.jpg",
    "2025K서울모델세계대회 최정현.jpg",
    "2025더룩오브더이어 심성희.jpg",
    "2025아시아모델페스티발 2nd 구현성.jpg",
  ];

  // Get current max display_order in content_images for awards
  const { data: existingImages } = await supabase
    .from("content_images")
    .select("display_order")
    .eq("content_id", sc.id)
    .order("display_order", { ascending: false })
    .limit(1);

  let nextOrder = (existingImages?.[0]?.display_order || 12) + 1;

  for (const filename of failedFiles) {
    const filePath = path.join(dir, filename);
    if (!fs.existsSync(filePath)) {
      console.log(`  ⏭️  파일 없음: ${filename}`);
      continue;
    }

    // Use pure ASCII storage name
    const storageName = `awards/award_${String(nextOrder).padStart(3, "0")}.jpg`;
    const storageUrl = await uploadFile("site", storageName, filePath);
    if (!storageUrl) continue;

    const base = path.basename(filename, ".jpg");
    const { error } = await supabase.from("content_images").insert({
      content_id: sc.id,
      image_url: storageUrl,
      alt_text: base.slice(0, 200),
      display_order: nextOrder,
    });

    if (error) console.warn(`  ⚠️  ${filename} 삽입 실패: ${error.message}`);
    else console.log(`  ✅ ${filename} → awards (order: ${nextOrder})`);
    nextOrder++;
  }
}

// ── 3. 오시는길 → directions_map 재매칭 ──
async function fixDirections() {
  console.log("\n📌 [3/3] 오시는길 → directions_map 재매칭...");
  const filePath = path.join(PICTURE_DIR, "학원사진", "오시는길.png");
  if (!fs.existsSync(filePath)) {
    console.log("  ⏭️  오시는길.png 파일 없음");
    return;
  }

  // Upload with ASCII name
  const storageUrl = await uploadFile("site", "directions/map.png", filePath);
  if (!storageUrl) return;

  // Get directions_map content id
  const { data: dirSc } = await supabase
    .from("site_content")
    .select("id")
    .eq("key", "directions_map")
    .maybeSingle();

  if (!dirSc) {
    console.error("  ❌ directions_map 키 없음");
    return;
  }

  // Check if already exists
  const { data: existing } = await supabase
    .from("content_images")
    .select("id")
    .eq("content_id", dirSc.id)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase
      .from("content_images")
      .update({ image_url: storageUrl })
      .eq("id", existing.id);
    if (error) console.warn(`  ⚠️  업데이트 실패: ${error.message}`);
    else console.log(`  ✅ directions_map 업데이트 완료`);
  } else {
    const { error } = await supabase.from("content_images").insert({
      content_id: dirSc.id,
      image_url: storageUrl,
      alt_text: "오시는 길 안내 지도",
      display_order: 1,
    });
    if (error) console.warn(`  ⚠️  삽입 실패: ${error.message}`);
    else console.log(`  ✅ directions_map 삽입 완료`);
  }

  // Remove the duplicate from academy_gallery
  const { data: acSc } = await supabase
    .from("site_content")
    .select("id")
    .eq("key", "academy_gallery")
    .maybeSingle();

  if (acSc) {
    // Find and remove 오시는길 from academy_gallery
    const { data: acImages } = await supabase
      .from("content_images")
      .select("id, image_url, alt_text")
      .eq("content_id", acSc.id);

    const directionImage = (acImages || []).find(
      (img) => img.alt_text === "학원 사진 8" || img.image_url.includes("academy_8")
    );
    if (directionImage) {
      await supabase.from("content_images").delete().eq("id", directionImage.id);
      console.log(`  ✅ academy_gallery에서 오시는길 이미지 제거 완료`);
    }
  }
}

// ── 실행 ──
async function main() {
  console.log("╔══════════════════════════════════════╗");
  console.log("║  업로드 실패 보수 스크립트            ║");
  console.log("╚══════════════════════════════════════╝");

  await fixInstructors();
  await fixAwards();
  await fixDirections();

  console.log("\n✨ 보수 완료!");
}

main().catch((err) => {
  console.error("\n❌ 오류:", err.message);
  process.exit(1);
});
