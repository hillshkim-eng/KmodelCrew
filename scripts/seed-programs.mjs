#!/usr/bin/env node
/**
 * KModel Agency - 프로그램 데이터 → Supabase DB + Storage 시드 스크립트
 *
 * 사용법: node scripts/seed-programs.mjs
 *
 * 기능:
 *   - picture/프로그램/ 이미지 → Supabase Storage (site 버킷)
 *   - programs 테이블에 4개 프로그램 INSERT (upsert)
 */

import { createClient } from "@supabase/supabase-js";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const PICTURE_DIR = path.resolve(ROOT, "picture", "프로그램");

// ── .env.local 파싱 ──────────────────────────────────────────
function loadEnv() {
  const envPath = path.resolve(ROOT, ".env.local");
  if (!fs.existsSync(envPath)) {
    console.error("❌ .env.local 파일이 없습니다.");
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

const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

// ── 프로그램 정의 ─────────────────────────────────────────────
const PROGRAMS = [
  {
    title: "입문반",
    subtitle: "시니어 입문반 모집",
    target_audience: "시니어 입문자",
    duration_weeks: 16,
    capacity: 20,
    price_krw: null,
    tuition_label: "상담 후 안내",
    description: "매주 1회 · 3시간 수업 · 워킹 수업 · 16주 과정 · 스튜디오 프로필 촬영",
    display_order: 1,
    localFile: "입문반.png",
    storageKey: "programs/beginner.png",
  },
  {
    title: "워킹반 (크루반)",
    subtitle: "CREW WALKING 5기",
    target_audience: "기초 이수자",
    duration_weeks: 12,
    capacity: 15,
    price_krw: null,
    tuition_label: "상담 후 안내",
    description: "매주 목요일 오전 · 케이모델크루 출신 강사님들과 전문가들이 함께하는 최정예팀",
    display_order: 2,
    localFile: "워킹반.png",
    storageKey: "programs/walking.png",
  },
  {
    title: "저녁 워킹반",
    subtitle: "Night Class 수강생 모집",
    target_audience: "직장인, 저녁 시간대 수강 희망자",
    duration_weeks: 12,
    capacity: 15,
    price_krw: null,
    tuition_label: "상담 후 안내",
    description: "매주 목요일 7시 · 3개월 60시간 · 워킹 수업 · 체형 교정 · 걸음걸이 교정",
    display_order: 3,
    localFile: "저녁반.png",
    storageKey: "programs/evening.png",
  },
  {
    title: "지도자 자격증반",
    subtitle: "지도자 자격증반 수강생 모집",
    target_audience: "지도자 자격증 취득 희망자",
    duration_weeks: 24,
    capacity: 10,
    price_krw: null,
    tuition_label: "상담 후 안내",
    description: "주 1회 3시간 수업 · 티칭과정 보조강사(4개월) · 수료 이후 자격증 2개 부여",
    display_order: 4,
    localFile: "지도자자격증반.png",
    storageKey: "programs/certification.png",
  },
];

// ── 이미지 업로드 ─────────────────────────────────────────────
async function uploadImage(localFile, storageKey) {
  const filePath = path.join(PICTURE_DIR, localFile);
  if (!fs.existsSync(filePath)) {
    console.warn(`⚠️  파일 없음: ${localFile}`);
    return null;
  }

  const buffer = fs.readFileSync(filePath);
  const ext = path.extname(localFile).toLowerCase();
  const contentType = ext === ".png" ? "image/png" : ext === ".jpg" || ext === ".jpeg" ? "image/jpeg" : "image/png";

  const { error } = await supabase.storage
    .from("site")
    .upload(storageKey, buffer, {
      contentType,
      upsert: true,
    });

  if (error) {
    console.error(`❌ 업로드 실패 (${storageKey}):`, error.message);
    return null;
  }

  const { data: urlData } = supabase.storage.from("site").getPublicUrl(storageKey);
  console.log(`✅ 업로드 완료: ${localFile} → ${storageKey}`);
  return urlData.publicUrl;
}

// ── 메인 실행 ─────────────────────────────────────────────────
async function main() {
  console.log("🚀 프로그램 시드 시작...\n");

  // 1. 기존 프로그램 데이터 전부 삭제 (새로 시드)
  const { error: deleteError } = await supabase
    .from("programs")
    .delete()
    .neq("id", "00000000-0000-0000-0000-000000000000"); // 전체 삭제

  if (deleteError) {
    console.warn("⚠️  기존 프로그램 삭제 실패 (무시):", deleteError.message);
  } else {
    console.log("🗑️  기존 프로그램 데이터 삭제 완료");
  }

  // 2. 이미지 업로드 & 프로그램 insert
  let successCount = 0;

  for (const prog of PROGRAMS) {
    // 이미지 업로드
    const imageUrl = await uploadImage(prog.localFile, prog.storageKey);

    // 프로그램 데이터 준비 (UUID 자동 생성)
    const row = {
      id: crypto.randomUUID(),
      title: prog.title,
      subtitle: prog.subtitle,
      target_audience: prog.target_audience,
      duration_weeks: prog.duration_weeks,
      capacity: prog.capacity,
      price_krw: prog.price_krw,
      tuition_label: prog.tuition_label,
      thumbnail_url: imageUrl,
      description: prog.description,
      instructor_id: null,
      is_active: true,
      display_order: prog.display_order,
      starts_at: null,
    };

    const { error: insertError } = await supabase
      .from("programs")
      .insert(row);

    if (insertError) {
      console.error(`❌ DB 삽입 실패 (${prog.title}):`, insertError.message);
    } else {
      console.log(`✅ DB 삽입 완료: ${prog.title}`);
      successCount++;
    }
  }

  console.log(`\n🎉 프로그램 시드 완료: ${successCount}/${PROGRAMS.length} 성공`);

  // 3. 확인 쿼리
  const { data: verifyData, error: verifyError } = await supabase
    .from("programs")
    .select("id, title, subtitle, thumbnail_url, display_order")
    .eq("is_active", true)
    .order("display_order", { ascending: true });

  if (verifyError) {
    console.error("❌ 확인 실패:", verifyError.message);
  } else {
    console.log("\n📋 현재 DB 프로그램 목록:");
    verifyData.forEach((p, i) => {
      console.log(`  ${i + 1}. ${p.title} (${p.subtitle}) - ${p.thumbnail_url ? "✅ 이미지" : "❌ 이미지 없음"}`);
    });
  }
}

main().catch(console.error);
