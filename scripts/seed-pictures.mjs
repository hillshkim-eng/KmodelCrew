#!/usr/bin/env node
/**
 * KModel Agency - Picture → Supabase 업로드 & DB 매칭 스크립트
 *
 * 사용법:
 *   1. .env.local 파일에 Supabase 자격 증명 설정
 *   2. Supabase SQL Editor에서 migration.sql 실행
 *   3. node scripts/seed-pictures.mjs
 *
 * 기능:
 *   - picture/교수진및 강사진/ → instructors 테이블 + Storage
 *   - picture/수상/            → site_content(awards) + content_images + Storage
 *   - picture/학원사진/         → site_content(academy_gallery) + content_images + Storage
 *   - picture/활동현황/         → site_content(activities_gallery) + content_images + Storage
 */

import { createClient } from "@supabase/supabase-js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const PICTURE_DIR = path.resolve(ROOT, "picture");

// ── .env.local 파싱 ──────────────────────────────────────────
function loadEnv() {
  const envPath = path.resolve(ROOT, ".env.local");
  if (!fs.existsSync(envPath)) {
    console.error("❌ .env.local 파일이 없습니다.");
    console.error("   .env.local.example을 복사하여 실제 값을 입력하세요:");
    console.error("   cp .env.local.example .env.local");
    process.exit(1);
  }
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

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error("❌ SUPABASE_URL 또는 SERVICE_ROLE_KEY가 .env.local에 없습니다.");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

// ── 유틸리티 ──────────────────────────────────────────────────
function getFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
    .sort();
}

async function uploadFile(bucket, storagePath, filePath) {
  const fileBuffer = fs.readFileSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const contentType =
    ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";

  const { error } = await supabase.storage
    .from(bucket)
    .upload(storagePath, fileBuffer, {
      contentType,
      upsert: true,
    });

  if (error) {
    console.warn(`  ⚠️  업로드 실패: ${storagePath} - ${error.message}`);
    return null;
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(storagePath);
  return data.publicUrl;
}

function sanitizeStoragePath(name) {
  // Korean → romanized mapping for common characters
  const romanize = {
    김: "kim", 이: "lee", 박: "park", 최: "choi", 정: "jung", 장: "jang",
    송: "song", 윤: "yoon", 백: "baek", 전: "jeon", 진: "jin",
    봉희: "bonghee", 연주: "yeonju", 승현: "seunghyun", 진영: "jinyoung",
    세민: "semin", 동주: "dongju", 여아: "yeoa", 장품: "jangpum", 정은: "jungeun",
    쇼호스트: "showhost", 교수: "professor", 팀장: "teamlead", 작가: "writer", 강사: "instructor",
    수상: "awards", 슈퍼퀸: "superqueen", 아시아모델페스티발: "amf",
    탑모델오브더월드: "tmow", 댕댕런웨이: "dogrunway",
    서울모델세계대회: "smwc", 더룩오브더이어: "lookofyear",
    협찬사상: "sponsor", 대상: "grand", 베스트스타일: "beststyle",
    포토제닉: "photogenic", 특별상: "special", 홍보모델: "prmodel",
    광고모델: "admodel", 우수상: "excellence", 관왕: "crown",
    심성희: "simsh", 오남정: "ohnj", 안진경: "anjk", 구현성: "guhs",
    김지은: "kimje", 장영희: "jangyh", 최정현: "choijh",
    학원: "academy", 활동: "activity", 오시는길: "directions",
  };

  let result = name;
  // Replace known Korean tokens with romanized versions
  for (const [kr, en] of Object.entries(romanize)) {
    result = result.replaceAll(kr, en);
  }
  // Remove any remaining Korean characters
  result = result.replace(/[가-힣ㄱ-ㅎㅏ-ㅣ]/g, "");

  return result
    .replace(/[()]/g, "")
    .replace(/\s+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "")
    .toLowerCase();
}

// ── 1. 교수진및 강사진 → instructors ──────────────────────────
const KNOWN_ROLES = ["교수", "팀장", "쇼호스트", "작가", "강사", "원장"];

function parseInstructorFilename(filename) {
  const base = path.basename(filename, path.extname(filename));
  // "(숫자)" 제거
  const clean = base.replace(/\s*\(\d+\)\s*/g, "").trim();

  // "윤익쇼호스트" 같이 붙어 있는 경우 처리
  for (const role of KNOWN_ROLES) {
    if (clean.endsWith(role) && clean.length > role.length) {
      const name = clean.slice(0, -role.length).trim();
      if (name.length >= 2) return { name, role };
    }
  }

  // 일반적으로 "이름 직함" 패턴
  const parts = clean.split(/\s+/);
  if (parts.length >= 2) {
    const lastPart = parts[parts.length - 1];
    if (KNOWN_ROLES.includes(lastPart)) {
      return { name: parts.slice(0, -1).join(" "), role: lastPart };
    }
    // 역할이 알려진 목록에 없으면 마지막 단어를 역할로
    return { name: parts[0], role: parts.slice(1).join(" ") };
  }

  return { name: clean, role: "" };
}

async function seedInstructors() {
  console.log("\n📌 [1/4] 교수진및 강사진 처리...");
  const dir = path.join(PICTURE_DIR, "교수진및 강사진");
  const files = getFiles(dir);
  if (files.length === 0) {
    console.log("  파일 없음, 건너뜁니다.");
    return;
  }

  // 파일명 → 메타데이터 파싱
  const parsed = files.map((f) => ({
    filename: f,
    ...parseInstructorFilename(f),
  }));

  // 이름별 그룹핑 (같은 사람 여러 사진)
  const byName = {};
  for (const p of parsed) {
    if (!byName[p.name]) byName[p.name] = { role: p.role, files: [] };
    if (p.role && !byName[p.name].role) byName[p.name].role = p.role;
    byName[p.name].files.push(p.filename);
  }

  console.log(`  발견: ${Object.keys(byName).length}명의 강사`);
  for (const [name, info] of Object.entries(byName)) {
    console.log(`    - ${name} (${info.role || "역할 미상"}) [${info.files.length}장]`);
  }

  // 기존 강사 확인
  const { data: existing } = await supabase.from("instructors").select("id, name");
  const existingMap = {};
  (existing || []).forEach((r) => (existingMap[r.name] = r.id));

  let order = Object.keys(existingMap).length + 1;

  for (const [name, info] of Object.entries(byName)) {
    const primaryFile = info.files[0];
    const filePath = path.join(dir, primaryFile);
    const storageName = sanitizeStoragePath(name) + path.extname(primaryFile);
    const storageUrl = await uploadFile("instructors", `profiles/${storageName}`, filePath);

    if (!storageUrl) continue;

    if (existingMap[name]) {
      // 기존 강사 업데이트
      const { error } = await supabase
        .from("instructors")
        .update({ photo_url: storageUrl, role: info.role || undefined })
        .eq("id", existingMap[name]);
      if (error) console.warn(`  ⚠️  ${name} 업데이트 실패: ${error.message}`);
      else console.log(`  ✅ ${name} 업데이트 완료`);
    } else {
      // 새 강사 삽입
      const { error } = await supabase.from("instructors").insert({
        name,
        role: info.role || "강사",
        photo_url: storageUrl,
        is_active: true,
        display_order: order++,
      });
      if (error) console.warn(`  ⚠️  ${name} 삽입 실패: ${error.message}`);
      else console.log(`  ✅ ${name} 삽입 완료`);
    }
  }
}

// ── 2. 수상 → site_content(awards) + content_images ──────────
function parseAwardFilename(filename) {
  const base = path.basename(filename, path.extname(filename));

  // 연도 추출 (4~5자리 숫자)
  const yearMatch = base.match(/^(\d{4,5})\s*/);
  let year = "";
  let rest = base;
  if (yearMatch) {
    year = yearMatch[1];
    // "20025" 같은 오타 보정
    if (year.length === 5 && year.startsWith("20")) {
      year = "20" + year.slice(2);
    }
    rest = base.slice(yearMatch[0].length);
  }

  // 연도 바로 뒤에 붙어있는 경우: "2025K서울모델세계대회", "2025더룩오브더이어"
  if (!rest.startsWith(" ") && rest.length > 0) {
    // year가 base에서 공백없이 이어진 경우
    const noSpaceMatch = base.match(/^(\d{4})(\S+)\s+(.+)$/);
    if (noSpaceMatch) {
      year = noSpaceMatch[1];
      rest = noSpaceMatch[2] + " " + noSpaceMatch[3];
    }
  }

  rest = rest.trim();

  // 마지막 한글 이름 추출 (보통 2~3글자 한글 이름)
  const nameMatch = rest.match(/\s+([가-힣]{2,3})$/);
  let person = "";
  let middle = rest;
  if (nameMatch) {
    person = nameMatch[1];
    middle = rest.slice(0, -nameMatch[0].length).trim();
  }

  // middle에서 이벤트와 수상내역 분리
  // 알려진 이벤트 목록
  const EVENTS = [
    "아시아모델페스티발",
    "탑모델오브더월드",
    "슈퍼퀸",
    "GAA",
    "KAMCC",
    "댕댕런웨이",
    "K서울모델세계대회",
    "더룩오브더이어",
  ];

  let event = "";
  let award = "";
  for (const ev of EVENTS) {
    if (middle.startsWith(ev)) {
      event = ev;
      award = middle.slice(ev.length).trim();
      break;
    }
    if (middle.includes(ev)) {
      const idx = middle.indexOf(ev);
      event = ev;
      award = middle.slice(idx + ev.length).trim();
      break;
    }
  }

  if (!event) {
    // 공백으로 분리 시도
    const parts = middle.split(/\s+/);
    event = parts[0] || "";
    award = parts.slice(1).join(" ");
  }

  return { year, event, award, person };
}

async function seedAwards() {
  console.log("\n📌 [2/4] 수상 내역 처리...");
  const dir = path.join(PICTURE_DIR, "수상");
  const files = getFiles(dir);
  if (files.length === 0) {
    console.log("  파일 없음, 건너뜁니다.");
    return;
  }

  // site_content 'awards' ID 가져오기
  const { data: sc } = await supabase
    .from("site_content")
    .select("id")
    .eq("key", "awards")
    .maybeSingle();

  if (!sc) {
    console.error("  ❌ site_content에 'awards' 키가 없습니다. migration.sql을 먼저 실행하세요.");
    return;
  }

  const contentId = sc.id;
  console.log(`  발견: ${files.length}개 수상 사진`);

  // 파싱 결과 출력
  const parsed = files.map((f) => ({ filename: f, ...parseAwardFilename(f) }));
  for (const p of parsed) {
    console.log(
      `    - [${p.year}] ${p.event} ${p.award ? `(${p.award})` : ""} - ${p.person || "?"}: ${p.filename}`
    );
  }

  // 업로드 + DB 삽입
  for (let i = 0; i < parsed.length; i++) {
    const p = parsed[i];
    const filePath = path.join(dir, p.filename);
    const storageName = sanitizeStoragePath(
      `${p.year}_${p.event}_${p.person || "unknown"}_${i}`
    ) + path.extname(p.filename);
    const storageUrl = await uploadFile("site", `awards/${storageName}`, filePath);
    if (!storageUrl) continue;

    const altText = [p.year, p.event, p.award, p.person].filter(Boolean).join(" ");

    const { error } = await supabase.from("content_images").insert({
      content_id: contentId,
      image_url: storageUrl,
      alt_text: altText.slice(0, 200),
      display_order: i + 1,
    });

    if (error) console.warn(`  ⚠️  ${p.filename} 삽입 실패: ${error.message}`);
    else console.log(`  ✅ ${p.filename} → awards`);
  }
}

// ── 3. 학원사진 → site_content(academy_gallery) + content_images ──
async function seedAcademyPhotos() {
  console.log("\n📌 [3/4] 학원 사진 처리...");
  const dir = path.join(PICTURE_DIR, "학원사진");
  const files = getFiles(dir);
  if (files.length === 0) {
    console.log("  파일 없음, 건너뜁니다.");
    return;
  }

  // "오시는길.png"는 directions_map으로 분류
  const directionsFile = files.find((f) => f.includes("오시는길"));
  const galleryFiles = files.filter((f) => !f.includes("오시는길"));

  // academy_gallery 처리
  const { data: sc } = await supabase
    .from("site_content")
    .select("id")
    .eq("key", "academy_gallery")
    .maybeSingle();

  if (!sc) {
    console.error("  ❌ site_content에 'academy_gallery' 키가 없습니다. migration.sql을 먼저 실행하세요.");
    return;
  }

  console.log(`  갤러리 사진: ${galleryFiles.length}장, 오시는길: ${directionsFile ? 1 : 0}장`);

  for (let i = 0; i < galleryFiles.length; i++) {
    const f = galleryFiles[i];
    const filePath = path.join(dir, f);
    const storageName = sanitizeStoragePath(`academy_${i + 1}`) + path.extname(f);
    const storageUrl = await uploadFile("site", `academy/${storageName}`, filePath);
    if (!storageUrl) continue;

    const { error } = await supabase.from("content_images").insert({
      content_id: sc.id,
      image_url: storageUrl,
      alt_text: `학원 사진 ${i + 1}`,
      display_order: i + 1,
    });

    if (error) console.warn(`  ⚠️  ${f} 삽입 실패: ${error.message}`);
    else console.log(`  ✅ ${f} → academy_gallery`);
  }

  // 오시는길 처리
  if (directionsFile) {
    const { data: dirSc } = await supabase
      .from("site_content")
      .select("id")
      .eq("key", "directions_map")
      .maybeSingle();

    if (dirSc) {
      const filePath = path.join(dir, directionsFile);
      const storageUrl = await uploadFile(
        "site",
        "directions/map" + path.extname(directionsFile),
        filePath
      );
      if (storageUrl) {
        await supabase.from("content_images").insert({
          content_id: dirSc.id,
          image_url: storageUrl,
          alt_text: "오시는 길 안내 지도",
          display_order: 1,
        });
        console.log(`  ✅ ${directionsFile} → directions_map`);
      }
    }
  }
}

// ── 4. 활동현황 → site_content(activities_gallery) + content_images ──
async function seedActivities() {
  console.log("\n📌 [4/4] 활동 현황 처리...");
  const dir = path.join(PICTURE_DIR, "활동현황");
  const files = getFiles(dir);
  if (files.length === 0) {
    console.log("  파일 없음, 건너뜁니다.");
    return;
  }

  const { data: sc } = await supabase
    .from("site_content")
    .select("id")
    .eq("key", "activities_gallery")
    .maybeSingle();

  if (!sc) {
    console.error("  ❌ site_content에 'activities_gallery' 키가 없습니다. migration.sql을 먼저 실행하세요.");
    return;
  }

  console.log(`  발견: ${files.length}개 활동 사진`);

  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    const filePath = path.join(dir, f);
    const storageName = sanitizeStoragePath(`activity_${String(i + 1).padStart(3, "0")}`) + path.extname(f);
    const storageUrl = await uploadFile("site", `activities/${storageName}`, filePath);
    if (!storageUrl) continue;

    const base = path.basename(f, path.extname(f));
    const { error } = await supabase.from("content_images").insert({
      content_id: sc.id,
      image_url: storageUrl,
      alt_text: `활동 사진 - ${base}`.slice(0, 200),
      display_order: i + 1,
    });

    if (error) console.warn(`  ⚠️  ${f} 삽입 실패: ${error.message}`);
    else console.log(`  ✅ ${f} → activities_gallery`);
  }
}

// ── 메인 실행 ─────────────────────────────────────────────────
async function main() {
  console.log("╔════════════════════════════════════════════╗");
  console.log("║  KModel Agency - Picture → DB 매칭 스크립트  ║");
  console.log("╚════════════════════════════════════════════╝");
  console.log(`\nSupabase URL: ${SUPABASE_URL}`);
  console.log(`Picture DIR:  ${PICTURE_DIR}`);

  if (!fs.existsSync(PICTURE_DIR)) {
    console.error(`\n❌ picture 폴더가 없습니다: ${PICTURE_DIR}`);
    process.exit(1);
  }

  const startTime = Date.now();

  await seedInstructors();
  await seedAwards();
  await seedAcademyPhotos();
  await seedActivities();

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`\n✨ 완료! (${elapsed}초)`);
  console.log("\n📋 매칭 결과 요약:");
  console.log("  교수진및 강사진 → instructors 테이블 (photo_url)");
  console.log("  수상            → site_content[awards] + content_images");
  console.log("  학원사진         → site_content[academy_gallery] + content_images");
  console.log("  오시는길         → site_content[directions_map] + content_images");
  console.log("  활동현황         → site_content[activities_gallery] + content_images");
}

main().catch((err) => {
  console.error("\n❌ 스크립트 오류:", err.message);
  process.exit(1);
});
