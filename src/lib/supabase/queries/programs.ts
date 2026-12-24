import type {
  Instructor,
  Program,
  LegacyProgramCurriculumRow as ProgramCurriculumRow,
  ProgramCurriculumWeek,
  ProgramQueryParams,
  LegacyProgramRow as ProgramRow,
} from "../../../types/database";
import { normalizeSupabaseAssetUrl } from "../assets";
import { hasSupabaseClientEnv, supabaseClient } from "../client";
import { cloneData, withDelay } from "./utils";

const now = new Date().toISOString();

const instructors: Instructor[] = [
  {
    id: "inst-1",
    name: "KANG MINA",
    role: "Runway Coach",
    bio: "20년 경력 런웨이 스타일리스트. 모델 퍼포먼스와 포즈 설계를 함께 지도합니다.",
    photo_url: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=900&q=80",
    is_active: true,
    display_order: 1,
    created_at: now,
    updated_at: now,
  },
  {
    id: "inst-2",
    name: "LEE SOHYE",
    role: "Studio & Camera Director",
    bio: "광고 스튜디오 실무 경력 12년. 촬영 동선, 표현력, 촬영 감각을 강화합니다.",
    photo_url: "https://images.unsplash.com/photo-1480455454781-81f3fbb6f6f0?auto=format&fit=crop&w=900&q=80",
    is_active: true,
    display_order: 2,
    created_at: now,
    updated_at: now,
  },
];

const programRows: ProgramRow[] = [
  {
    id: "prog-beginner",
    title: "입문반",
    subtitle: "시니어 입문반 모집",
    target_audience: "시니어 입문자",
    duration_weeks: 16,
    capacity: 20,
    price_krw: null,
    tuition_label: "상담 후 안내",
    thumbnail_url: "/program-beginner.png",
    description: "매주 1회 · 3시간 수업 · 워킹 수업 · 16주 과정 · 스튜디오 프로필 촬영",
    instructor_id: null,
    is_active: true,
    display_order: 1,
    starts_at: null,
    created_at: now,
    updated_at: now,
  },
  {
    id: "prog-walking",
    title: "워킹반 (크루반)",
    subtitle: "CREW WALKING 5기",
    target_audience: "기초 이수자",
    duration_weeks: 12,
    capacity: 15,
    price_krw: null,
    tuition_label: "상담 후 안내",
    thumbnail_url: "/program-walking.png",
    description: "매주 목요일 오전 · 케이모델크루 출신 강사님들과 전문가들이 함께하는 최정예팀",
    instructor_id: null,
    is_active: true,
    display_order: 2,
    starts_at: null,
    created_at: now,
    updated_at: now,
  },
  {
    id: "prog-evening",
    title: "저녁 워킹반",
    subtitle: "Night Class 수강생 모집",
    target_audience: "직장인, 저녁 시간대 수강 희망자",
    duration_weeks: 12,
    capacity: 15,
    price_krw: null,
    tuition_label: "상담 후 안내",
    thumbnail_url: "/program-evening.png",
    description: "매주 목요일 7시 · 3개월 60시간 · 워킹 수업 · 체형 교정 · 걸음걸이 교정",
    instructor_id: null,
    is_active: true,
    display_order: 3,
    starts_at: null,
    created_at: now,
    updated_at: now,
  },
  {
    id: "prog-certification",
    title: "지도자 자격증반",
    subtitle: "지도자 자격증반 수강생 모집",
    target_audience: "지도자 자격증 취득 희망자",
    duration_weeks: 24,
    capacity: 10,
    price_krw: null,
    tuition_label: "상담 후 안내",
    thumbnail_url: "/program-certification.png",
    description: "주 1회 3시간 수업 · 티칭과정 보조강사(4개월) · 수료 이후 자격증 2개 부여",
    instructor_id: null,
    is_active: true,
    display_order: 4,
    starts_at: null,
    created_at: now,
    updated_at: now,
  },
];

const curriculumRows: ProgramCurriculumRow[] = [];

function toCurriculumMap(rows: ProgramCurriculumRow[]): Record<string, ProgramCurriculumWeek[]> {
  return rows.reduce<Record<string, ProgramCurriculumWeek[]>>((acc, row) => {
    if (!acc[row.program_id]) {
      acc[row.program_id] = [];
    }

    acc[row.program_id].push({
      id: row.id,
      week: row.week,
      title: row.title,
      summary: row.summary,
    });

    acc[row.program_id].sort((a, b) => a.week - b.week);
    return acc;
  }, {});
}

function hydratePrograms(baseRows: ProgramRow[], weeks: ProgramCurriculumRow[]): Program[] {
  const curriculumMap = toCurriculumMap(weeks);
  return baseRows.map((row) => ({
    ...row,
    thumbnail_url: row.thumbnail_url ? normalizeSupabaseAssetUrl(row.thumbnail_url) : row.thumbnail_url,
    curriculum: curriculumMap[row.id] ?? [],
  }));
}

function normalizeInstructor(row: Instructor): Instructor {
  return {
    ...row,
    photo_url: row.photo_url ? normalizeSupabaseAssetUrl(row.photo_url) : row.photo_url,
  };
}

async function getFallbackPrograms(params: ProgramQueryParams = {}): Promise<Program[]> {
  const includeInactive = params.includeInactive ?? false;
  const rows = programRows
    .filter((program) => includeInactive || program.is_active)
    .sort((a, b) => a.display_order - b.display_order);

  const limited = typeof params.limit === "number" ? rows.slice(0, params.limit) : rows;
  const hydrated = hydratePrograms(limited, curriculumRows);
  return withDelay(cloneData(hydrated));
}

async function loadProgramsFromSupabase(params: ProgramQueryParams = {}): Promise<Program[] | null> {
  if (!hasSupabaseClientEnv || !supabaseClient) {
    return null;
  }

  const includeInactive = params.includeInactive ?? false;

  let query = supabaseClient
    .from("programs")
    .select("*")
    .order("display_order", { ascending: true });

  if (!includeInactive) {
    query = query.eq("is_active", true);
  }

  if (typeof params.limit === "number") {
    query = query.limit(params.limit);
  }

  const programResult = await query;

  if (programResult.error || !programResult.data) {
    return null;
  }

  const baseRows = programResult.data as ProgramRow[];

  if (baseRows.length === 0) {
    return [];
  }

  const ids = baseRows.map((program) => program.id);
  const curriculumResult = await supabaseClient
    .from("program_curriculum")
    .select("*")
    .in("program_id", ids)
    .order("display_order", { ascending: true });

  if (curriculumResult.error) {
    return null;
  }

  return hydratePrograms(baseRows, (curriculumResult.data ?? []) as ProgramCurriculumRow[]);
}

export async function getPrograms(params: ProgramQueryParams = {}): Promise<Program[]> {
  const rows = await loadProgramsFromSupabase(params);
  if (rows) {
    return withDelay(cloneData(rows));
  }

  return getFallbackPrograms(params);
}

export async function getProgramById(id: string): Promise<Program | null> {
  if (!id) {
    return withDelay(null);
  }

  // Try Supabase direct single-row query first
  if (hasSupabaseClientEnv && supabaseClient) {
    const programResult = await supabaseClient
      .from("programs")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (programResult.error || !programResult.data) {
      // Fall through to fallback on error; return null if no data and no error
      if (!programResult.error) {
        return withDelay(null);
      }
    } else {
      const baseRow = programResult.data as ProgramRow;

      const curriculumResult = await supabaseClient
        .from("program_curriculum")
        .select("*")
        .eq("program_id", id)
        .order("display_order", { ascending: true });

      const currRows = (curriculumResult.data ?? []) as ProgramCurriculumRow[];
      const hydrated = hydratePrograms([baseRow], currRows);
      return withDelay(cloneData(hydrated[0] ?? null));
    }
  }

  // Fallback: search in mock data (includes inactive)
  const row = programRows.find((p) => p.id === id);
  if (!row) {
    return withDelay(null);
  }
  const hydrated = hydratePrograms([row], curriculumRows);
  return withDelay(cloneData(hydrated[0] ?? null));
}

export async function getInstructors(): Promise<Instructor[]> {
  if (hasSupabaseClientEnv && supabaseClient) {
    const result = await supabaseClient
      .from("instructors")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true });

    if (!result.error && result.data) {
      const rows = (result.data as Instructor[]).map(normalizeInstructor);
      return withDelay(cloneData(rows));
    }
  }

  const rows = instructors
    .filter((instructor) => instructor.is_active)
    .sort((a, b) => a.display_order - b.display_order);

  return withDelay(cloneData(rows.map(normalizeInstructor)));
}

const NULL_PROGRAM_RESULT = { program: null, instructor: null } as const;

export async function getProgramByIdWithInstructor(id: string): Promise<{
  program: Program | null;
  instructor: Instructor | null;
}> {
  if (!id || typeof id !== "string") {
    return withDelay({ ...NULL_PROGRAM_RESULT });
  }

  const program = await getProgramById(id);
  if (!program) {
    return withDelay({ ...NULL_PROGRAM_RESULT });
  }

  // Skip instructor lookup when program has no instructor_id
  const instructorId = program.instructor_id;
  if (!instructorId) {
    return withDelay({
      program: cloneData(program),
      instructor: null,
    });
  }

  let instructor: Instructor | null = null;
  try {
    const availableInstructors = await getInstructors();
    instructor =
      availableInstructors.find((item) => item.id === instructorId) ?? null;
  } catch {
    // Instructor lookup failure should not block program retrieval
    instructor = null;
  }

  return withDelay({
    program: cloneData(program),
    instructor: instructor ? cloneData(instructor) : null,
  });
}
