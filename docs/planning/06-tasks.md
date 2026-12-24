# TASKS v2.0 (Domain-Guarded)

## Project
- Name: KMODEL-2026 (Model Agency Website)
- Generated at: docs/planning/06-tasks.md
- Generation mode: `analyze` (no `specs/domain/resources.yaml`, no `specs/screens/*` found)
- Sources: `docs/01_PRD.md`, `docs/02_TRD.md`, `docs/03_UserFlow.md`, `docs/04_DatabaseDesign.md`, `src/app/routes.tsx`, `src/lib/supabase/queries/*`, `src/types/database.ts`

## Domain-Guarded Rules (Mandatory)
- Resource tasks (`P{N}-R{M}-T{X}`) MUST complete before dependent screen tasks (`P{N}-S{M}-T{X}`).
- Every screen phase MUST end with verification task (`P{N}-S{M}-V`).
- Interface Contract Validation is a hard gate. If field coverage fails, stop screen implementation.
- Phase 1+ tasks follow TDD: RED -> GREEN -> REFACTOR.
- Backend API/resource design must follow `docs/02_TRD.md` and `docs/04_DatabaseDesign.md`.

## Phase 0 - Domain and Screen Extraction

### Domain Resource Inventory
- R1 Programs: `programs`, `program_curriculum`, `instructors`
- R2 Models: `models`, `model_images`, `model_activities` (activities required by DB spec)
- R3 Inquiries: `inquiries`
- R4 Site Content: `site_content`, `content_images`
- R5 Admin/Auth/Audit: `admins`, `audit_logs`, Supabase Auth session flow

### Screen Inventory
- S1 Public Home (`/`)
- S2 Programs List (`/programs`)
- S3 Program Detail (`/programs/:id`)
- S4 Models List (`/models`)
- S5 Model Detail (`/models/:id`)
- S6 Gallery (`/gallery`)
- S7 About (`/about`)
- S8 Contact/Inquiry (`/contact`)
- S9 Admin Login (`/admin/login`)
- S10 Admin Programs (`/admin/programs`)
- S11 Admin Instructors (`/admin/instructors`)
- S12 Admin Gallery (`/admin/gallery`)
- S13 Admin Inquiries (`/admin/inquiries`)

## Phase 1 - Foundation (Common)

### Resource Tasks
- [x] `P1-R1-T1` Supabase environment and clients hardening (`src/lib/supabase/client.ts`, `src/lib/supabase/server.ts`, `src/lib/supabase/auth.ts`)
  - RED: add failing env validation tests and auth/session tests
  - GREEN: implement deterministic env checks and auth guards
  - REFACTOR: centralize shared initialization/utilities
- [x] `P1-R2-T1` Type contract normalization (`src/types/database.ts` vs `docs/04_DatabaseDesign.md`)
  - RED: add schema drift tests for table fields and nullable rules
  - GREEN: align runtime query types and table contracts
  - REFACTOR: split reusable row/insert/update types by resource

### Screen Tasks
- [x] `P1-S0-T1` Common route/auth guard baseline (`src/app/routes.tsx`, admin layout/auth checks)
  - RED: add route guard tests for public/admin separation
  - GREEN: enforce admin route protection and redirect behavior
  - REFACTOR: remove duplicated guard logic across admin pages
- [x] `P1-S0-T2` Global loading/error empty states standardization (public + admin pages)
  - RED: tests for loading/empty/error states per page contract
  - GREEN: implement shared patterns/components
  - REFACTOR: extract to reusable UI primitives

- [x] `P1-S0-V` Foundation verification
  - Interface contract checks: auth/session contract, common route contract, base query type contract
  - Evidence: lint/typecheck/tests for shared modules

## Phase 2 - Programs Domain (FEAT-2)

### Resource Tasks
- [x] `P2-R1-T1` Programs resource read contract (`getPrograms`, `getProgramById`) with active/order filters
  - Tables: `programs`, `program_curriculum`
  - Fields: `id`, `title`, `subtitle`, `target_audience`, `duration_weeks`, `capacity`, `price_krw`, `tuition_label`, `description`, `thumbnail_url`, `instructor_id`, `is_active`, `display_order`
- [x] `P2-R1-T2` Instructors resource contract (`getInstructors`) and join contract for detail page
  - Table: `instructors`
  - Fields: `id`, `name`, `role/title`, `bio`, `profile_image_url/photo_url`, `is_active`, `display_order`
- [x] `P2-R1-T3` Program detail aggregator contract (`getProgramByIdWithInstructor`) and null-safe fallback

### Screen Tasks
- [x] `P2-S1-T1` Programs list screen contract implementation (`src/app/pages/Programs.tsx`)
  - Required data: program card summary + instructors preview
  - UX contract: loading/empty states + resilient media rendering
- [x] `P2-S2-T1` Program detail screen contract implementation (`src/app/pages/ProgramDetail.tsx`)
  - Required data: program metadata + curriculum + instructor identity + CTA
  - Validate curriculum ordering and nullable tuition/capacity display

- [x] `P2-S1-V` Programs flow verification
  - Field coverage: every screen-required field maps to a resource field
  - Connection checks: `/programs` -> `/programs/:id` -> `/contact`
  - Failure gate: block merge if any required field is synthesized without source contract

## Phase 3 - Models Domain (FEAT-3)

### Resource Tasks
- [x] `P3-R1-T1` Models resource list contract (`getModels`) with category filter and active/order semantics
  - Tables: `models`, `model_images`
  - Fields: `id`, `name`, `category`, `height`, `bust`, `waist`, `hips`, `shoe`, `hair`, `eyes`, `primary_image_url`, `display_order`
- [x] `P3-R1-T2` Model detail contract (`getModelById`) with portfolio image hydration
- [x] `P3-R1-T3` Model activities contract alignment (DB spec includes `model_activities`; ensure query and type contract exist)

### Screen Tasks
- [x] `P3-S1-T1` Models list screen contract (`src/app/pages/Models.tsx`)
  - Required data: listing card media + identity fields
  - Align naming drift (screen labeled models but currently consumes instructor-shaped data)
- [x] `P3-S2-T1` Model detail screen contract (`src/app/pages/ModelDetail.tsx`)
  - Required data: bio/spec sheet + portfolio gallery + CTA

- [x] `P3-S1-V` Models flow verification
  - Field coverage: list/detail requirements fully traced to resources
  - Connection checks: `/models` -> `/models/:id` -> `/contact`
  - Failure gate: reject if `model_activities` contract remains undefined while UI expects activity timeline

## Phase 4 - Contact and Inquiry Domain (FEAT-4)

### Resource Tasks
- [x] `P4-R1-T1` Inquiry create contract (`createInquiry`) with strict validation
  - Table: `inquiries`
  - Required fields: `name`, `phone`, `privacy_agreed`; optional `program_id`, `message`
  - Status lifecycle: `new/in_progress/completed/cancelled` (or explicit unified enum)
- [x] `P4-R1-T2` Contact info content contract (`getContactInfo`) from `site_content`/metadata

### Screen Tasks
- [x] `P4-S1-T1` Contact form screen contract (`src/app/pages/Contact.tsx`)
  - Required data: program options + contact metadata
  - Validation: phone format, consent gate, submission state transitions
- [x] `P4-S2-T1` Inquiry success/failure UX contract and retry-safe behavior

- [x] `P4-S1-V` Contact flow verification
  - Field coverage: form fields to DB insert payload
  - Connection checks: all CTA sources route to `/contact`
  - Failure gate: fail if consent and status transition rules are not enforceable by contract

## Phase 5 - Site Content and Gallery (FEAT-1, FEAT-5)

### Resource Tasks
- [x] `P5-R1-T1` Site content read contract (`getSiteContent`, section keys)
- [x] `P5-R1-T2` Gallery asset contract (`getGalleryImages`) with section key mapping (`awards`, `academy_gallery`)
- [x] `P5-R1-T3` Content image CRUD contract for admin gallery management

### Screen Tasks
- [x] `P5-S1-T1` Home/About content binding contract (`src/app/pages/Home.tsx`, `src/app/pages/About.tsx`)
- [x] `P5-S2-T1` Gallery screen contract (`src/app/pages/Gallery.tsx`) with tab/filter and lightbox states

- [x] `P5-S1-V` Content/gallery verification
  - Field coverage: screen copy/media keys resolved to site content resources
  - Connection checks: homepage preview -> gallery/about destinations
  - Failure gate: reject hardcoded production content where contract-backed content is required

## Phase 6 - Admin Domain (UF-5)

### Resource Tasks
- [x] `P6-R1-T1` Admin programs CRUD contract (`getAdminPrograms`, `createProgram`, `updateProgram`, `deleteProgram`)
- [x] `P6-R2-T1` Admin instructors CRUD contract
- [x] `P6-R3-T1` Admin gallery CRUD + upload contract (`content_images`, storage bucket/public URL)
- [x] `P6-R4-T1` Admin inquiries read/update-status contract with explicit status enum compatibility
- [x] `P6-R5-T1` Audit log write contract for admin mutations (`audit_logs`)

### Screen Tasks
- [x] `P6-S1-T1` Admin login/session flow contract (`src/app/pages/admin/Login.tsx`, auth hooks)
- [x] `P6-S2-T1` Admin programs UI contract (`src/app/pages/admin/AdminPrograms.tsx`)
- [x] `P6-S3-T1` Admin instructors UI contract (`src/app/pages/admin/AdminInstructors.tsx`)
- [x] `P6-S4-T1` Admin gallery UI contract (`src/app/pages/admin/AdminGallery.tsx`)
- [x] `P6-S5-T1` Admin inquiries UI contract (`src/app/pages/admin/AdminInquiries.tsx`)

- [x] `P6-S1-V` Admin flow verification
  - Field coverage: each admin form field -> resource contract and type definition
  - Connection checks: login gate -> each admin module -> mutation feedback
  - Failure gate: block if status enums, type aliases, or table field names are inconsistent across pages and queries

## Cross-Phase Contract Validation Checklist (Hard Gate)
- [ ] Screen `data_requirements` can be enumerated from UI components and route-level loaders/effects.
- [ ] Every required field maps to one authoritative resource field or a deterministic transform.
- [ ] No screen consumes fields missing from `src/types/database.ts` and resource query returns.
- [ ] Enum/status values are identical across UI labels, query payloads, and database constraints.
- [ ] Nullable fields are explicitly handled in UI and tests.
- [ ] Sorting/visibility rules (`is_active`, `display_order`) are enforced at resource layer.

### CI/Runtime Contract Gates (Authoritative Patterns)
- [ ] OpenAPI/JSON schema updated for each API/resource contract change.
- [ ] Strict schema mode enabled (`additionalProperties: false` or equivalent strict validator behavior).
- [ ] Contract tests pass for provider and consumer expectations (schema + behavior).
- [ ] Breaking-change gate passes before deploy (consumer compatibility check).
- [ ] Runtime response validation rejects unknown/invalid fields (fail-fast).
- [ ] Types are generated from API schema/contracts; avoid manual drift-prone duplication.

## Parallel Execution Rules
- Resource tasks at same phase can run in parallel if they target independent tables/contracts.
- Screen tasks are sequential after dependency resources complete.
- Within one screen, UI implementation and verification are sequential.
- `P{N}-S{M}-V` runs only after all related `R` and `S` tasks are complete.

## Known Drift to Resolve Early
- Architecture docs mention Next.js App Router; implementation uses React Router (`src/app/routes.tsx`).
- Database design names differ from runtime types in places (example: `programs.name` vs `ProgramRow.title`, `instructors.title` vs `Instructor.role`).
- Status enums differ between docs and admin UI values; normalize in Phase 4 and Phase 6 contracts.

## External Pattern Alignment (Research-backed)
- Spec-driven sequencing: keep `spec -> task -> implementation -> validation` lifecycle per phase.
- Multi-gate validation: keep verification tasks explicit (`P{N}-S{M}-V`) and blocking.
- Contract + gate model: each task must define input/output contract and validation gate.
- Delegation-style contracts: keep expected output and measurable success criteria per task.
- VSDD/TDD fusion: enforce `RED -> GREEN -> REFACTOR` for every implementation task.
- Feature-sliced mapping: keep resource tasks (domain entities) separate from screen tasks (page flow).

## Task Authoring Template

### Resource Task Template (`P{N}-R{M}-T{X}`)
- Contract input: required fields, nullable rules, enum constraints
- Contract output: typed response shape and ordering/filter rules
- TDD: RED (failing tests), GREEN (minimal implementation), REFACTOR (cleanup)
- Gate: field coverage + contract conformance + regression checks

### Screen Task Template (`P{N}-S{M}-T{X}`)
- Interface contract: explicit dependency on upstream resource task IDs
- Data requirements: exact fields consumed by route/page/component
- TDD: RED (component/integration test), GREEN (minimal UI), REFACTOR
- Gate: routing, rendering, and failure-state coverage

### Verification Task Template (`P{N}-S{M}-V`)
- Connection checks: route-level data flow and CTA navigation paths
- Field coverage checks: 100% required field mapping to resources
- Drift checks: UI enums/type names aligned with DB + query contracts
- Fail-fast rule: unresolved mapping blocks phase completion

## Definition of Done per Task
- RED test written and failing first.
- GREEN implementation minimal and passing.
- REFACTOR done with tests still green.
- Contract validation checklist item(s) marked complete.
- Linked verification task updated with evidence.
