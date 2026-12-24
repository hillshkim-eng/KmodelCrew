export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type UUID = string;
export type Timestamp = string;

// ── Enums ───────────────────────────────────────────────────────

export type ModelActivityCategory =
  | 'fashion_show'
  | 'photoshoot'
  | 'broadcast'
  | 'advertisement'
  | 'other';

export type InquiryStatus = 'new' | 'in_progress' | 'completed' | 'cancelled';

// ── models ──────────────────────────────────────────────────────

export interface ModelRow {
  id: UUID;
  name: string;
  age_group: string;
  intro: string | null;
  profile_image_url: string;
  bio: string | null;
  is_active: boolean;
  display_order: number;
  created_at: Timestamp;
  updated_at: Timestamp;
}

export type ModelInsert = Omit<ModelRow, 'id' | 'created_at' | 'updated_at'>;
export type ModelUpdate = Partial<ModelInsert>;

// ── model_images ────────────────────────────────────────────────

export interface ModelImageRow {
  id: UUID;
  model_id: UUID;
  image_url: string;
  caption: string | null;
  display_order: number;
  created_at: Timestamp;
}

export type ModelImageInsert = Omit<ModelImageRow, 'id' | 'created_at'>;

// ── model_activities ────────────────────────────────────────────

export interface ModelActivityRow {
  id: UUID;
  model_id: UUID;
  title: string;
  category: ModelActivityCategory;
  activity_date: string | null;
  description: string | null;
  created_at: Timestamp;
}

export type ModelActivityInsert = Omit<ModelActivityRow, 'id' | 'created_at'>;

// ── programs ────────────────────────────────────────────────────

export interface ProgramRow {
  id: UUID;
  name: string;
  target_audience: string | null;
  duration: string | null;
  description: string | null;
  thumbnail_url: string | null;
  fee_info: string | null;
  schedule: string | null;
  instructor_id: UUID | null;
  is_active: boolean;
  display_order: number;
  created_at: Timestamp;
  updated_at: Timestamp;
}

export type ProgramInsert = Omit<ProgramRow, 'id' | 'created_at' | 'updated_at'>;
export type ProgramUpdate = Partial<ProgramInsert>;

// ── program_curriculum ──────────────────────────────────────────

export interface ProgramCurriculumRow {
  id: UUID;
  program_id: UUID;
  week_number: number;
  title: string;
  content: string | null;
  display_order: number;
}

export type ProgramCurriculumInsert = Omit<ProgramCurriculumRow, 'id'>;

// ── instructors ─────────────────────────────────────────────────

export interface InstructorRow {
  id: UUID;
  name: string;
  title: string | null;
  profile_image_url: string | null;
  bio: string | null;
  career: string | null;
  is_active: boolean;
  display_order: number;
  created_at: Timestamp;
  updated_at: Timestamp;
}

export type InstructorInsert = Omit<InstructorRow, 'id' | 'created_at' | 'updated_at'>;
export type InstructorUpdate = Partial<InstructorInsert>;

// ── inquiries ───────────────────────────────────────────────────

export interface InquiryRow {
  id: UUID;
  name: string;
  phone: string;
  program_id: UUID | null;
  message: string | null;
  status: InquiryStatus;
  privacy_agreed: boolean;
  created_at: Timestamp;
  updated_at: Timestamp;
}

export interface InquiryInsert {
  name: string;
  phone: string;
  program_id?: UUID | null;
  message?: string | null;
  status?: InquiryStatus;
  privacy_agreed?: boolean;
}

// ── site_content ────────────────────────────────────────────────

export interface SiteContentRow {
  id: UUID;
  key: string;
  title: string | null;
  content: string | null;
  metadata: Json | null;
  updated_at: Timestamp;
}

export type SiteContentInsert = Omit<SiteContentRow, 'id' | 'updated_at'>;

// ── content_images ──────────────────────────────────────────────

export interface ContentImageRow {
  id: UUID;
  content_id: UUID;
  image_url: string;
  alt_text: string | null;
  display_order: number;
  created_at: Timestamp;
}

export type ContentImageInsert = Omit<ContentImageRow, 'id' | 'created_at'>;

// ── admins ──────────────────────────────────────────────────────

export interface AdminRow {
  id: UUID;
  email: string;
  name: string | null;
  last_login: Timestamp | null;
  created_at: Timestamp;
}

// ── audit_logs ──────────────────────────────────────────────────

export interface AuditLogRow {
  id: UUID;
  admin_id: UUID;
  action: string;
  table_name: string;
  record_id: UUID | null;
  changes: Json | null;
  created_at: Timestamp;
}

// ── Database interface (Supabase-compatible) ────────────────────

export interface Database {
  public: {
    Tables: {
      models: {
        Row: ModelRow;
        Insert: ModelInsert;
        Update: ModelUpdate;
      };
      model_images: {
        Row: ModelImageRow;
        Insert: ModelImageInsert;
        Update: Partial<ModelImageInsert>;
      };
      model_activities: {
        Row: ModelActivityRow;
        Insert: ModelActivityInsert;
        Update: Partial<ModelActivityInsert>;
      };
      programs: {
        Row: ProgramRow;
        Insert: ProgramInsert;
        Update: ProgramUpdate;
      };
      program_curriculum: {
        Row: ProgramCurriculumRow;
        Insert: ProgramCurriculumInsert;
        Update: Partial<ProgramCurriculumInsert>;
      };
      instructors: {
        Row: InstructorRow;
        Insert: InstructorInsert;
        Update: InstructorUpdate;
      };
      inquiries: {
        Row: InquiryRow;
        Insert: InquiryInsert;
        Update: Partial<Omit<InquiryRow, 'id' | 'created_at' | 'updated_at'>>;
      };
      site_content: {
        Row: SiteContentRow;
        Insert: SiteContentInsert;
        Update: Partial<SiteContentInsert>;
      };
      content_images: {
        Row: ContentImageRow;
        Insert: ContentImageInsert;
        Update: Partial<ContentImageInsert>;
      };
      admins: {
        Row: AdminRow;
        Insert: Omit<AdminRow, 'created_at'>;
        Update: Partial<Omit<AdminRow, 'id' | 'created_at'>>;
      };
      audit_logs: {
        Row: AuditLogRow;
        Insert: Omit<AuditLogRow, 'id' | 'created_at'>;
        Update: Partial<Omit<AuditLogRow, 'id' | 'created_at'>>;
      };
    };
  };
}

// ── Legacy view-model types (for existing UI consumers) ─────────
// These are NOT DB row types — they represent transformed/hydrated shapes
// used by the UI layer. Will be migrated to dedicated view-model files later.

export type ModelCategory = 'Women' | 'Men' | 'Artist';

export interface Model {
  id: UUID;
  name: string;
  category: ModelCategory;
  height: string;
  bust: string;
  waist: string;
  hips: string;
  shoe: string;
  hair: string;
  eyes: string;
  image: string;
  portfolio: string[];
}

export interface ProgramCurriculumWeek {
  id: string;
  week: number;
  title: string;
  summary: string;
}

export interface Program {
  id: UUID;
  title: string;
  subtitle: string | null;
  target_audience: string;
  duration_weeks: number;
  capacity: number | null;
  price_krw: number | null;
  tuition_label: string | null;
  thumbnail_url: string | null;
  description: string;
  instructor_id: UUID | null;
  curriculum: ProgramCurriculumWeek[];
  is_active: boolean;
  display_order: number;
  starts_at: Timestamp | null;
  created_at: Timestamp;
  updated_at: Timestamp;
}

export interface Instructor {
  id: UUID;
  name: string;
  role: string;
  bio: string | null;
  photo_url: string | null;
  is_active: boolean;
  display_order: number;
  created_at: Timestamp;
  updated_at: Timestamp;
}

/** @deprecated Use ModelRow — this was the old DB row alias */
export type ModelProfileRow = ModelRow & {
  category: ModelCategory;
  height: string;
  bust: string | null;
  waist: string | null;
  hips: string | null;
  shoe: string | null;
  hair: string | null;
  eyes: string | null;
  primary_image_url: string | null;
};

/** @deprecated Use SiteContentRow */
export type SiteContent = SiteContentRow;

/** Legacy ProgramRow shape used by existing query layer */
export interface LegacyProgramRow {
  id: UUID;
  title: string;
  subtitle: string | null;
  target_audience: string;
  duration_weeks: number;
  capacity: number | null;
  price_krw: number | null;
  tuition_label: string | null;
  thumbnail_url: string | null;
  description: string;
  instructor_id: UUID | null;
  is_active: boolean;
  display_order: number;
  starts_at: Timestamp | null;
  created_at: Timestamp;
  updated_at: Timestamp;
}

/** Legacy ProgramCurriculumRow used by existing query layer */
export interface LegacyProgramCurriculumRow {
  id: UUID;
  program_id: UUID;
  week: number;
  title: string;
  summary: string;
  display_order: number;
  created_at: Timestamp;
  updated_at: Timestamp;
}

// ── Query helpers ───────────────────────────────────────────────

export interface SupabaseLikeError {
  message: string;
}

export interface SupabaseLikeResult<T> {
  data: T | null;
  error: SupabaseLikeError | null;
}

export interface ProgramQueryParams {
  limit?: number;
  includeInactive?: boolean;
}

export interface ModelQueryParams {
  limit?: number;
  includeInactive?: boolean;
  category?: ModelCategory;
}

export interface ProgramsResponse {
  program: Program;
}
