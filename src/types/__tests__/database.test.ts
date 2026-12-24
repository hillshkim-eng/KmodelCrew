/**
 * P1-R2-T1: Type contract normalization — schema drift tests
 * Verifies runtime types in database.ts match docs/04_DatabaseDesign.md
 */
import { describe, it, expectTypeOf } from 'vitest';
import type {
  ModelRow,
  ModelInsert,
  ModelUpdate,
  ModelImageRow,
  ModelImageInsert,
  ModelActivityRow,
  ModelActivityCategory,
  ProgramRow,
  ProgramInsert,
  ProgramCurriculumRow,
  ProgramCurriculumInsert,
  InstructorRow,
  InquiryRow,
  InquiryStatus,
  SiteContentRow,
  ContentImageRow,
  AdminRow,
  AuditLogRow,
  Database,
} from '../database';

// ── models table ────────────────────────────────────────────────
describe('models table types', () => {
  it('ModelRow has all DB columns with correct nullability', () => {
    expectTypeOf<ModelRow>().toHaveProperty('id');
    expectTypeOf<ModelRow['id']>().toBeString();
    expectTypeOf<ModelRow['name']>().toBeString();
    expectTypeOf<ModelRow['age_group']>().toBeString();
    expectTypeOf<ModelRow['intro']>().toEqualTypeOf<string | null>();
    expectTypeOf<ModelRow['profile_image_url']>().toBeString();
    expectTypeOf<ModelRow['bio']>().toEqualTypeOf<string | null>();
    expectTypeOf<ModelRow['is_active']>().toBeBoolean();
    expectTypeOf<ModelRow['display_order']>().toBeNumber();
    expectTypeOf<ModelRow['created_at']>().toBeString();
    expectTypeOf<ModelRow['updated_at']>().toBeString();
  });

  it('ModelInsert omits auto-generated fields', () => {
    expectTypeOf<ModelInsert>().toHaveProperty('name');
    expectTypeOf<ModelInsert>().toHaveProperty('age_group');
    expectTypeOf<ModelInsert>().toHaveProperty('profile_image_url');
    // id, created_at, updated_at should not be required
    expectTypeOf<ModelInsert>().not.toHaveProperty('id');
    expectTypeOf<ModelInsert>().not.toHaveProperty('created_at');
    expectTypeOf<ModelInsert>().not.toHaveProperty('updated_at');
  });

  it('ModelUpdate makes all fields optional', () => {
    expectTypeOf<ModelUpdate>().toMatchTypeOf<Partial<Omit<ModelRow, 'id' | 'created_at' | 'updated_at'>>>();
  });
});

// ── model_images table ──────────────────────────────────────────
describe('model_images table types', () => {
  it('ModelImageRow has caption field from DB spec', () => {
    expectTypeOf<ModelImageRow['caption']>().toEqualTypeOf<string | null>();
    expectTypeOf<ModelImageRow['model_id']>().toBeString();
    expectTypeOf<ModelImageRow['image_url']>().toBeString();
    expectTypeOf<ModelImageRow['display_order']>().toBeNumber();
    expectTypeOf<ModelImageRow['created_at']>().toBeString();
  });

  it('ModelImageInsert omits auto-generated fields', () => {
    expectTypeOf<ModelImageInsert>().toHaveProperty('model_id');
    expectTypeOf<ModelImageInsert>().toHaveProperty('image_url');
    expectTypeOf<ModelImageInsert>().not.toHaveProperty('id');
    expectTypeOf<ModelImageInsert>().not.toHaveProperty('created_at');
  });
});

// ── model_activities table ──────────────────────────────────────
describe('model_activities table types', () => {
  it('ModelActivityRow has correct columns', () => {
    expectTypeOf<ModelActivityRow['model_id']>().toBeString();
    expectTypeOf<ModelActivityRow['title']>().toBeString();
    expectTypeOf<ModelActivityRow['category']>().toEqualTypeOf<ModelActivityCategory>();
    expectTypeOf<ModelActivityRow['activity_date']>().toEqualTypeOf<string | null>();
    expectTypeOf<ModelActivityRow['description']>().toEqualTypeOf<string | null>();
  });

  it('ModelActivityCategory has all enum values', () => {
    expectTypeOf<'fashion_show'>().toMatchTypeOf<ModelActivityCategory>();
    expectTypeOf<'photoshoot'>().toMatchTypeOf<ModelActivityCategory>();
    expectTypeOf<'broadcast'>().toMatchTypeOf<ModelActivityCategory>();
    expectTypeOf<'advertisement'>().toMatchTypeOf<ModelActivityCategory>();
    expectTypeOf<'other'>().toMatchTypeOf<ModelActivityCategory>();
  });
});

// ── programs table ──────────────────────────────────────────────
describe('programs table types', () => {
  it('ProgramRow matches DB spec columns', () => {
    expectTypeOf<ProgramRow['id']>().toBeString();
    expectTypeOf<ProgramRow['name']>().toBeString();
    expectTypeOf<ProgramRow['target_audience']>().toEqualTypeOf<string | null>();
    expectTypeOf<ProgramRow['duration']>().toEqualTypeOf<string | null>();
    expectTypeOf<ProgramRow['description']>().toEqualTypeOf<string | null>();
    expectTypeOf<ProgramRow['thumbnail_url']>().toEqualTypeOf<string | null>();
    expectTypeOf<ProgramRow['fee_info']>().toEqualTypeOf<string | null>();
    expectTypeOf<ProgramRow['schedule']>().toEqualTypeOf<string | null>();
    expectTypeOf<ProgramRow['instructor_id']>().toEqualTypeOf<string | null>();
    expectTypeOf<ProgramRow['is_active']>().toBeBoolean();
    expectTypeOf<ProgramRow['display_order']>().toBeNumber();
    expectTypeOf<ProgramRow['created_at']>().toBeString();
    expectTypeOf<ProgramRow['updated_at']>().toBeString();
  });

  it('ProgramInsert omits auto-generated fields', () => {
    expectTypeOf<ProgramInsert>().toHaveProperty('name');
    expectTypeOf<ProgramInsert>().not.toHaveProperty('id');
    expectTypeOf<ProgramInsert>().not.toHaveProperty('created_at');
    expectTypeOf<ProgramInsert>().not.toHaveProperty('updated_at');
  });
});

// ── program_curriculum table ────────────────────────────────────
describe('program_curriculum table types', () => {
  it('ProgramCurriculumRow matches DB spec', () => {
    expectTypeOf<ProgramCurriculumRow['program_id']>().toBeString();
    expectTypeOf<ProgramCurriculumRow['week_number']>().toBeNumber();
    expectTypeOf<ProgramCurriculumRow['title']>().toBeString();
    expectTypeOf<ProgramCurriculumRow['content']>().toEqualTypeOf<string | null>();
    expectTypeOf<ProgramCurriculumRow['display_order']>().toBeNumber();
  });

  it('ProgramCurriculumInsert omits id only', () => {
    expectTypeOf<ProgramCurriculumInsert>().toHaveProperty('program_id');
    expectTypeOf<ProgramCurriculumInsert>().toHaveProperty('week_number');
    expectTypeOf<ProgramCurriculumInsert>().not.toHaveProperty('id');
  });
});

// ── instructors table ───────────────────────────────────────────
describe('instructors table types', () => {
  it('InstructorRow matches DB spec column names', () => {
    expectTypeOf<InstructorRow['name']>().toBeString();
    expectTypeOf<InstructorRow['title']>().toEqualTypeOf<string | null>();
    expectTypeOf<InstructorRow['profile_image_url']>().toEqualTypeOf<string | null>();
    expectTypeOf<InstructorRow['bio']>().toEqualTypeOf<string | null>();
    expectTypeOf<InstructorRow['career']>().toEqualTypeOf<string | null>();
    expectTypeOf<InstructorRow['is_active']>().toBeBoolean();
    expectTypeOf<InstructorRow['display_order']>().toBeNumber();
  });
});

// ── inquiries table ─────────────────────────────────────────────
describe('inquiries table types', () => {
  it('InquiryRow has privacy_agreed and typed status', () => {
    expectTypeOf<InquiryRow['privacy_agreed']>().toBeBoolean();
    expectTypeOf<InquiryRow['status']>().toEqualTypeOf<InquiryStatus>();
  });

  it('InquiryStatus enum values', () => {
    expectTypeOf<'new'>().toMatchTypeOf<InquiryStatus>();
    expectTypeOf<'in_progress'>().toMatchTypeOf<InquiryStatus>();
    expectTypeOf<'completed'>().toMatchTypeOf<InquiryStatus>();
    expectTypeOf<'cancelled'>().toMatchTypeOf<InquiryStatus>();
  });
});

// ── site_content table ──────────────────────────────────────────
describe('site_content table types', () => {
  it('SiteContentRow matches DB spec', () => {
    expectTypeOf<SiteContentRow['key']>().toBeString();
    expectTypeOf<SiteContentRow['title']>().toEqualTypeOf<string | null>();
    expectTypeOf<SiteContentRow['content']>().toEqualTypeOf<string | null>();
    expectTypeOf<SiteContentRow['updated_at']>().toBeString();
  });
});

// ── content_images table ────────────────────────────────────────
describe('content_images table types', () => {
  it('ContentImageRow matches DB spec', () => {
    expectTypeOf<ContentImageRow['content_id']>().toBeString();
    expectTypeOf<ContentImageRow['image_url']>().toBeString();
    expectTypeOf<ContentImageRow['alt_text']>().toEqualTypeOf<string | null>();
    expectTypeOf<ContentImageRow['display_order']>().toBeNumber();
    expectTypeOf<ContentImageRow['created_at']>().toBeString();
  });
});

// ── admins table ────────────────────────────────────────────────
describe('admins table types', () => {
  it('AdminRow has correct columns', () => {
    expectTypeOf<AdminRow['id']>().toBeString();
    expectTypeOf<AdminRow['email']>().toBeString();
    expectTypeOf<AdminRow['name']>().toEqualTypeOf<string | null>();
    expectTypeOf<AdminRow['last_login']>().toEqualTypeOf<string | null>();
    expectTypeOf<AdminRow['created_at']>().toBeString();
  });
});

// ── audit_logs table ────────────────────────────────────────────
describe('audit_logs table types', () => {
  it('AuditLogRow has correct columns', () => {
    expectTypeOf<AuditLogRow['admin_id']>().toBeString();
    expectTypeOf<AuditLogRow['action']>().toBeString();
    expectTypeOf<AuditLogRow['table_name']>().toBeString();
    expectTypeOf<AuditLogRow['record_id']>().toEqualTypeOf<string | null>();
    expectTypeOf<AuditLogRow['created_at']>().toBeString();
  });
});

// ── Database interface completeness ─────────────────────────────
describe('Database interface', () => {
  it('has all tables registered', () => {
    type Tables = Database['public']['Tables'];
    expectTypeOf<Tables>().toHaveProperty('models');
    expectTypeOf<Tables>().toHaveProperty('model_images');
    expectTypeOf<Tables>().toHaveProperty('model_activities');
    expectTypeOf<Tables>().toHaveProperty('programs');
    expectTypeOf<Tables>().toHaveProperty('program_curriculum');
    expectTypeOf<Tables>().toHaveProperty('instructors');
    expectTypeOf<Tables>().toHaveProperty('inquiries');
    expectTypeOf<Tables>().toHaveProperty('site_content');
    expectTypeOf<Tables>().toHaveProperty('content_images');
    expectTypeOf<Tables>().toHaveProperty('admins');
    expectTypeOf<Tables>().toHaveProperty('audit_logs');
  });
});
