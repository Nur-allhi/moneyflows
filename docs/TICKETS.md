# MoneyFlows — Feature Ticket List

**Version:** 3.2 · 2026-08-27
All tickets T-001…T-118 + Search S-1..S-4 are **complete** (Phase 13 Other Ledgers v1 shipped on `2c8957c`). Full historical specs live in git history (`git log -- docs/TICKETS.md`); audit context in `docs/audit/FINDINGS.md`. **Other Ledgers V2 dual-post (T-119..T-123) is also complete** — shipped on `dev` 2026-11-02 (`5d98eb8`…`65c6b87`), released as **v2.2.0**. Spec: `docs/plans/OTHER_LEDGERS_FUTURE_V2.md`.

---

## Completed Phases Index

| Phase | Theme | Tickets |
|-------|-------|---------|
| 1 | Foundation — schema, DB service, shell, dashboard, members, loans v1, wizard, recycle bin | T-001–T-030 |
| 2 | Groups, budgets/goals, polish | T-031–T-042 |
| 3 | Dynamic Configuration & Hardening (settings store, locale/currency, constants) | T-043–T-050 |
| 4 | Unified Loan System rewrite (`src/loans/`) | T-051–T-059 |
| 5 | Data Backup & Safety (restore points, integrity, FolderSync) | T-060–T-064 |
| 6 | Mobile Screen UI (bottom sheets, nav, responsive) | T-065–T-083 |
| 7 | Audit Remediation & Hardening (BUG-6, gates → `--max-warnings 0`, vitest) | T-084–T-091 |
| 8 | Storage Overhaul — OPFS migration, write coalescing, BUG-7 freeze fix | T-093–T-101 |
| 9 | v1.0.0 release + Account Edit/Delete + What's New modal | T-102–T-106 |

## Completed — Phase 12 (v1.1.0): UX Completeness Batch (2026-08-24)

### T-102 - App version in Settings — **Complete**
`__APP_VERSION__` injected via Vite define from package.json; muted footer line. Crash-safe read via `constants/appVersion.ts`.

### T-103 - What's New modal on update — **Complete**
Auto-opens once per version change (`lastSeenVersion` in AppSettings); plain-English bullets in `constants/whatsNew.ts`; top-left cross close; re-openable from Settings row; first installs included.

### T-104 - Account edit & delete UI — **Complete**
Pencil action on every account card (desktop grid + mobile selector) opens `EditAccountModal`: rename / change type / danger-zone delete with transaction & loan-movement counts and two-step confirm. Soft-delete → Recycle Bin (restorable 30 days).

### T-105 - Deleted-account labeling — **Complete**
Ledgers, detail modals, group screens, loan reports and PDFs render "(deleted account)" instead of raw IDs for history rows referencing a deleted account.

### T-106 - BUG-3 fix — **Complete**
Add-Account refreshes the accounts store so the new balance displays immediately.

### T-107 - Wizard pre-fills open ledger account — **Complete** (v1.1.1)
All four transaction-form entry points in MemberProfile pass `initialSource=selectedAccountId`; Income/Expense/Transfer pills also pin their tab. Verified: Bkash ledger → wizard opens with Source=Bkash.

### T-108 - Loan-ledger PDF export detail chooser — **Complete**
Download PDF opens a radio chooser (All details / Just description); choice persists via `settings.reportDetailMode`. Verified: both modes export, content checked, chooser readable on opaque panel.

### T-109 - Transaction tags: create + edit with autocomplete — **Complete**
Single optional tag stored in `metadata.tags`; typed with datalist suggestions from the persisted tag registry (`useTagStore`); editable in TransactionEditModal. Loan-movement tabs untagged for now.

### T-110 - Member ledger tag filter — **Complete**
Tag dropdown in the ledger toolbar (options = registry ∪ tags present in view); filters rows only, balance math untouched.

### T-111 - Family-wide tag browser (`/tags`, `/tags/:tag`) — **Complete**
Cross-member ledger per tag with member/account/description/amount and In/Out totals; reachable from the member toolbar once a tag is selected and via the new sidebar **Tags** nav item.

### T-112 - Tag management UI on the Tags page — **Complete** (v1.1.1)
Create / rename / delete directly on `/tags`: inline create row, per-card ✎ rename (rewrites the tag across all carrying transactions) and 🗑 two-step delete (strips it from transactions). Removed the interim Settings chips section. Sidebar gains a Tags item under Loans.

## Deferred / Open Items

| ID | Title | Skill(s) | Trigger |
|----|-------|----------|---------|
| T-092 | Split oversized files >300 LOC (MemberProfile 887→, TransactionFormModal 898→, SQLiteDatabaseService 739→, Dashboard ~490) — partial via T-130 gradient de-dupe, full splits deferred | `senior-frontend`, `ui-ux-pro-max` | touch when next edited |
| OPEN-A | Remove localStorage transition mirror once one release cycle has shipped on OPFS storage | `senior-backend` | **Done** `c3db41b` (shipped in `v1.5.0` → `v1.6.0` one cycle) |
| OPEN-B | PWA "update ready" toast instead of silent worker claim | `senior-frontend`, `ui-ux-pro-max` | next PWA-focused batch |

## Next Phase — Search Expansion: Global + Ledger-Scoped (S-1…S-5)

Plan: `docs/plans/SEARCH_PLAN.md` (approved 2026-08-26). Dashboard search → all transactions + highlight; ledger search → that ledger only, widened fields + highlight; DB LIKE deferred.

| Ticket | Title | Skill | Effort | Status |
|--------|-------|-------|--------|--------|
| S-1 | Highlight primitive + `--color-primary-mark` token | `ui-ux-pro-max`, `frontend-design` | S | **Complete** |
| S-2 | Dashboard: search ALL transactions + highlight (fix slice-before-filter, `matchesTx`, debounced) | `senior-frontend`, `ui-ux-pro-max` | M | **Complete** |
| S-3 | Ledgers: widen fields (amount/account/tag/date) + highlight + pagination fix (`MemberProfile` `GroupLedger` `LoanDetail` `TagLedger`) | `senior-frontend`, `ui-ux-pro-max` | M | **Complete** |
| S-4 | Groups/Loans: decouple from global `useSearchStore` (`effectiveSearch = mobileSearch \|\| global` → local only) + highlight | `senior-frontend` | S | **Complete** |
| S-5 | (Deferred) DB `LIKE` on `description`/`metadata.tags` + index — trigger when `transactions.length > 1000` | `senior-backend` | S | Deferred |

Dependencies: S-1 → (S-2 ∥ S-3) → S-4 → S-5. **S-1..S-4 done on dev — highlight + global all-transactions + ledger-scoped widen + pagination fix.**

## Phase 13 — Other Ledgers v1 (Approved 2026-08-27)

Plan: `docs/plans/OTHER_LEDGERS_PLAN.md` (v1 standalone). Future dual-post V2 in `docs/plans/OTHER_LEDGERS_FUTURE_V2.md`. Nav name: **Other Ledgers**.

Storage: separate tables `other_ledgers` + `other_ledger_entries` with `linkedTransactionId NULL` (forward-compat for V2). Owner: Member OR free-text Other person. Behavior: standalone — entries do NOT affect account balances.

| Ticket | Title | Skill | Effort | Status |
|--------|-------|-------|--------|--------|
| T-113 | Schema + migration: `other_ledgers` / `other_ledger_entries` (incl. `linkedTransactionId` NULL), indexes, seed no-op | `senior-backend` | M | **Complete** (`2c8957c`) |
| T-114 | Domain + `OtherLedgerService` + `useOtherLedgerStore` (CRUD, `computeRunningBalances` no-mutate, `flush` lifecycle) | `senior-backend`, `senior-frontend` | M | **Complete** (`2c8957c`) |
| T-115 | `OtherLedgersIndex` screen `/other-ledgers` — card grid, header `+ Add New Ledger` + global `+` entry picker (ledger dropdown), search | `senior-frontend`, `ui-ux-pro-max` | M | **Complete** (`2c8957c`) |
| T-116 | `OtherLedgerDetail` `/other-ledgers/:id` — hero + `Date|Description|Debit|Credit|Balance` virtual table, per-ledger `+` pre-locked, running balance from full history | `senior-frontend`, `ui-ux-pro-max` | M | **Complete** (`2c8957c`) |
| T-117 | `CreateLedgerModal` + `AddEntryModal` (edit/delete, validation 3–50 / 1–200, date ≥ startingDate, Debit xor Credit >0, tags via `useTagStore`) | `senior-frontend`, `ui-ux-pro-max` | M | **Complete** (`2c8957c`) |
| T-118 | Wiring: Sidebar `Other Ledgers` + BottomNav More sheet + `routeTitles` + Recycle Bin tab + Search `Highlight` + PDF export + Settings health already covers new tables | `senior-frontend` | S | **Complete** (`2c8957c`) |

Dependencies: `T-113 → T-114 → (T-115 ∥ T-117) → T-116 → T-118`. Each file ≤300 LOC, `DESIGN_IDENTITY.md §17` gate, `typecheck/lint --max-warnings 0/build/vitest` green.

Future V2 (now **complete**, shipped as v2.2.0 on 2026-11-02): dual-post linking — `Transaction Wizard → Also post to Other Ledger [dropdown]` creating `linkedTransactionId` link (see `OTHER_LEDGERS_FUTURE_V2.md` T-119..T-123).

## Phase 15 — Cleanup & Optimization (Lean Combo 1A+2A+3A) — **Closed 2026-11-02 (user decision)**

Plan: `docs/plans/CLEANUP_OPTIMIZATION_PLAN.md` (branch `feature/cleanup-optimization` off `v1.5.0`). Tickets `T-124..T-131` atomic, gates `typecheck/lint/build/vitest` green per REPO_RULES §9.

**Closing note (2026-11-02):** 5 of 8 tickets had shipped and merged into `dev`; a fresh survey on v2.2.0 confirmed T-124/T-125/T-126/T-130/T-131 done and hygiene clean. The remainder — T-127 (MemberProfile now 64 LOC, resolved elsewhere), T-128 (TransactionFormModal 311 LOC, ~at target) and T-129 (SQLiteDatabaseService 1,473 LOC → repo split) — touches storage and money-math paths on 11 files >300 LOC. **User decision: declined for stability** — the value is tidiness, the risk is to app correctness; the 300-LOC rule stays "split when next edited" (T-092 policy), not as a batch.

| Ticket | Title | Skill | Effort | Status |
|--------|-------|-------|--------|--------|
| T-124 | Hygiene: verify `.gitignore` + remove tracked `dist`/`*.bundle` + `depcheck`/`prune` | `code-reviewer`, `senior-backend` | S | **Complete** (`7145bf6` + verified `git ls-files dist` 0) |
| T-125 | Optimization: lazy-load `jspdf`/`autotable`/`html2canvas`/`Calendar` | `senior-frontend` | S | **Complete** (`a174c9a` dynamic import) |
| T-126 | Remove OPFS `localStorage` transition mirror (`OPEN-A`) | `senior-backend` | M | **Complete** (`c3db41b` single path) |
| T-127 | Split `MemberProfile.tsx` 887 → 4 files | `senior-frontend`, `ui-ux-pro-max` | L | Todo — deferred to next touch (T-092) |
| T-128 | Split `TransactionFormModal.tsx` 898 → 4 files | `senior-frontend` | L | Todo — deferred |
| T-129 | Split `SQLiteDatabaseService.ts` 739 → repos | `senior-backend` | L | Todo — deferred |
| T-130 | De-dupe `ledgerGradient` → `constants/gradients.ts` (part of T-130) | `senior-frontend`, `frontend-design` | M | **Complete** (`26e22b3`) |
| T-131 | Docs: archive `session_log.md` (1000→archive) + de-dupe `T-107` + `OPEN-A` close | `skill-creator` | S | **Complete** (this commit) |

Dependencies: `T-124 → (T-125 ∥ T-126) → (T-127 ∥ T-128 ∥ T-129 ∥ T-130) → T-131`. Only `T-124` blocks the rest.

Future V2 `T-119..T-123` — **complete**, shipped as v2.2.0 (2026-11-02).

## Phase 16 — Theme (Light/Dark) + Accent Color (A1 + B1) — **Complete**

Plan: `docs/plans/THEME_ACCENT_PLAN.md` (approved 2026-10-02, branch `feature/theme-accent` off `dev`).
Decision: A1 (`data-theme` token override, header sun/moon toggle, System/Light/Dark in Settings) + B1 (6 curated OKLCH accents in Settings). Defaults unchanged: dark + violet.

| Ticket | Title | Skill | Effort | Status |
|--------|-------|-------|--------|--------|
| T-132 | Token foundation: `--color-primary-deep` + replace ~15 hardcoded gradient tails + `[data-theme="light"]` block + 6 `[data-accent]` blocks in `tokens.css` | `frontend-design` | M | **Complete** |
| T-133 | Settings model + `useTheme()` hook + App wiring (`theme`, `accentId` in `AppSettings`/store, `data-theme`/`data-accent` on `<html>`, `matchMedia` system resolve) | `senior-frontend` | S | **Complete** |
| T-134 | Header sun/moon toggle (36px circle chrome, dark↔light flip, `aria-label`, focus-visible ring) | `senior-frontend`, `ui-ux-pro-max` | S | **Complete** |
| T-135 | Settings Appearance section: theme 3-way + accent swatch grid in `SettingsModal` + `SettingsPage` | `senior-frontend`, `ui-ux-pro-max` | M | **Complete** |
| T-136 | Identity + audit: `DESIGN_IDENTITY.md` §2/§17 update, hardcoded-literal audit (`labels.ts`, `Avatar`, `reset.css`, `main.tsx`), gates green | `code-reviewer`, `frontend-design` | S | **Complete** (+`--color-wash` sweep, `dark:` custom-variant, `--color-text-on-primary`, dark-slab fixes) |
| T-137 | Verification: 9 viewports × light/dark × 2 accents, no overflow, contrast check, vitest theme-resolve tests | `code-reviewer` | S | **Complete** (1440+390 verified live, 0 errors, contrast AA, `accents.test.ts` 5/5) |

Dependencies: `T-132 → T-133 → (T-134 ∥ T-135) → T-136 → T-137`. Merge to `dev` only with user confirmation.

## Phase 17 — Background Presets per Mode (Option A) — **Complete**

Approved 2026-10-02, built on `feature/theme-accent` (theme workstream). Curated bases only — luminance stays in-lane per mode so text contrast can't break. Dark: Obsidian/Midnight/Forest/Plum. Light: Paper/Sky/Sand/Mint.

| Ticket | Title | Skill | Effort | Status |
|--------|-------|-------|--------|--------|
| T-138 | Tokens + model + hook: `[data-bg]` blocks, `bgDark`/`bgLight` in `AppSettings`, `backgrounds.ts`, `useTheme()` + pre-paint apply | `senior-frontend` | S | **Complete** |
| T-139 | Appearance "Background" row (current-mode presets, reuses swatch styles) + `backgrounds.test.ts` sync guard | `senior-frontend` | S | **Complete** |
| T-140 | Verification: computed bg per preset × mode, screenshots, gates | `code-reviewer` | S | **Complete** (8/8 presets resolve, dark/forest + picker screenshots, 0 errors) |

## Phase 18 — Type Overhaul (Manrope + Inter-tnum + Anek Bangla, self-hosted) — **Complete**

Plan approved 2026-10-02 (full scope, Manrope headings, Anek Bangla, mono kept for chrome). Branch `feature/theme-accent`.

| Ticket | Title | Skill | Effort | Status |
|--------|-------|-------|--------|--------|
| T-141 | Font supply: fontsource variable packages (drop dead Geist + Google @import), retoken display/body, `.amount` utility | `senior-frontend` | M | **Complete** (19 woff2 bundled) |
| T-142 | Money off mono: ~20 files amount rules → Inter tabular; mono kept for sub/snapshotTime/text-mono + JB Mono still self-hosted | `senior-frontend` | M | **Complete** |
| T-143 | Identity docs: DESIGN_IDENTITY (§1/§2/§3/§5/§17) + DESIGN.md type tables | `skill-creator` | S | **Complete** |
| T-144 | Verification: bn-BD/৳ fallback, table alignment, bundle weight, offline (no googleapis) | `code-reviewer` | S | **Complete** (bn digits+৳ render aligned, Inter `zero` N/A in Chrome → dropped, 560KB fonts w/ unicode-range lazy subsets, 0 CDN refs) |

## Phase 19 — Online Sync via Google Drive (Path 1) — **Complete — user-verified on the released app (2026-11-02)**

Plan: `docs/plans/ONLINE_SYNC_PLAN.md`. Branch `feature/online-sync-drive` off `dev`.
Google login → auto-sync of `money_flows.db` to the user's Drive `appDataFolder`.
Mobile-save → desktop-boot sees it. The 4 guards in plan §3 block merge if violated.

| Ticket | Title | Skill | Effort | Status |
|--------|-------|-------|--------|--------|
| T-145 | `GoogleAuth.ts` — GIS loader, token client, cache/refresh, sign-in/out | `senior-frontend` | M | **Complete** (memory-only token, IDB email+expiry, silent refresh w/ 60s skew, 7/7 tests) |
| T-146 | `CloudSync.ts` — appDataFolder upload/download/hash/conflict-copy I/O | `senior-backend` | M | **Complete** (upsert DB+sidecar, metadata-only hash, verified download, 9/9 tests, never throws) |
| T-147 | Wire `_maybeCloudSync` into `flush()` + `pagehide` + boot-pull rule | `senior-backend` | M | **Complete** (fire-and-forget sink, hidden-tab force, 8s boot-pull, `decideSyncAction` matrix 6/6, `getCloudStatus()`, build green) |
| T-148 | Settings → Backup: sign-in row, status, Sync now, disconnect | `senior-frontend` | M | **Complete** (`CloudSyncSection` + `CloudStatus` on port + `syncNow()`; follow-up: app-owned Client ID baked in at build time — pure Sign in with Google, no paste) |
| T-149 | Open-tab remote check + "New data available" prompt | `senior-frontend` | S | **Complete** (`checkRemoteUpdate`/`applyRemoteUpdate` on port, `CloudUpdatePrompt` in AppLayout, visible-tab poll + refocus check) |
| T-150 | Conflict-copy UX (snapshot slot + keep-mine/keep-remote choice) | `senior-frontend` | M | **Complete** (`resolveConflict` on port+service, conflict dialog in `CloudUpdatePrompt`, remote stashed as restore point either way) |
| T-151 | Verification: gates, E2E, offline/corrupt-remote tests, docs | `code-reviewer` | M | **Complete** (typecheck+lint+build green, unit 70/70, e2e `15-cloud-sync` 2/2 mocked, SECURITY/TAD/CHANGELOG updated, no bump per plan) |
| T-152 | `reconcileAfterSignIn` + empty-detect + auto-pull (deterministic sync) | `senior-backend` | M | **Complete** (shared reconcile, `_isLocalEmpty`, `effectiveHasLocal`, `_importVerifiedRemote` refactor, 28/28 db tests) |
| T-153 | Wizard entry gate (Sign in vs Guest) + conflict dialog reword | `senior-frontend` | M | **Complete** (step-0 gate, downloaded→dashboard, Settings reconcile+reload, Override/Download copy, e2e 13+15 green) |

### T-145 - GoogleAuth.ts — GIS loader, token client, cache/refresh, sign-in/out
**Skill:** `senior-frontend`
**Effort:** M
**File(s):** `src/infrastructure/database/GoogleAuth.ts` (new, ≤300 LOC), `src/infrastructure/database/__tests__/GoogleAuth.test.ts` (new)
**Content:**
1. Lazy-load `https://accounts.google.com/gsi/client` once (script tag, promise memo — same init-memo pattern as storage layer); no npm dep.
2. OAuth2 token client with minimal scope `https://www.googleapis.com/auth/drive.appdata`; `requestAccessToken()` on sign-in, silent refresh via `expires_in` timestamp (refresh proactively 60s before expiry, no per-flush roundtrip).
3. Token kept in memory; persist only account email + expiry in IndexedDB (mirror `FolderSync` handle-store pattern) — never localStorage, never logged.
4. `signIn()`, `signOut()` (revoke + clear), `getValidToken(): Promise<string | null>` (null when signed out/expired-unrefreshable), `getAccountEmail()`.
5. Unit tests with mocked `google.accounts.oauth2`: expiry refresh path, sign-out clears, no-token returns null.
**Acceptance:** sign-in returns a usable token, expired token refreshes without UI, sign-out revokes + clears, tests green.

### T-146 - CloudSync.ts — appDataFolder upload/download/hash/conflict-copy I/O
**Skill:** `senior-backend`
**Effort:** M
**File(s):** `src/infrastructure/database/CloudSync.ts` (new, ≤300 LOC), `src/infrastructure/database/__tests__/CloudSync.test.ts` (new)
**Content:**
1. `sync(data, hash)` — multipart upload of `moneyflows.db` + `moneyflows.db.sha256` sidecar to `appDataFolder` (create-or-update by filename query); all errors swallowed to caller-safe result type (never throw — mirror `FolderSync.sync`).
2. `remoteHash(): Promise<string | null>` — metadata-only: read sidecar content (bytes, not full DB); null when never synced / signed out / offline.
3. `download(): Promise<{ data, hash } | null>` — fetch DB bytes, recompute `digestHex`, return null on mismatch (Guard 3) instead of throwing.
4. `downloadToSnapshotSlot()` helper for conflict copies (T-150): returns verified bytes for the service to stash via existing snapshot ring.
5. Tests with mocked `fetch`: upload called with sidecar, hash-mismatch download → null, offline → null, never throws.
**Acceptance:** round-trip upload→hash→download verifies; corrupt remote is skipped silently; no thrown errors on any path; tests green.

### T-147 - Wire _maybeCloudSync into flush() + pagehide + boot-pull rule
**Skill:** `senior-backend`
**Effort:** M
**File(s):** `src/infrastructure/database/SQLiteDatabaseService.ts`, `src/infrastructure/database/storage/index.ts` (if needed)
**Content:**
1. Run `impact({ target: "flush", direction: "upstream" })` first; keep blast radius to storage surfaces.
2. Add `_maybeCloudSync(data)` mirroring `_maybeFolderSync` (own cooldown constant, `void … .catch(() => {})`, Guard 1) + `lastCloudSyncTime`/`lastCloudSyncAt` fields; call from `flush()` next to snapshot/folder-sync lines.
3. `pagehide`/`visibilitychange` path also triggers cloud sync attempt (save → close phone syncs in seconds).
4. Boot-pull in `init()` after local load + migrate: if signed in and local empty/fresh → import verified remote (mirrors OPFS migration rule, Guard 2); if local dirty/loaded → skip pull (upload wins on next flush).
5. Expose `getCloudStatus()` (signedIn, email, lastSyncAt, lastError) for Settings/health UI.
**Acceptance:** existing gates green; save → background upload fires (cooldown-gated); fresh-device boot imports remote; dirty local never overwritten; `detect_changes()` shows storage-only blast radius.

### T-148 - Settings → Backup: sign-in row, status, Sync now, disconnect
**Skill:** `senior-frontend`
**Effort:** M
**File(s):** `src/presentation/screens/SettingsPage.tsx` (Backup section), `src/core/domain/AppSettings.ts` (`cloudEmail`, `cloudLastSyncAt` deep-fill defaults), `src/presentation/stores/useSettingsStore.ts`, `docs/plans/ONLINE_SYNC_PLAN.md §4` copy for empty-state
**Content:**
1. "Connect Google Drive" row (empty-state carries the 3-step console setup from plan §4); signed-in shows account email + last-sync time + storage-health warning hookup on revoke/failure.
2. "Sync now" button (manual `_maybeCloudSync` bypass-cooldown once) + "Disconnect" (signOut + clear email, local data untouched).
3. `DESIGN_IDENTITY.md §17` checklist for new rows; no `style={{}}`, no hardcoded strings outside labels constants.
**Acceptance:** sign-in/out round-trip updates UI; Sync now uploads within seconds; disconnect leaves local data intact; design checklist passes.

### T-149 - Open-tab remote check + "New data available" prompt
**Skill:** `senior-frontend`
**Effort:** S
**File(s):** `src/infrastructure/database/SQLiteDatabaseService.ts` (poll hook) or new `useCloudPoll.ts`, existing toast/modal primitives
**Content:**
1. While signed in and app visible: hash-only `remoteHash()` poll on the sync cooldown; full download only when hash differs from last-synced.
2. On newer remote + clean local: show "New data available — Refresh" prompt (existing Modal/toast); on Refresh, verified download replaces in-memory DB + store rehydration path already used by restore-points.
3. Dirty local → skip prompt entirely (upload wins; conflict path belongs to T-150).
**Acceptance:** phone-save → open desktop tab prompts within one cooldown; Refresh shows the new row; dirty desktop never prompts.

### T-150 - Conflict-copy UX (snapshot slot + keep-mine/keep-remote choice)
**Skill:** `senior-frontend`
**Effort:** M
**File(s):** snapshot ring потребителя + existing restore/Modal primitives, `CloudSync.downloadToSnapshotSlot` consumer
**Content:**
1. Trigger: remote hash differs AND local dirty at pull/poll time (Guard 4) — never auto-overwrite either side.
2. Stash verified remote bytes into the snapshot ring (newest slot path, hash-carrying `SnapshotRecord`) so the remote side is recoverable as a restore point.
3. Choice dialog: "Keep mine (upload)" vs "Keep other device (load remote)" — plain language, both options safe; after choice, sync timestamps reset so no prompt loop.
**Acceptance:** forced-conflict fixture → dialog appears, both choices leave a recoverable state, no data silently dropped.

### T-151 - Verification: gates, E2E, offline/corrupt-remote tests, docs
**Skill:** `code-reviewer`
**Effort:** M
**File(s):** `e2e/`, `docs/SECURITY.md`, `docs/TAD.md`, `CHANGELOG.md`, `docs/VERSIONING.md` checklist
**Content:**
1. Full gates: typecheck + `lint --max-warnings 0` + vitest + build green; `detect_changes()` reviewed (storage + settings only); Guards 1–4 each have a failing-without-guard test.
2. E2E with mocked Google/Drive endpoints (no real OAuth in CI): sign-in → save → "uploaded" assertion; offline boot with stale token → app boots local, health row warns.
3. Docs: `SECURITY.md` (token storage, minimal scope, revocation), `TAD.md §2.2` (cloud sink), `CHANGELOG.md [Unreleased]` Added entry; paste `VERSIONING.md §4` checklist (bump happens at release, not here).
**Acceptance:** all gates green, E2E pass, docs updated, phase ready for user-confirmed merge to `dev`.

### T-152 - reconcileAfterSignIn + empty-detect + auto-pull (deterministic sync)
**Skill:** `senior-backend`
**Effort:** M
**File(s):** `src/infrastructure/database/SQLiteDatabaseService.ts`, `src/core/ports/IDatabaseService.ts` (`CloudReconcile` type), `src/infrastructure/database/__tests__/` decision tests
**Content:**
1. `_isLocalEmpty()`: zero rows across members/accounts/transactions (COUNT(*), reconcile-time only — never on the hot path).
2. `reconcileAfterSignIn(): Promise<'downloaded'|'uploaded'|'idle'|'choice'|'signed-out'>` — single shared entry used by wizard gate, Settings sign-in, and boot: token null → `signed-out`; empty local + remote → verified download+import → `downloaded`; local data + no remote → upload → `uploaded`; same hash → `idle` (adopt meta); both differ → stash + flag → `choice`.
3. `_maybeCloudSync`: treat local as fresh (`hasLocal:false`) when empty AND never synced — fresh-device auto-pull, no dialog. Previously-synced-but-emptied stays `conflict` (deliberate-wipe ambiguity).
4. Unit-test the new branches via `decideSyncAction` matrix + reconcile decision coverage where sql.js-free; gates green.
**Acceptance:** wipe-then-sign-in downloads silently; guest-with-data signs in and uploads silently; genuine both-sides case still flags `choice`; no auto-overwrite anywhere.

### T-153 - Wizard entry gate (Sign in vs Guest) + conflict dialog reword
**Skill:** `senior-frontend`
**Effort:** M
**File(s):** `src/presentation/screens/SetupWizard.tsx`, `src/presentation/components/settings/CloudSyncSection.tsx` (call reconcile post-sign-in), `src/presentation/components/CloudUpdatePrompt.tsx` (button copy), `e2e/flows/13-wizard.spec.ts` (keep green)**Content:**
1. Wizard step 0 (configured builds only): **Sign in with Google** + **Continue as guest** replace Get Started. Sign-in → `reconcileAfterSignIn()` → `downloaded` skips to dashboard (data present), else continue to step 1. Guest → step 1 unchanged. Keep "Welcome" copy so `13-wizard` stays green; unconfigured builds keep the current step 0.
2. Settings sign-in calls the same reconcile: `downloaded` → reload (restore-flow pattern); `choice` → status message (dialog follows via existing poll).
3. Conflict dialog buttons reworded to user language: **Override cloud** (keep mine) / **Download cloud data** (use theirs).
4. `DESIGN_IDENTITY.md §17` checklist for touched UI; typecheck + scoped lint + build + e2e `13-wizard` + `15-cloud-sync` green.
**Acceptance:** fresh user picks a path in one tap; no dialog except genuine both-sides case; wizard e2e untouched-green.

## Phase 20 — Sync UX Polish (user-approved improvements) — **Complete**

Branch `google_signin_backup`. Sequential tickets, one commit each. All UI passes `DESIGN_IDENTITY.md §17`.

| Ticket | Title | Skill | Effort | Status |
|--------|-------|-------|--------|--------|
| T-154 | Sign-in progress UX (staged status + progress, no dead screen) | `senior-frontend` | S | **Complete** (google→syncing stages + ProgressBar in Settings + wizard, buttons disabled, stay-on-screen copy) |
| T-155 | Setup dropdowns → modal picker pattern (account type + member) | `senior-frontend` | M | **Complete** (trigger + overlay pickers per §9, token-only CSS, zero native selects left, e2e 13 green) |
| T-156 | Responsive auto-sync (30s cooldown, every mutation syncs) | `senior-backend` | S | **Complete** (`CLOUD_SYNC_COOLDOWN_MS` 120s→30s; flush path unchanged — hash-skipped, fire-and-forget, hidden-tab force) |
| T-157 | Header sync indicator beside bell | `senior-frontend` | M | **Complete** (`useCloudIndicator` cheap poll, desktop + mobile instances, guests see nothing, tap → Settings) |
| T-158 | Sidebar user profile (photo/name/email, profile scope) | `senior-frontend` | M | **Complete** (profile scope, persisted name/photo, footer photo+name+email, Family footer for guests, build green) |
| T-159 | Day-long sessions: persisted token + silent refresh, popup only on explicit taps | `senior-backend` | M | **Complete** (root cause: refresh used `prompt:''`; silent is `prompt:'none'`; token persisted+hydrated, interactive split, 10/10 tests) |
| T-160 | Cloud download resilience: newest-wins, dedupe, heal, taxonomy + diagnostics | `senior-backend` | M | **Complete** (newest-first reads, upsert dedupes, stale-sidecar/orphan/adopt heal, remote-corrupt taxonomy + replace-cloud escape, diagnostics row, 38/38 db tests) |
| T-161 | Splash boot progress + skip redundant cloud check | `senior-frontend` | M | **Complete** (BootProgress threading, staged splash bar, 60s boot-pull skip, e2e green) |
| T-162 | Upload write-verify + retry (no torn pairs) | `senior-backend` | S | **Complete** (sidecar read-back + one retry, stateful e2e mocks proving verify round trip) |
| T-163 | Deferred cloud retry when cooldown skips a flush | `senior-backend` | S | **Complete** (single one-shot timer at window expiry, re-flushes through guarded path, pure helper 4/4 tests) |
| T-164 | Wizard/Settings sign-in button follows sync stage | `senior-frontend` | S | **Complete** (busy copy advances google→syncing in step with the bar, both flows) |
| T-165 | ProgressBar freeze fix (updates after first paint) | `senior-frontend` | S | **Complete** (visibility ref; every percent applies once visible; 0.6s glide already in CSS) |
| T-166 | Animated water-flow fill on all progress bars | `senior-frontend` | S | **Complete** (diagonal flow overlay on gradient, leading shimmer kept, reduced-motion guard, GPU-cheap) |
| T-167 | Sync progress completes (100% beat, no abrupt vanish) | `senior-frontend` | S | **Complete** (done stage 100% + Synced ✓ held 1.2s on success; failures still clear to error text) |
| T-168 | Splash bar shows only on slow boots (600ms gate) | `senior-frontend` | S | **Complete** (bar gated on boot exceeding 600ms; throttled probe shows stages; fast boots clean) |
| T-169 | Informed conflict dialog (side-by-side data comparison) | `senior-frontend` | M | **Complete** (pure summaries + SQL wrapper, bytes held + preview API, cards with amounts, Keep-this-device/Download-cloud-data, 97/97 tests) |
| T-170 | Informed update prompt (what-changed preview on pull) | `senior-frontend` | M | **Complete** (verified-download preview, no import/state change, Cloud-first cards, Later/Refresh kept, 97/97) |
| T-171 | No-change boot writes nothing (conditional recalc) | `senior-backend` | M | **Complete** (pure compute+diff, update-only-stale + flush-only-if-changed, 104/104 tests) |
| T-172 | Header sync button triggers Sync-now on tap | `senior-frontend` | S | **Complete** (tap = immediate syncNow, guests keep deep link, start/end lifecycle events, re-entrancy guard) |
| T-173 | Circular sync animation on header button (all syncs) | `senior-frontend` | M | **Complete** (ring spin on any sync incl. background auto-sync, full-ring check flash on clean end, dot refresh, reduced-motion guard) |
| T-174 | Persistent synced tick + outer ring on header button | `senior-frontend` | S | **Complete** (centered tick badge when synced, tap flashes tick even idle, cloud-centered with orbiting outer arc) |
| T-175 | Spinner geometry: small cloud + true outer orbit ring | `senior-frontend` | S | **Complete** (62% centered cloud, r=10.5 arc outside it, rotation proven by differing screenshot frames) |
| T-176 | In-app Privacy + Terms pages (`/privacy`, `/terms`) | `senior-frontend` | S | **Complete** (shared LegalDoc screen, guard-exempt routes, About links, e2e 18 green) |

### T-174 - Persistent synced tick + outer ring on header button
**Skill:** `senior-frontend`
**Effort:** S
**File(s):** `src/presentation/components/Header.tsx`, `Header.module.css`
**Content:**
1. Idle-synced state shows a persistent tick: cloud icon with a centered green check badge (nothing-left-to-sync at a glance); never-synced keeps the gray dot, warn keeps the amber dot.
2. Tap with nothing to sync flashes the completion tick (tap handler flashes on clean status even when no network sync ran).
3. Spinner redrawn: cloud stays centered, the rotating arc moves to the OUTER ring (r=10) around it; done flash unchanged (full outer ring + check).
4. Full gates green.
**Acceptance:** synced idle always shows the tick; tap-when-idle flashes it; spinning ring visibly orbits outside the cloud.

### T-171 - No-change boot writes nothing (conditional recalc)
**Skill:** `senior-backend`
**Effort:** M
**File(s):** `src/infrastructure/database/computeBalances.ts` (new) + `__tests__/computeBalances.test.ts`, `SQLiteDatabaseService.recalculateBalances()`
**Content:**
1. Root cause (confirmed in code): `recalculateBalances()` runs every boot and blanket-rewrites all account rows with fresh `updated_at` + `flush()` — hash changes with zero user edits → phantom uploads/downloads/conflicts.
2. Extract pure `computeBalances()` + `diffBalances()` (mirror `applyBalanceChange` branching exactly, deterministic replay order); service UPDATEs only differing rows (stamping only those) and flushes only when something changed.
3. Behavior-identical: same replay order, same per-type math, opening balances already exist as transactions; stale balances still self-correct.
4. Unit tests (pure, no wasm): per-type math, unknown-type ignore, diff empty on identical, stale-row detection. Full gates green.
**Acceptance:** second consecutive boot with no edits produces byte-identical DB (no phantom sync); genuinely stale balances still repair.

### T-170 - Informed update prompt (what-changed preview on pull)
**Skill:** `senior-frontend`
**Effort:** M
**File(s):** `src/infrastructure/database/SQLiteDatabaseService.ts` (`getUpdatePreview()`), `src/core/ports/IDatabaseService.ts`, `src/presentation/components/CloudUpdatePrompt.tsx`
**Content:**
1. User report: the "New data available" prompt says something arrived but not what — same blind choice as the old conflict dialog.
2. Service `getUpdatePreview(): Promise<ConflictPreview | null>` — verified `download()` (no import, no state change) + local `extractSide` + `remoteInfo` saved-time; null on any failure → current text fallback.
3. Modal renders the shared `SideCard` pair (Cloud first — it's the news — then This device) with counts + latest-3 amounts; buttons stay Later/Refresh.
4. No new network shape (one verified download, already fetched again on Refresh); full gates green; e2e skipped (30s poll seam, same as T-169 note).
**Acceptance:** phone-save → desktop prompt names the new transactions with amounts; fallback text unchanged when preview unavailable.

### T-168 - Splash bar shows only on slow boots (600ms gate)
**Skill:** `senior-frontend`
**Effort:** S
**File(s):** `src/presentation/components/SplashScreen.tsx`
**Content:**
1. Finding (probed): the bar always rendered — but local boots finish in ~200ms, so it flashed past perception; the user never saw it. A loader that flashes on fast boots is a distraction, not information.
2. Gate the narration on boot actually taking time: show the progress block only while `!ready` after 600ms. Slow boots (throttled probe: bar + stage text verified) narrate every stage; fast boots stay clean.
3. Typing animation, fade flow, and watchdog untouched. Full gates green.
**Acceptance:** fast boot = no bar flash; 8x-throttled boot = bar with stage labels visible.

### T-167 - Sync progress completes (100% beat, no abrupt vanish)
**Skill:** `senior-frontend`
**Effort:** S
**File(s):** `src/presentation/components/settings/CloudSyncSection.tsx`
**Content:**
1. Root cause: stages topped out at 75% (`google` 35 / `syncing` 75) and the bar unmounted the moment work finished — stuck-then-vanished.
2. Add a `done` stage (100%, `Synced ✓`): on Sync-now success hold it ~1.2s before releasing buttons; same after sign-in reconcile (non-reload path). Failure path keeps current behavior (clear + error line).
3. Full gates green.
**Acceptance:** every successful sync visibly sweeps to full before the bar leaves; failures still surface text immediately.

### T-160 - Cloud download resilience: newest-wins, dedupe, heal, taxonomy + diagnostics
**Skill:** `senior-backend`
**Effort:** M
**File(s):** `src/infrastructure/database/CloudSync.ts`, `__tests__/CloudSync.test.ts`, `src/infrastructure/database/SQLiteDatabaseService.ts`, `src/core/ports/IDatabaseService.ts`, `src/presentation/components/settings/CloudSyncSection.tsx`, `e2e/flows/15-cloud-sync.spec.ts`
**Content:**
1. Root cause of live "download failed" loop: sidecar readable but DB bytes mismatch — classic interrupted upload (tab closed/suspended between the DB and sidecar writes). Retries can never succeed.
2. `CloudSync`: `listFiles()` newest-first (`orderBy=modifiedTime desc`); all reads use newest; `upsert` deletes older same-name dupes after success. New primitives: `downloadBytes()`, `writeHash()`, `deleteFile()` — all never-throw.
3. Service `_healRemoteAttempt()`: stale sidecar (remote bytes == local hash) → rewrite sidecar → synced; orphan sidecar (no DB file) → clean + treat remote as empty; valid-DB bytes + empty local → adopt + heal sidecar (`recovered`); foreign bytes + local data → `remote-corrupt` (touch nothing).
4. Taxonomy in status: `not-found`/`unreadable`/`remote-corrupt` with distinct UI copy; `remoteInfo()` diagnostics row (file count, modified time); `overwriteRemote()` explicit user escape hatch for corrupt (warned button).
5. Tests: newest-wins, dedupe deletes, stale-sidecar heal, orphan cleanup, adopt-valid, corrupt-preserved, taxonomy mapping; e2e dupe-file fixture green; full gates.
**Acceptance:** interrupted-upload remotes self-heal on next sync; genuine corruption is named, never silently overwritten, and escapable by explicit user choice.

### T-159 - Day-long sessions: persisted token + silent refresh, popup only on explicit taps
**Skill:** `senior-backend`
**Effort:** M
**File(s):** `src/infrastructure/database/GoogleAuth.ts`, `__tests__/GoogleAuth.test.ts`, `src/presentation/components/settings/CloudSyncSection.tsx`, `docs/SECURITY.md`
**Content:**
1. Root cause: refresh used `prompt: ''` (default = popup). Silent mechanism is `prompt: 'none'` — succeeds without UI while the Google session lives, errors quietly otherwise.
2. Persist `{token, expiresAtMs}` in the IDB auth record (same-origin, cleared on sign-out); hydrate memory on load.
3. `getValidToken()`: memory-valid → return; IDB-valid → adopt + return; else silent `prompt:'none'` attempt → persist + return, or null. Never throws, never shows UI. Background callers unchanged.
4. New `refreshInteractive()` (popup) for explicit taps only; Sync-now handler: cached/silent first, interactive fallback.
5. Tests: hydration across instances with zero GIS calls, silent uses `prompt:'none'`, expiry-with-dead-session → null, sign-out clears token. Docs: SECURITY token note updated.
**Acceptance:** active user sees zero popups for days across reloads; long-idle or wiped storage → single re-sign-in.

### T-154 - Sign-in progress UX (staged status + progress, no dead screen)
**Skill:** `senior-frontend`
**Effort:** S
**File(s):** `src/presentation/components/settings/CloudSyncSection.tsx`, `src/presentation/screens/SetupWizard.tsx`
**Content:**
1. Staged busy copy in both sign-in flows: `Opening Google…` (popup) → `Syncing your data…` (reconcile/upload running) → done/error. Never leave a static label while background work runs.
2. Show the existing `ProgressBar` (indeterminate) under the button while busy; disable Connect/Sign-in + Sync-now buttons to prevent double taps; keep the user on screen (no navigation until resolve).
3. Errors keep the staged copy pattern: popup-cancelled vs network vs expired-session each get their plain-language line (reuse `ERROR_COPY`).
**Acceptance:** throttled-network sign-in visibly progresses through both stages; no dead screen; double-tap safe.

### T-155 - Setup dropdowns → modal picker pattern (account type + member)
**Skill:** `senior-frontend`
**Effort:** M
**File(s):** `src/presentation/screens/SetupWizard.tsx`, `src/presentation/screens/SetupWizard.module.css`
**Content:**
1. Per `DESIGN_IDENTITY.md §9` (native select deprecated), replace both native `<select>` in the wizard money step (account type, member) with trigger buttons opening `pickerOverlay`/`pickerModal` option lists mirroring `transactionForm/extraPickers.tsx` (header + close + option rows + active = primary gradient).
2. New CSS uses tokens only (`--space-*`, `--color-*`, `--radius-*`); no hex, no literal spacing, no `style={{}}`.
3. Member list derives from step-1 names (live, not stale); account type rows reuse `ACCOUNT_TYPE_OPTIONS` + remaining `ACCOUNT_TYPES` fallback (preserve current option set exactly).
4. `DESIGN_IDENTITY.md §17` checklist; e2e `13-wizard` stays green.
**Acceptance:** wizard dropdowns visually match app pickers; same options, same values saved; no native select remains in the wizard.

### T-156 - Responsive auto-sync (30s cooldown, every mutation syncs)
**Skill:** `senior-backend`
**Effort:** S
**File(s):** `src/presentation/constants/config.ts` (`CLOUD_SYNC_COOLDOWN_MS`), `docs/plans/ONLINE_SYNC_PLAN.md` (cooldown note), unit assertion
**Content:**
1. Lower `CLOUD_SYNC_COOLDOWN_MS` `120_000 → 30_000`: every mutation already funnels through `flush()` → `_maybeCloudSync` (hash-skipped when unchanged, fire-and-forget, hidden-tab force) — the only change is responsiveness. No new network shape, no battery concern (unchanged data = zero bytes).
2. Keep Sync-now as force-bypass; keep snapshot/folder cooldowns untouched.
3. Assert the constant + idle-skip behavior in the existing CloudSync/service tests if cheap; full gates green.
**Acceptance:** save → background upload starts within ~30s (or instantly on tab-hide); unchanged flushes upload nothing; quota/battery unchanged.

### T-157 - Header sync indicator beside bell
**Skill:** `senior-frontend`
**Effort:** M
**File(s):** `src/presentation/components/Header.tsx`, `Header.module.css`, new `useCloudIndicator` hook or reuse `getCloudStatus()` poll
**Content:**
1. New status button directly beside `notifBtn`: states from `getCloudStatus()` — synced (green dot + check), never-synced (subtle gray), error/conflict (warning) — with `title` text; hidden entirely for guests (no sign-in = no change for them).
2. Poll on mount + route change (cheap IDB read; no export/hash in the poll path), plus refresh after mutations? Minimum: mount + 30s interval aligned with sync cooldown + visibility refocus.
3. Tap → navigate `/settings` (gear precedent); `aria-label` set; `DESIGN_IDENTITY.md §17` checklist.
**Acceptance:** signed-in users always see live sync state in the header; guests see zero change; tap lands in Settings.

### T-158 - Sidebar user profile (photo/name/email, profile scope)
**Skill:** `senior-frontend`
**Effort:** M
**File(s):** `src/infrastructure/database/GoogleAuth.ts` (profile scope + name/photo), `src/core/ports/IDatabaseService.ts` (`CloudStatus` extension), `src/App.tsx` (footer props), `src/presentation/components/Sidebar.tsx` (avatar img), `docs/SECURITY.md` (scope note)
**Content:**
1. Add `profile` to GIS scopes (name + picture need it; `drive.appdata` already requires verification for public rollout, so no new verification class). Persist `{name, photo}` alongside email in the IDB auth record (never the token); expose via `getCloudStatus()`.
2. Sidebar footer when signed in: Google photo avatar + display name + email (fallback: initial-letter avatar + email when photo/name absent). Signed out: current Family footer unchanged.
3. `App.tsx` feeds footer props from a mount + route-change status refresh (same cheap pattern as T-157); update `SECURITY.md` scope line.
**Acceptance:** sign-in → sidebar shows photo/name/email; sign-out → Family footer back; no photo URL ever logged.

### T-161 - Splash boot progress + skip redundant cloud check
**Skill:** `senior-frontend`
**Effort:** M
**File(s):** `src/infrastructure/database/getDatabase.ts`, `SQLiteDatabaseService.init()`, `src/main.tsx`, `src/presentation/components/SplashScreen.tsx`, `src/presentation/constants/config.ts`
**Content:**
1. Thread an optional progress callback through `initDatabase(progress)` → `db.init(progress)`: engine 15% → local data 40% → ready-local 65% → cloud check 75% → done 90%, with plain-language labels. Main-thread cost zero (calls only).
2. Skip `_cloudBootPull` network entirely when persisted meta is fresh (`Date.now() - meta.at < CLOUD_BOOT_SKIP_MS = 60s`) — covers reload-right-after-sync, the exact reported wait. Memory-only timestamps don't survive reload, so the persisted meta is the source.
3. SplashScreen shows `ProgressBar` + stage label under the version while booting; typing animation untouched; watchdog untouched.
**Acceptance:** post-sync reload boots with visible stages and usually skips cloud entirely; cold boot narrates engine → data → cloud.

### T-162 - Upload write-verify + retry (no torn pairs)
**Skill:** `senior-backend`
**Effort:** S
**File(s):** `src/infrastructure/database/CloudSync.ts` (`sync()`), `__tests__/CloudSync.test.ts`, `e2e/flows/15-cloud-sync.spec.ts` (stateful mocks)
**Content:**
1. After both upserts, read back the sidecar and compare: mismatch → re-run the pair once → still bad returns false (status surfaces, background retries, heal remains backstop). One extra metadata GET per successful sync; unchanged-data flushes still upload nothing.
2. Update e2e Drive mocks to be stateful (created files persist in list results) since verify now reads back.
3. Unit tests: verify-pass uploads once; torn write triggers exactly one re-upload then reports false; never throws.
**Acceptance:** killing the tab mid-upload can no longer leave a permanently torn pair unnoticed — the next sync either completes or reports.

### T-163 - Deferred cloud retry when cooldown skips a flush
**Skill:** `senior-backend`
**Effort:** S
**File(s):** `src/infrastructure/database/SQLiteDatabaseService.ts`, `src/infrastructure/database/CloudSync.ts` (pure helper), `__tests__/CloudSync.test.ts`
**Content:**
1. Root cause: a flush skipped by `CLOUD_SYNC_COOLDOWN_MS` schedules nothing — a lone quick second save waits indefinitely for the next mutation/tab-hide.
2. On cooldown-skip, schedule one one-shot retry at cooldown expiry (single pending timer; cleared on the next real attempt). Retry calls `flush()` so it re-exports fresh bytes and flows through the normal guarded path.
3. Pure `cloudRetryDelayMs(nowMs, lastSyncMs, cooldownMs, timerPending)` helper with unit tests (pending→null, fresh skip→full window, mid-window→remainder).
4. Full gates green.
**Acceptance:** save twice within 30s → second save uploads at cooldown expiry with zero further interaction; single timer only; sign-out/disconnect unaffected (token-gated path returns silently).

### T-164 - Wizard/Settings sign-in button follows sync stage
**Skill:** `senior-frontend`
**Effort:** S
**File(s):** `src/presentation/screens/SetupWizard.tsx`, `src/presentation/components/settings/CloudSyncSection.tsx`
**Content:**
1. Busy button copy advances with the stage instead of freezing on the first label: wizard `Opening Google…` → `Completing sign-in…`; Settings `Connecting…` → `Syncing…`. The staged ProgressBar below already advances — button and bar must agree.
2. No navigation until resolve (already true); buttons stay disabled while busy (already true).
**Acceptance:** throttled sign-in shows the button text change in step with the bar.

### T-165 - ProgressBar freeze fix (updates after first paint)
**Skill:** `senior-frontend`
**Effort:** S
**File(s):** `src/presentation/components/ProgressBar.tsx`
**Content:**
1. Root cause: the IntersectionObserver disconnects after its first trigger, so later `percent` changes never reach state — the splash bar froze at 5% while boot continued (reported as "never completes before the app loads").
2. Track visibility in a ref: once visible, apply every `percent` change directly (rAF); observer only gates the initial paint. Existing 0.6s width transition makes updates glide.
3. Full gates green (shared component — import-modal progress benefits too).
**Acceptance:** splash bar visibly sweeps 5→100 across boot stages instead of freezing.

### T-166 - Animated water-flow fill on all progress bars
**Skill:** `senior-frontend`
**Effort:** S
**File(s):** `src/presentation/components/ProgressBar.module.css`
**Content:**
1. Fill gets a moving diagonal-stripe overlay (water-flow feel) via `repeating-linear-gradient` + `background-position` animation, composited over the existing gradient; keep the leading-edge shimmer.
2. Token-only values; `prefers-reduced-motion: reduce` disables the motion (Header precedent); GPU-cheap (background-position only).
3. `DESIGN_IDENTITY.md §17` motion rules check.
**Acceptance:** every app progress bar shows continuous flow while busy; still with zero motion when reduced-motion is set.

### T-169 - Informed conflict dialog (side-by-side data comparison)
**Skill:** `senior-frontend`
**Effort:** M
**File(s):** `src/infrastructure/database/cloudDiff.ts` (new) + `__tests__/cloudDiff.test.ts`, `SQLiteDatabaseService.ts` (hold bytes + `getConflictPreview()`), `src/core/ports/IDatabaseService.ts`, `src/presentation/components/CloudUpdatePrompt.tsx`
**Content:**
1. User decisions: cards show full latest-3 (description + signed amount + date) with counts + timestamps; buttons **Keep this device** / **Download cloud data**.
2. Pure `summarizeRows()` over row arrays (counts, latest-3, last-change) — unit-tested with stubs, no wasm in tests. Thin SQL wrapper opens remote bytes in a second in-memory handle (`COUNT(*)`, latest by date, `MAX(updated_at)`); corrupt bytes → null → plain-dialog fallback.
3. Service holds conflict remote bytes in memory + `remoteSavedAt`, exposes `getConflictPreview()`; cleared on resolve/sign-out. Dialog renders two stacked cards; same Modal; `DESIGN_IDENTITY.md §17` checklist.
4. Full gates + e2e diverged fixture (cards render with correct counts).
**Acceptance:** both-sides-diverged shows what/where is newer with amounts; choice is informed; fallback dialog unchanged when preview unavailable.

### T-172 - Header sync button triggers Sync-now on tap
**Skill:** `senior-frontend`
**Effort:** S
**File(s):** `src/presentation/components/Header.tsx`, `src/infrastructure/database/SQLiteDatabaseService.ts` (lifecycle events)
**Content:**
1. Tap = immediate `syncNow()` (force path, same as Settings button) — no Settings trip. Guests (signed out) keep the old deep-link into Settings Backup as an invitation to sign in.
2. Service dispatches `moneyflows:sync-start` / `moneyflows:sync-end` window events around real network sync activity only (post idle-check in `_maybeCloudSync`) — background auto-syncs included, cooldown-skips excluded. Never throws, zero UI coupling.
3. Full gates green.
**Acceptance:** signed-in tap syncs within seconds from the header; guest tap opens Settings Backup; no event fires when there is nothing to sync.

### T-173 - Circular sync animation on header button (all syncs)
**Skill:** `senior-frontend`
**Effort:** M
**File(s):** `src/presentation/components/Header.tsx`, `Header.module.css`, `src/presentation/hooks/useCloudIndicator.ts` (or new hook state)
**Content:**
1. Button states: idle (cloud icon + status dot, as today) → syncing (rotating ring arc) → done (full ring + check flash ~1.2s, then idle) / warn on error. Driven by the T-172 lifecycle events + fresh `getCloudStatus()` on end — honest states only, no fake percentages.
2. Both desktop and mobile instances; `prefers-reduced-motion` guard; token-only CSS; `DESIGN_IDENTITY.md §17` checklist.
3. Full gates green.
**Acceptance:** add a transaction → ring spins without any tap; tap → spins → completes; error → warn state; guests see nothing.

### T-174 - Tag overview sorting (card grid)
**Skill:** `senior-frontend`
**Effort:** S
**File(s):** `src/presentation/screens/TagLedgerScreen.tsx`, `TagLedgerScreen.module.css`
**Content:**
1. Overview page `/tags` renders the card grid hard-locked to "most transactions first" (`tagCounts` sort). Add a sort state (`most` default / `az` / `za`) and the same pill group the detail ledger already uses (`sortPills`/`sortPill`/`sortPillActive`), rendered under the create row when there is more than one tag.
2. Alpha sorts use plain `localeCompare` (repo precedent, LoansScreen `'alpha'`, GroupsListScreen) with count-desc tie-break; count ties keep existing order.
3. `feat:` commit → MINOR bump 2.0.1 → 2.1.0 per VERSIONING.md §2→§3 (package.json + whatsNew.ts + CHANGELOG + AGENTS) in the release commit.
**Acceptance:** /tags cards can be ordered alphabetically both ways; default stays most-used; no visual drift (tokens only, pill pattern reused); gates green.

### T-180 - Group ledger shows each transaction's account and both sides of an internal movement
**Skill:** `senior-frontend`, `ui-ux-pro-max`, `code-reviewer`
**Effort:** M
**File(s):** `src/presentation/utils/groupLedgerLegs.ts` (new) + `__tests__/groupLedgerLegs.test.ts`, `src/presentation/screens/GroupLedgerScreen.tsx` + `.module.css`, `src/presentation/components/LedgerTable.tsx` + `.module.css`, `e2e/helpers/seed-tiny.ts`, `e2e/flows/07-groups.spec.ts`
**Content:**
1. Every displayed transaction carries the full `source → destination` account route; desktop gets an opt-in `showAccount` column beside Balance and mobile gets a muted second line. Other `LedgerTable` callers keep their exact column set.
2. A transaction with two account effects (`balanceEffects`) whose source AND destination are both in the group is shown twice — a debit leg out of one account and a credit leg into the other. Both legs keep the transaction id and share its unchanged group running balance; the walk stays at transaction level so pagination/search/totals are untouched.
3. The same leg expansion and Account column go into the PDF statement. Unit tests cover internal/external transfers, all loan types, income/expense and deleted accounts; e2e seeds a group with DBBL + Cash and asserts the two rows on desktop and mobile.
4. `feat:` → MINOR bump at release (v2.4.4 → v2.5.0) per VERSIONING.md §2→§3.
**Acceptance:** opening a group shows which account every entry belongs to; the seeded internal "ATM Cash" transfer appears as one debit and one credit row with `DBBL → Cash` on each, the group total unchanged, and either row opens the same transaction detail; full gates green.

### T-181 - Header bell shows backup and restore-point problems
**Skill:** `senior-frontend`
**Effort:** M
**File(s):** `src/presentation/hooks/useBackupAlerts.ts` (new) + `__tests__/useBackupAlerts.test.ts`, `src/presentation/components/BackupAlertsPanel.tsx` + `.module.css` (new), `Header.tsx` + `.module.css`, `settings/sections/useBackupState.ts`, `src/presentation/constants/config.ts`, `e2e/backup-alerts.spec.ts` (new)
**Content:**
1. One read-only hook derives the bell state from the signals the Backup & Storage card already shows: browser support, folder chosen, folder permission, folder files, restore points, last save failure, integrity scan. Cloud sync is excluded — it has its own header glyph. Each read is isolated so one failure hides nothing.
2. The bell gets a warn/info dot with an honest summary in `title`/`aria-label`; clicking it opens a Modal (BottomSheet under 768px) listing each issue with plain-language detail and an "Open Backup settings" deep link to `?tab=backup`.
3. The Settings backup handlers announce `moneyflows:backup-status` so the bell updates immediately after choosing, re-authorizing or stopping a folder; a 60s poll plus route change/tab focus cover everything else.
4. `feat:` → MINOR bump at release per VERSIONING.md §2→§3.
**Acceptance:** with no folder and no restore points the bell shows a dot and the panel names both problems; picking a folder clears the folder warnings without a reload; a healthy setup shows no dot; full gates green (typecheck, lint 0 warnings, build, unit, Playwright, `detect_changes`).

### T-177 - "Open in Ledger" reveals and highlights the exact transaction
**Skill:** `senior-frontend`, `code-reviewer`
**Effort:** M
**File(s):** `src/presentation/modals/TransactionDetailModal.tsx`, `src/presentation/screens/memberProfile/useMemberData.ts`, `src/presentation/screens/MemberProfile.tsx`, `src/presentation/screens/memberProfile/LedgerSection.tsx`, `src/presentation/components/LedgerTable.tsx`, `src/presentation/hooks/useLedgerFocus.ts` (new), `src/presentation/utils/ledgerFocus.ts` (new) + `__tests__/ledgerFocus.test.ts`, `src/presentation/constants/config.ts`, `src/presentation/styles/click-anims.css`, `e2e/ledger-focus.spec.ts` (new)
**Content:**
1. Append `?tx=<id>` to the member-ledger URL opened from the transaction detail modal (desktop footer + mobile sheet share one handler).
2. On arrival, reset the ledger's search/type/tag filters and sort to defaults, expand `displayLimit` until the target is the bottom row, then scroll it into view and flash it for ~2.5s (token-only CSS, reduced-motion guard). Consume the URL param so a second click re-triggers.
3. Add an opt-in `focusedRowId` to `LedgerTable` and the matching mobile row marker; all other callers stay unchanged. Unit-test the reveal-index math; e2e covers an older transaction on desktop and mobile.
4. `feat:` → MINOR bump at release per `VERSIONING.md` §2→§3.
**Acceptance:** clicking "Open in Ledger" on an old transaction lands on that account's ledger with the row rendered at the bottom, scrolled into view and highlighted; the highlight fades and a repeat click re-triggers it; full gates green.

### T-178 - Show tags in transaction details and Description columns
**Skill:** `senior-frontend`, `ui-ux-pro-max`, `code-reviewer`
**Effort:** M
**File(s):** `src/core/domain/tags.ts` (new) + `__tests__/tags.test.ts`, `src/presentation/components/TagChips.tsx` + `.module.css` (new), `LedgerTable.tsx`, `TransactionDetailModal.tsx`, `useMemberData.ts`, `LedgerSection.tsx`, `GroupLedgerScreen.tsx`, `LoanDetailView.tsx`, `TagLedgerScreen.tsx`, `OtherLedgerDetail.tsx`, `reports/domain/types.ts`, `reports/application/MemberReportService.ts`, `reports/application/memberReportSections.ts`, `ReportSections.tsx`, `e2e/helpers/seed-tiny.ts`, `e2e/transaction-tags.spec.ts` (new)
**Content:**
1. Read `metadata.tags` defensively through one shared pure helper in `core/domain` (tag records can carry none, one, or many). Shared `TagChips` component renders token-only pills with hover/focus/active states; a click stops propagation so the row's own detail handler never fires, and the detail modal closes before navigating.
2. Opt-in `tags` on `LedgerRow`; render chips inside the Description cell of every `LedgerTable` caller and in each phone-specific row/table. Desktop and phone detail chrome share one content block, so both show a labeled Tags field.
3. Extend `MemberReportRow` with optional tags from transaction/entry metadata so report Description cells match; PDF and CSV output unchanged.
4. `feat:` → MINOR bump at release per `VERSIONING.md` §2→§3.
**Acceptance:** tagged transactions show every tag in details and in the Description column on all registers and phones; tapping a chip opens `/tags/:tag` without opening transaction details; untagged records show nothing; no overflow at 390px or 1280px; full gates green.

### T-179 - Tag ledger PDF export
**Skill:** `senior-frontend`, `ui-ux-pro-max`, `code-reviewer`
**Effort:** S
**File(s):** `src/presentation/screens/TagLedgerScreen.tsx` + `.module.css`, `src/presentation/screens/tagLedger/tagPdfExport.ts` (new) + `__tests__/tagPdfExport.test.ts`, `e2e/tag-export.spec.ts` (new), `e2e/helpers/seed-tiny.ts` (opt-in second tagged row)
**Content:**
1. Add a "Download PDF" action to `/tags/:tag` in the header row, matching the Group / Other Ledger / Member export vocabulary (SVG icon, token-only CSS, hover/focus/active/disabled states). On phones it becomes an icon-only 44x44 target; no inline styles.
2. Export the rows the reader sees: every transaction carrying the tag, narrowed by the search box and in the chosen sort order (same rule as the Group Ledger export). Columns: Date, Type, Description (account route on a second line, ASCII arrows), Member, Debit, Credit — no running balance, because a tag spans accounts. Header shows the tag, count, period and Total In / Total Out.
3. Keep the row-building logic in a pure helper with unit tests; cover the download on desktop, phone and after a search narrowing in Playwright.
4. `feat:` → MINOR bump at release per `VERSIONING.md` §2→§3.
**Acceptance:** the tag ledger offers a working Download PDF button on desktop and phone, the file is a valid PDF named after the tag, its rows match the on-screen search/sort and its debit/credit columns agree with the register; no horizontal overflow at 390px or 1280px; full gates green.

### T-182 - Inline calculator in money fields
**Skill:** `senior-frontend`
**Effort:** M
**File(s):** `src/core/domain/calculator.ts` (new) + `__tests__/calculator.test.ts`, `src/presentation/hooks/useAmountCalculator.ts` (new), `src/presentation/components/CalculationHint.tsx` + `.module.css` (new), `src/presentation/constants/config.ts`, `FormField.tsx`, `TransactionFormModal.tsx`, `transactionForm/formFields.tsx`, `TransactionEditModal.tsx`, `AddAccountModal.tsx`, other-ledger `AddEntryModal.tsx` / `CreateLedgerModal.tsx` / `RenameLedgerModal.tsx`, `SetupWizard.tsx`, `e2e/calculator.spec.ts` (new)
**Content:**
1. Typing `=` as the first character of a money field switches it to expression mode (`+ - * /`, brackets, decimals, normal precedence). A hand-written parser in `core/domain` returns null for incomplete, malformed or divide-by-zero expressions — no `eval`. The shared `parseAmountInput` save-path parser is left untouched; saves receive a resolved numeric string from `resolveAmountInput`.
2. One shared hook shows a non-destructive `= 10` chip after a 500ms pause, or "Finish the calculation" for an invalid expression. The field text stays the expression, so typing an operator after a preview extends it (`=5+4+1+`). Leaving the field (blur/Enter) commits the result as the field's value; invalid text is left for existing validation to reject.
3. Wire every money field: new/edit transaction, add account initial balance, other-ledger entries and opening balances, setup starting balance. Settings number fields are explicitly out of scope. `inputMode` switches to the full keyboard in expression mode for phone entry.
4. `feat:` → MINOR bump at release per `VERSIONING.md` §2→§3.
**Acceptance:** `=5+4+1` previews `= 10` after a pause, typing `+` continues the expression, and blur/Enter commits `10` which is the number actually saved; `=8/0` and `=5+` never produce a value; ordinary number typing is unchanged; full gates green (typecheck, lint 0 warnings, build, unit, Playwright, `detect_changes`).

### T-183 - Full-journey behavioral e2e flows
**Skill:** `code-reviewer`
**Effort:** M
**File(s):** new e2e spec(s) under `e2e/flows/`; `docs/TICKETS.md`, `session_log.md`. No app code unless a journey exposes a defect.
**Content:**
1. Four complete user journeys from a clean seeded database: (a) inline calculator `=5+4+1` → save an expense → account ledger balance and PDF agree with the committed `10`; (b) edit a transaction's amount → confirm the balance updates → delete → confirm it reverses → restore from Recycle Bin → confirm the original balance returns; (c) transfer between two accounts → both account balances show the correct out/in legs and the family total is unchanged; (d) create a restore point → change data → restore the older point → the old data comes back.
2. Reuse the existing tiny-DB fixture and the suite's dedicated port 3001 / single worker; keep the seed byte-identical for all other specs (opt-in flags only).
3. If a journey exposes a real defect, log it in `docs/BUGS.md` first (§3.11), then ask the user for the fix approach (§3.10) — do not fix in the same breath.
4. Test-only work: no version bump; run the full Playwright suite plus typecheck/lint/build and `detect_changes` before committing.
**Acceptance:** the four journeys pass on a cold seeded app and assert real stored values (balances, restored rows, PDF text), the full existing suite stays green, and no app behaviour or version changed.

### T-184 - Focused accessibility pass on core flows
**Skill:** `ui-ux-pro-max`, `code-reviewer`
**Effort:** M
**File(s):** scoped UI components/CSS modules as defects are found; a new small e2e a11y guard; `docs/BUGS.md`, `docs/TICKETS.md`, `session_log.md`. No new dependency (axe-core explicitly declined for this pass).
**Content:**
1. Audit the main flows only — dashboard, member profile + ledger, transaction wizard and its detail/edit/delete modals, settings, recycle bin — at 1440px and 390px, in dark and light themes and across the background presets.
2. Check keyboard-only reachability and tab order, visible `focus-visible` rings, names for icon-only buttons, real label associations for form fields, Escape/outside-click dismissal, 44x44 phone touch targets, `prefers-reduced-motion`, and 4.5:1 text contrast. Reuse `DESIGN_IDENTITY.md` §17 and token-only CSS; no new library.
3. Log every real defect in `docs/BUGS.md` before fixing it (§3.11), then fix it with existing tokens/components (approach already approved as A). Add a small Playwright guard for the concrete checks; keep the existing suite green.
4. No version bump in this batch; any release decision (PATCH for a11y polish) is separate.
**Batch note (2026-12-05):** Batch A is merged to `dev` (`e2e/accessibility-basics.spec.ts`); batch B is done on `feature/a11y-batch-b-focus` with `e2e/accessibility-batch-b.spec.ts`. All twelve bugs (BUG-66…BUG-77) are fixed: focus trap, 44px targets, contrast and reduced motion included. No open bugs from this workstream.
**Acceptance:** every checked flow is keyboard-usable with visible focus and named controls, contrast/touch-target/reduced-motion findings are resolved or documented, defects have BUGS.md entries, the new guard plus the full suite pass, and typecheck/lint/build/`detect_changes` are green.

### T-185 - Ledger PDF export period picker
**Skill:** `frontend-design`, `ui-ux-pro-max`, `senior-frontend`
**Effort:** M
**File(s):** `src/presentation/utils/exportRange.ts` (+ tests), `src/presentation/components/ExportRangeSheet.tsx` (+ CSS), `src/presentation/hooks/useExportRange.tsx`, `src/presentation/screens/MemberProfile.tsx`, `src/presentation/screens/memberProfile/{LedgerSection,pdfExport}.tsx/.ts`, `src/presentation/screens/{GroupLedgerScreen,TagLedgerScreen}.tsx`, `src/presentation/screens/tagLedger/tagPdfExport.ts`, `src/otherLedgers/presentation/screens/OtherLedgerDetail.tsx`, `src/otherLedgers/presentation/otherLedgerPdfData.ts` (+ tests), `e2e/export-range.spec.ts`, the two existing specs that clicked Download PDF directly.
**Content:**
1. Add one shared calendar-period resolver — All time / This month / Last 3 months (current + previous two from the 1st) / This year / Custom From–To — with inclusive YYYY-MM-DD bounds, an inverted-range guard and a filename suffix. Reuse the member report's vocabulary; do not touch the loan ledger's existing date filter or the report screen.
2. Add one picker (desktop modal, phone bottom sheet) opened by the Download PDF button on the member, group, tag and other-ledger ledgers. Presets are chips; Custom shows From/To `DatePicker` fields; Cancel/Download close the picker. The ledger on screen is unchanged. Follow `DESIGN_IDENTITY.md` §17: token-only CSS, focus ring, 44px phone targets, Esc/outside-click dismissal, and no `<label>` wrapper around `DatePicker` (BUG-51).
3. Apply the chosen range on top of each ledger's current search/type filters. Re-anchor balances at the range start: member and group use current balance minus the exported net change; other ledgers use the last stored balance before the range start and walk the exported entries oldest→newest through one pure helper. Tag exports have no balance column. Totals and the PDF's Period line cover only exported rows.
4. Unit-test the resolver and the other-ledger balance walk; add desktop/phone e2e coverage for the chooser, custom ranges, filenames and PDF contents. Update the two existing specs that assumed the button downloaded immediately.
**Batch note (2026-12-05):** implemented on `feature/export-range-filter` off `dev`. Loan detail and the member report keep their own date filters; no version bump until release (a user-visible feature → MINOR at release per `VERSIONING.md` §2).
**Acceptance:** all four ledgers open the picker, chosen presets and custom ranges change which rows are in the PDF without changing the on-screen ledger, All time keeps the old filenames and content, balances/totals agree with the range, and typecheck/lint/build/unit/full Playwright/`detect_changes` are green.

## Following Phase
Candidates after cleanup: Other Ledgers V2 (dual-post, already spec'd), Supabase sync groundwork, budgets/goals expansion, CSV export.

## Ticket Template (use for all new work)

```markdown
### T-<id> - <title>
**Skill:** <primary skill(s)>
**Effort:** S | M | L | XL
**File(s):** <paths>
**Content:**
1. …numbered, concrete steps…
**Acceptance:** <observable, testable outcome>
```

Rules: bite-sized & atomic · one logical change per commit · run typecheck/lint/test/build before done · `detect_changes()` before commit for code tickets.
