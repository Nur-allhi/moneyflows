# MoneyFlows — Bug Tracker

Living queue of known issues. Maintained per the BUG TRACKING PROTOCOL (AGENTS.md §3.11).

## Ordering rules (maintain this file exactly so)

1. `open` and `in-progress` bugs always sort above `fixed` and `wontfix`.
2. Within the same status, sort by severity: `critical` → `high` → `medium` → `low`.
3. Within the same status + severity, sort by found date, oldest first.
4. `fixed`/`wontfix` entries stay at the bottom as history, in the same severity/date order.

## Entry template

```markdown
## BUG-<sequential-id>: <short title>

- **Status:** open | in-progress | fixed | wontfix
- **Severity:** critical | high | medium | low
- **Found:** YYYY-MM-DD (during: <what surfaced it>)
- **Location:** <file(s)/component/route affected>
- **Description:** What's wrong; observed vs. expected behavior.
- **Root Cause:** (unknown until diagnosed)
- **Fix Approach:** (only after user confirms the approach)
- **Resolved:** YYYY-MM-DD — commit/PR reference
```

---

## BUG-66: Transaction wizard has no dialog semantics or Escape
- **Status:** fixed
- **Severity:** high
- **Found:** 2026-12-04 (during: T-184 accessibility audit)
- **Location:** `src/presentation/modals/transactionForm/layout.tsx:28-64`, `TransactionFormModal.tsx`, `states.tsx`
- **Description:** The wizard renders plain `<div>`s: `getByRole('dialog', { name: 'New Transaction' })` finds nothing, Escape does not close it, and background content stays reachable. Expected: a labelled modal dialog that closes on Escape and moves/returns focus.
- **Root Cause:** No `role="dialog"`, `aria-modal`, `aria-label`, Escape handler, or focus management on the wizard layouts.
- **Fix Approach:** Dialog role/labels added to the wizard layouts and Escape wired to close; focus trap remains BUG-68.
- **Resolved:** 2026-12-04 — fixed on `feature/accessibility-checks` (T-184 batch A); released in v2.10.1.

## BUG-67: Enter inside the wizard body submits instead of activating the focused control
- **Status:** fixed
- **Severity:** high
- **Found:** 2026-12-04 (during: T-184 accessibility audit)
- **Location:** `src/presentation/modals/transactionForm/layout.tsx:39,54`
- **Description:** Any Enter press in the form body calls `handleSubmit()`; focusing the Expense tab and pressing Enter does not switch tabs. Expected: Enter activates the focused control, and only the submit button (or amount field) submits.
- **Root Cause:** A blanket `onKeyDown` on both layout wrappers intercepts Enter before the target control.
- **Fix Approach:** Removed the blanket Enter-to-submit handler on both form wrappers; native control activation restored.
- **Resolved:** 2026-12-04 — fixed on `feature/accessibility-checks` (T-184 batch A); released in v2.10.1.

## BUG-68: Shared Modal and BottomSheet do not trap or restore focus
- **Status:** fixed
- **Severity:** high
- **Found:** 2026-12-04 (during: T-184 runtime + code audit)
- **Location:** `src/presentation/components/Modal.tsx:36-75`, `BottomSheet.tsx:14-40`
- **Description:** After opening an overlay, repeated Tab moves focus into the page behind it; 15/15 Tab presses left the open wizard overlay. Closing can leave focus on a detached element. Expected: focus starts inside, stays inside until closed, then returns to the trigger.
- **Root Cause:** Components declare `role="dialog"`/`aria-modal` but implement no focus trap, initial focus, or focus restore.
- **Fix Approach:** New useFocusTrap hook used by Modal, BottomSheet and the wizard: focus starts inside, Tab/Shift+Tab stays inside, and focus returns to the trigger on close.
- **Resolved:** 2026-12-05 — fixed on `feature/a11y-batch-b-focus` (T-184 batch B); released in v2.10.1.

## BUG-69: Form labels are spans with no association to their inputs
- **Status:** fixed
- **Severity:** high
- **Found:** 2026-12-04 (during: T-184 accessibility audit)
- **Location:** `src/presentation/components/FormField.tsx:14-20`, `TransactionEditModal.tsx:181-199`, `transactionForm/formFields.tsx:99,166`, `components/ui/date-picker.tsx:53-62`
- **Description:** Visible labels (`Amount`, `Description`, `Date`) are `<span>`s; `getByRole('textbox', { name: 'Description' })` finds nothing and the edit modal's description has no placeholder at all. Placeholders become the only accessible name. Expected: each field has a real label association.
- **Root Cause:** `FormField` renders the label as a span with no `htmlFor`/`id` and no `aria-label`.
- **Fix Approach:** FormInput/FormTextarea/FormSelect/AmountInput and the date field now expose aria-label; placeholder text kept in the name so existing locators still work.
- **Resolved:** 2026-12-04 — fixed on `feature/accessibility-checks` (T-184 batch A); released in v2.10.1.

## BUG-70: Ledger rows, account cards and clickable divs are not keyboard-operable
- **Status:** fixed
- **Severity:** high
- **Found:** 2026-12-04 (during: T-184 accessibility audit)
- **Location:** `src/presentation/components/LedgerTable.tsx:147-153,187-194`, `AccountCard.tsx:33-40`, `screens/dashboard/panels.tsx:78,97,117`, `memberProfile/LedgerSection.tsx:285`
- **Description:** These rows/cards are `role="button"` with `tabIndex=0` but have no `onKeyDown`, so Enter/Space never opens transaction details; several dashboard rows have no role or tab stop at all. Expected: keyboard users can open the same details a click opens.
- **Root Cause:** Click-only handlers; keyboard path omitted.
- **Fix Approach:** Enter/Space handlers added to LedgerTable rows, AccountCard, dashboard tx/account/loan rows and the phone ledger rows.
- **Resolved:** 2026-12-04 — fixed on `feature/accessibility-checks` (T-184 batch A); released in v2.10.1.

## BUG-71: `role="button"` disclosures handle Enter only and lack `aria-expanded`
- **Status:** fixed
- **Severity:** medium
- **Found:** 2026-12-04 (during: T-184 accessibility audit)
- **Location:** `screens/dashboard/panels.tsx:69`, `memberProfile/AccountsSection.tsx:37,71`, `modals/SelectAccountModal.tsx:31-47`
- **Description:** Space does nothing on these toggles and assistive tech cannot tell whether they are open. Expected: Enter and Space both toggle, with `aria-expanded` reflecting state.
- **Root Cause:** `onKeyDown` checks only `Enter`; no ARIA state.
- **Fix Approach:** Space support plus aria-expanded on disclosures and aria-pressed on the All Accounts option.
- **Resolved:** 2026-12-04 — fixed on `feature/accessibility-checks` (T-184 batch A); released in v2.10.1.

## BUG-72: Icon-only close and date-picker buttons have no accessible name
- **Status:** fixed
- **Severity:** medium
- **Found:** 2026-12-04 (during: T-184 accessibility audit)
- **Location:** `transactionForm/pickers.tsx:40,146,192`, `extraPickers.tsx:20,50`, `components/ui/date-picker.tsx:63-65`
- **Description:** Picker close buttons and the calendar trigger are icon-only with no `aria-label`/`title`. Expected: every icon-only control announces its purpose (e.g. "Close", "Choose date").
- **Root Cause:** Lucide SVG buttons rendered without a name.
- **Fix Approach:** aria-label="Close" on picker close buttons and "Choose date" on the calendar trigger.
- **Resolved:** 2026-12-04 — fixed on `feature/accessibility-checks` (T-184 batch A); released in v2.10.1.

## BUG-73: Settings fields and Primary Member picker are unnamed or under-specified
- **Status:** fixed
- **Severity:** medium
- **Found:** 2026-12-04 (during: T-184 accessibility audit)
- **Location:** `settings/sections/MoneyRegionFields.tsx:27-43`, `LimitsFields.tsx:28-47`, `MemberPicker.tsx:32-41`
- **Description:** Currency/locale inputs are named only by placeholder; the two number inputs have neither label nor placeholder; the Primary Member trigger has no `aria-label`, `aria-haspopup` or `aria-expanded`, and its nested dialog has no `aria-modal`/Escape.
- **Root Cause:** `<label>` elements are siblings with no `htmlFor`, and the custom picker lacks dialog semantics.
- **Fix Approach:** aria-label on settings inputs; Primary Member trigger gains aria-label/haspopup/expanded and its dialog gains aria-modal plus Escape.
- **Resolved:** 2026-12-04 — fixed on `feature/accessibility-checks` (T-184 batch A); released in v2.10.1.

## BUG-74: Weak state semantics in Recycle Bin, global search and filter pills
- **Status:** fixed
- **Severity:** medium
- **Found:** 2026-12-04 (during: T-184 accessibility audit)
- **Location:** `components/RecycleRow.tsx:53,56`, `screens/RecycleBin.tsx:146-157`, `Header.tsx:305-328`, `memberProfile/LedgerSection.tsx:262`, `SegmentedTabs.tsx:21-31`
- **Description:** Every recycle row's "Restore"/"Delete permanently" button has the same name; the search input is not a combobox; recycle tabs and mobile filter pills have no `aria-pressed`/`role="tab"`; tabs have no `aria-controls` or arrow-key handling.
- **Root Cause:** Visual-only state and generic names; missing ARIA attributes.
- **Fix Approach:** Recycle rows name the item in each action, the search input is a combobox, tabs/pills report aria-pressed, and SegmentedTabs supports Left/Right arrows.
- **Resolved:** 2026-12-04 — fixed on `feature/accessibility-checks` (T-184 batch A); released in v2.10.1.

---

## BUG-75: Several phone controls are smaller than a 44x44 touch target
- **Status:** fixed
- **Severity:** medium
- **Found:** 2026-12-04 (during: T-184 runtime audit at 390px)
- **Location:** `Header.module.css:509-617` (40x40 icons), `Modal.module.css:56-58`, `TransactionFormModal.module.css:61-63,659-693`, `RecycleRow.module.css:88-90`, `MemberProfile.module.css:1090-1493`, `MobileLedger.module.css:37-42`
- **Description:** Runtime measurement found 40x40 header buttons (Search, Settings, theme, cloud sync); CSS review finds more 22–36px controls. Expected: at least 44x44 (or an equivalent hit area) on phones.
- **Root Cause:** Fixed icon-button sizes below the touch-target minimum.
- **Fix Approach:** Phone-only media queries give header/wizard/modal/recycle/ledger icon controls a 44x44 hit area and pill/select controls a 44px min-height; desktop visuals unchanged.
- **Resolved:** 2026-12-05 — fixed on `feature/a11y-batch-b-focus` (T-184 batch B); released in v2.10.1.

## BUG-76: Text contrast below 4.5:1 in the dark dashboard and some accents
- **Status:** fixed
- **Severity:** medium
- **Found:** 2026-12-04 (during: T-184 runtime contrast measurement)
- **Location:** `screens/dashboard/sections.tsx` (`.txMonth`), `styles/tokens.css:103-117,147-165`
- **Description:** The dashboard month labels measure 3.56–3.85:1 in dark mode (oklch 0.6 grey). Static review also flags `--color-text-on-primary` on coral/pink/teal and `--color-primary` used as text on light paper for some accents. Expected: 4.5:1 for normal text in every theme/accent.
- **Root Cause:** Grey/accent token choices on their actual surfaces.
- **Fix Approach:** Root --color-text-on-primary switched to dark text; new --color-accent-text darkens accents for text on light paper while hues stay the same; txMonth uses the high-contrast text token.
- **Resolved:** 2026-12-05 — fixed on `feature/a11y-batch-b-focus` (T-184 batch B); released in v2.10.1.

## BUG-77: Reduced-motion guards missing from several animated components
- **Status:** fixed
- **Severity:** low
- **Found:** 2026-12-04 (during: T-184 accessibility audit)
- **Location:** `Modal.module.css:10-26`, `BottomSheet.module.css:16-34`, `SegmentedTabs.module.css:50-58`, `GlobalSearch.module.css`, `MobileLedger.module.css`, `PageTransition.module.css`, `Dashboard.module.css`, `MemberProfile.module.css`, `SetupWizard.module.css`, `glassmorphism.css`, `App.module.css`
- **Description:** These CSS files define animations without a `prefers-reduced-motion: reduce` fallback. Expected: motion is disabled or reduced when the OS requests it.
- **Root Cause:** Guards were added to 13 files but not these.
- **Fix Approach:** One global prefers-reduced-motion guard in reset.css disables animation/transition/scroll motion for all components, including future ones.
- **Resolved:** 2026-12-05 — fixed on `feature/a11y-batch-b-focus` (T-184 batch B); released in v2.10.1.

## BUG-78: Desktop header search is not horizontally centered
- **Status:** fixed
- **Severity:** low
- **Found:** 2026-12-05 (during: page feedback at 1864x949 on `/member/:id?account=...`)
- **Location:** `src/presentation/components/Header.module.css:27-49` (`.searchWrap`), `Header.tsx:295-357`, `e2e/search.smoke.spec.ts`
- **Description:** On desktop the global search input sat left of the header's center — measured center x≈493 against a header center x≈1045 at 1864px — while the date and control buttons occupied the far right. Expected: the search field is centered horizontally in the header regardless of how wide the breadcrumb or right-hand controls are.
- **Root Cause:** `.searchWrap` was a flex item with `flex: 1; max-width: 400px` flowing immediately after the non-shrinking `.left`, while `.right` used `margin-left: auto`; its position therefore depended on the widths of the neighbouring groups rather than the header center.
- **Fix Approach:** User chose absolute centering (§3.10): at ≥1400px the search wrap is absolutely centered in the header (`left: 50%`, `translateX(-50%)`, 400px wide); below 1400px the original flex flow is kept because a 400px centered box would overlap the date/controls. A Playwright guard at 1864px asserts the two centers match within 2px.
- **Resolved:** 2026-12-05 — fixed on `dev`, released in v2.10.1 (CSS + e2e guard).

## BUG-79: Export period modal footer buttons are right-aligned and flush to the bottom
- **Status:** fixed
- **Severity:** low
- **Found:** 2026-12-05 (during: page feedback on `/member/94cb0e09-...`, viewport 1864×949)
- **Location:** `src/presentation/components/ExportRangeSheet.module.css` (`.footer`)
- **Description:** In the T-185 export period picker the Cancel / Download PDF buttons sat at the right and hugged the bottom of the dialog. Expected: both buttons centred horizontally with clear space below them.
- **Root Cause:** `ExportRangeSheet.module.css` used `justify-content: flex-end` with only a top margin, so the pair was pushed right and the dialog's bottom padding was the only breathing room.
- **Fix Approach:** User explicitly requested centred buttons with bottom margin. `.footer` is now `justify-content: center` with `margin-bottom`; `.footer .cancelBtn` / `.footer .downloadBtn` opt out of Modal's broad `.footer button { flex: 1 }` with `flex: 0 0 auto` so the pair stays compact. The phone breakpoint keeps the same specificity and stretches both buttons to share the sheet width.
- **Resolved:** 2026-12-05 — fixed on `dev` (`9b6083a`), released in v2.11.0 (guard: `e2e/export-range.spec.ts` "the footer buttons are centred with space below them")

---

## BUG-65: Tag ledger shows the wrong member for a transaction

- **Status:** fixed
- **Severity:** medium
- **Found:** 2026-11-26 (during: user review after T-179 added the tag-ledger PDF export)
- **Location:** `src/presentation/screens/TagLedgerScreen.tsx` (`memberName` lookup and `LedgerRow.member`), the phone-specific tag table, and `src/presentation/screens/tagLedger/tagPdfExport.ts` (PDF Member column, if the same lookup is at fault)
- **Description:** In the tag ledger (`/tags/:tag`), a transaction made on Namira's Brac Bank account shows a different member in the Member column. Expected: Member = **Namira** and Account = **Brac Bank** for that row — the member who owns the account the money moved through.
- **Root Cause:** the tag ledger resolves the column with `members.find(m => m.id === tx.memberId)`, but `tx.memberId` is the **recording (primary) member**, not the account owner: `src/presentation/modals/transactionForm/useSubmit.ts:61` stamps every new transaction with `settings.primaryMemberId` (falling back to the first member), regardless of which member owns the selected account. The register already picks the displayed account from `sourceAccount`/`destAccount` by transaction type, but never uses that account to resolve the member, so the two columns disagree.
- **Fix Approach:** **A (user's call §3.10):** display-only. Resolve each tag-ledger row's Member from the owner (`accounts[].memberId`) of the same account used for its Account column, through one shared pure resolver used by both the screen and the PDF export; fall back to the recorded member where an account has no owner. No data migration, no other ledger touched. Rejected: stamping `tx.memberId` with the account owner at write time + data migration (wide blast radius), showing both parties (changes the column's meaning).
- **Resolved:** 2026-11-26 — fixed on `feature/tag-ledger-pdf-export` in a follow-up `fix:` commit. A shared `createTagLedgerRowResolver` resolves Member from the owner of the account shown in each row and is used by both the screen and the PDF export; 5 resolver unit tests and a Playwright case asserting `Namira` / `Brac Bank` on screen and in the PDF were added. Full gates green.

---

## BUG-64: Tag chips sit flush against the Description text

- **Status:** fixed
- **Severity:** low
- **Found:** 2026-11-26 (during: user review of T-178 with a screenshot of a ledger row)
- **Location:** `src/presentation/components/TagChips.module.css` (`.group`)
- **Description:** In the Description column, a tag pill such as `#NNIS-03` is printed immediately after the description words (`National savings interest#NNIS-03`) with no breathing room. Expected: a visible gap between the description text and the first chip, matching the app's token-based spacing.
- **Root Cause:** the chip group only set an internal `gap` between chips; it had no leading margin, so it butted against the preceding text node in the Description cell.
- **Fix Approach:** user asked to fix immediately — add a token-based `margin-left` to the chip group, with a computed-style e2e assertion so it cannot silently disappear.
- **Resolved:** 2026-11-26 — fixed on `feature/transaction-tag-chips` in a follow-up `fix:` commit after T-178. The chip group now has `margin-left: var(--space-2)`; a computed-style e2e assertion and a 1280/390 screenshot in both themes confirm the gap.

---

## BUG-63: Backup alerts modal — action button stuck to the modal's right edge

- **Status:** fixed
- **Severity:** low
- **Found:** 2026-11-26 (during: user review of the T-181 header bell notification panel, with screenshot)
- **Location:** `src/presentation/components/BackupAlertsPanel.module.css` (`.footer`)
- **Description:** In the desktop "Backup alerts" modal, the "Open Backup settings" button sits flush against the right border (and too close to the bottom) instead of being inset like the other modal buttons. Expected: the same breathing room as the app's standard Modal footer.
- **Root Cause:** the panel passes its own `footer` element to `Modal`, which replaces `Modal.module.css`'s `.footer` (`padding: 0 24px 20px`) with the panel's own `.footer` that only set `display: flex` and `justify-content: flex-end` — no padding at all.
- **Fix Approach:** user asked to fix immediately — give the panel's `.footer` the same token-based padding as the standard Modal footer (`var(--space-6)` sides, `var(--space-5)` bottom) plus a small top gap. No behaviour change.
- **Resolved:** 2026-11-26 — fixed on `feature/backup-health-notifications` in a follow-up `fix:` commit after T-181. Verified by Playwright screenshot of the desktop modal: button inset on the right and bottom like the standard Modal footer.

---

## BUG-62: Group ledger — account route truncated on desktop and overflows in the PDF

- **Status:** fixed
- **Severity:** medium
- **Found:** 2026-11-25 (during: user review of the T-180 group ledger, with screenshots of the desktop table and the exported PDF)
- **Location:** `src/presentation/components/LedgerTable.module.css` (`.account` nowrap/ellipsis + the new `140px 84px 1fr 150px 120px 120px 120px` grid), `src/presentation/screens/GroupLedgerScreen.tsx` (`handleDownloadPdf` Account cell / `columnStyles[3]`), `src/presentation/screens/GroupLedgerScreen.module.css` (`.txAccount` nowrap/ellipsis)
- **Description:** After T-180 added the Account column, long account routes are not fully readable. Desktop shows `Standard Bank → Bagda...` / `Standard Bank → Easter...` with the tail replaced by an ellipsis. In the exported PDF the Account cell text collides with the Debit column (`Standard Bank → B` followed by a stray `C` before `79,500 BDT`) and long names such as `Standard Bank → B... Trading Corporation` wrap awkwardly. Expected: the whole route is visible on every surface without overlapping the money columns.
- **Root Cause:** `LedgerTable`'s shared `.account` cell is `white-space: nowrap; overflow: hidden; text-overflow: ellipsis` and the T-180 grid gives it only 150px; the mobile `.txAccount` repeats the same ellipsis rule. The PDF gives Account a fixed 38mm cell with no explicit break at the `→`, so a long route runs into the neighbouring Debit cell instead of wrapping cleanly.
- **Fix Approach:** **user's call (§3.10):** on screen, keep the compact one-line Account cell and its ellipsis, but expose the whole route through a native `title` tooltip on desktop and phone. In the PDF, drop the Account column entirely and place the route on a second line under Description, giving that column back the width the Account column used to take. The route is written with `->` there: jsPDF's built-in Helvetica (WinAnsi) cannot encode the `→` glyph and exported it as garbage characters.
- **Resolved:** 2026-11-25 — fixed on `feature/group-ledger-account-detail` (separate `fix:` commit after the T-180 feature commit). Verified by exporting the seeded group PDF and extracting its text: six columns, `DBBL -> Cash` under the description, no overlap; desktop/phone assertions cover the full-route tooltip.

---

## BUG-58: Tags ledger — 1100px cap + a hand-rolled table that does not match the other registers

- **Status:** fixed
- **Severity:** low
- **Found:** 2026-11-10 (during: v2.4.2 release wrap-up, user asked which screen `TagLedgerScreen` is)
- **Location:** `src/presentation/screens/TagLedgerScreen.module.css:3` (`.container { max-width: 1100px }`), `src/presentation/screens/TagLedgerScreen.tsx:334-356` (bespoke `<table className={styles.table}>`), `TagLedgerScreen.tsx:337` (inline `style={{ textAlign: 'right' }}`)
- **Description:** Two divergences from the other three ledger screens. (a) **Width:** the Tags page caps at 1100px while the Other Ledger detail, Group Ledger and Member Report are now 1240px, so switching between them shifts the content edge. (b) **Table vocabulary:** the tag ledger is a hand-rolled `<table width:100%>` with natural column widths and its own header/row padding, showing `Date | Member | Account | Description | Amount` — whereas the other registers render the shared `LedgerTable` (fixed `140px 84px 1fr 130px 130px 130px` grid, separate Debit/Credit money columns). Side effect: `:337` carries an inline `style={{ textAlign: 'right' }}` on the Amount header while the `.amt` class on `:149` already does exactly that — a `DESIGN_IDENTITY.md` §2 violation.
- **Root Cause:** the Tags screen predates the `LedgerTable` consolidation (it still uses the plain-`<table>` pattern from before the shared register component existed) and was never migrated, so it kept both the old container cap and the old markup.
- **Fix Approach:** **user's call — width + full conversion** to the shared `LedgerTable` (not just the width), so all four registers share one column vocabulary. `showBalance` will be **false** for this screen: a tag is a cross-account filter, so a running balance over the filtered subset would be a number that does not exist anywhere in the app.
- **Resolved:** 2026-11-10 — fixed on `dev`.
  - `.page` `max-width` **1100px → 1240px**; the hand-rolled `<table>` is now the shared `LedgerTable desktop showBalance={false} showMember`.
  - `LedgerTable` gained an **opt-in** `showMember` prop (`member?: string` on `LedgerRow`, new 7-column grid `140px 84px 1fr 140px 130px 130px 130px`). It defaults off and is additionally gated on `desktop`, so the other five callers render exactly the same columns as before — verified by re-measuring the member report (`140|84|496|130|130|130`, unchanged).
  - **The Member column appears only at ≥1280px** (`MEMBER_COL_QUERY` in `TagLedgerScreen`). A 7th track costs 140px, and at 1100–1279 the register needs that room for Description; below 1280 the tag page falls back to the 6-column layout the other registers use.
  - **Also fixed the real cause of the narrow-desktop clipping:** the `.noBalance` desktop grid parked **260px** on Account (left over from the space where Balance would sit), which squeezed Description to 71px and cut the money columns at 1100. It is now `140px 84px 1fr 130px 130px 130px`, matching its neighbours. No other screen uses that variant on desktop, so nothing else moved.
  - The inline `style={{ textAlign: 'right' }}` is gone: the mobile header uses `className={styles.amt}`.
  - **Phones keep the original scrollable `<table>`** (`Date | Member | Account | Description | Amount`). `LedgerTable`'s `.noBalance` mobile grid needs ~450px for Date+Type+Account+Debit+Credit and this page gives ~302px at 390, so converting mobile would have clipped the money columns — worse than a different table. Only the desktop register has to match.
  - Measured (Playwright, live dev server): `/tags/Travel` at **1920** → page 1240, table 1184, `Date|Type|Description|Member|Account|Debit|Credit`, cols `140|84|340|140|130|130|130`; at **1440** → page 1172, cols `140|84|272|140|130|130|130`; at **1280** → cols `140|84|112|140|130|130|130`; at **1279** → Member drops, cols `140|84|259|130|130|130`; at **1100** → `140|84|80|130|130|130`, **not clipped**. `/tags` overview 1920/1440 → 1240/1172. Document overflow **0** at every size. At **390** the plain table renders all 5 headers and scrolls inside its own wrapper (410px content in a 300px box), page overflow 0.
  - **Parity proven against the peer register** (`/other-ledgers/:id`, seeded): 1279 → tag `…|259|130|130|130` vs open ledger `…|267|130|130|130`; 1100 → `80` vs `88`, neither clipped; **1024 → both clip identically**, a pre-existing app-wide narrow-desktop limit, not introduced here.
  - **Regression:** member report at 1920 still `140|84|496|130|130|130` (6 columns, unchanged). `typecheck`, `lint --max-warnings 0`, `build` and **248/248** unit tests green.

---

## BUG-56: Playwright `setup` project cannot complete — dashboard assertion fails on the seeded reload

- **Status:** fixed
- **Severity:** medium
- **Found:** 2026-11-10 (during: BUG-55 verification, `npx playwright test e2e/flows/05-other-ledgers.spec.ts`)
- **Location:** `e2e/auth.setup.ts` (the seeded reload + dashboard assertion), `playwright.config.ts:5` (`timeout: 15_000`), `playwright.config.ts:22` (`navigationTimeout: 8_000`), `playwright.config.ts` `projects.setup`
- **Description:** The `setup` project fails and therefore the whole suite cannot run — `2 did not run`. Two distinct symptoms seen in the same session: (1) cold server — the app is still on the splash (`MoneyFl v2.4.0`, typing animation) after 30s, so the assertion times out (the file's own `goto` allowance of 30s per BUG-49 is longer than the 15s test budget in `playwright.config.ts:5`); (2) warm server — the app renders fully, but `getByText(/Where Your Money Is|Recent Transactions/i)` reports **element(s) not found** while the failure snapshot clearly shows both headings. In the warm case the snapshot also shows the **"What's New in v2.4.0"** dialog open over the dashboard (`main.tsx:51` opens it whenever `settings.lastSeenVersion !== APP_VERSION`, and `auth.setup.ts:16` seeds settings without `lastSeenVersion`). Expected: setup seeds, reloads, sees the dashboard, writes `e2e/.auth/storage.json`.
- **Root Cause:** **the 15s global test budget**, not the dialog. The setup step was measured at **20.5s** end to end (page load + seed + reload + OPFS init + dashboard paint), so the test was killed roughly 5s before it could ever pass — and because the assertion's own 15s `expect` timeout rivalled the 15s test timeout, whichever fired first decided the error message, which is why a timeout surfaced as "element(s) not found" while the screenshot showed a painted dashboard. Proven by a deliberate probe: with `lastSeenVersion` set to a **bogus** value (so the What's New dialog *does* open) the step still passed, in 20.5s, once it had a 60s budget. The earlier `aria-hidden` theory is therefore **disproved** — the dialog did not hide the dashboard from Playwright.
- **Fix Approach:** **A + B (user's call).**
  - **B (the actual fix):** `playwright.config.ts` gives the `setup` project its own `timeout: 60_000`; the specs keep the tight 15s so a slow spec still fails like a defect instead of hiding behind a long timeout. `auth.setup.ts` also stops inheriting the 8s `navigationTimeout` for the seeded `reload` (now 30s, matching the BUG-49 `goto`) and gives the dashboard assertion a real 30s window inside that budget.
  - **A (defensive, kept):** `auth.setup.ts` seeds `lastSeenVersion` from `package.json:4` — the same single source as `__APP_VERSION__`, so it cannot drift on a bump. A probe showed it is not required to pass, but it keeps a modal that only exists because tests seed settings from scratch out of every future spec's way.
  - Rejected: (C) dismiss the dialog inside the spec (doesn't fix the real timeout, adds brittleness), (D) diagnose-only (suite stays dead), (E) leave it (loses the gate).
- **Resolved:** 2026-11-10 on `dev` — full suite **35 passed / 0 failed (2.4m)** from a **cold** dev server, twice in a row after the change. `typecheck` 0, `lint` 0 warnings.

---

## BUG-55: Other Ledger detail — 900px cap leaves ~376px dead space per side on a 1920 desktop

- **Status:** fixed
- **Severity:** low
- **Found:** 2026-11-09 (during: user desktop UI review of the open ledger, `/other-ledgers/:id`)
- **Location:** `src/otherLedgers/presentation/screens/OtherLedgerDetail.module.css:1-8` (`.container { padding: 24px; max-width: 900px; margin: 0 auto; }`) drives the width; column widths live in `src/presentation/components/LedgerTable.module.css:34-37` (`.desktop .header` / `.desktop .row` → `140px 84px 1fr 130px 130px 130px`)
- **Description:** On the ledger detail page the whole register is capped at 900px and centred, so on a desktop the table sits in a narrow strip with a large empty gutter on both sides — at a 1920 viewport the main area is ~1652px wide, leaving ~376px of dead space per side. The slack is not used by the table: the `Date / Type / Description / Debit / Credit / Balance` columns total 900px (852px content), and because only `Description` is `1fr` it collapsed to **~156px** while `Debit/Credit/Balance` kept a fixed 130px each. Expected: the register uses the available desktop width so the description column gets proper space (the `/other-ledgers` index is already full-width; only the detail page was capped).
- **Root Cause:** `.container` still carried a `max-width: 900px` from the mobile-first v1 spec; the app shell (`.main` in `App.module.css:12-21`) imposes no cap of its own, so the 900px was the sole limiter and every pixel above it became margin.
- **Fix Approach:** **option B (user's call)** — raise the cap to `1240px`; `LedgerTable` columns, gaps (8px) and row padding (20px) untouched, so the whole gain goes to the `1fr` Description column. Rejected: 1100px (A, the `TagLedgerScreen` width — still ~276px dead per side) and no cap (C — matches the index page but puts the amounts very far from the text on ultra-wide screens).
- **Resolved:** 2026-11-10 on `dev` — measured live in Chromium at 1920 / 1440 / 1280 with a seeded ledger: container `1240 / 1172 / 1012`, table `1192 / 1124 / 964`, columns `140 | 84 | 496 / 428 / 268 | 130 | 130 | 130` — Description went **156 → 496px** at 1920, no horizontal overflow at any width (`scrollWidth − innerWidth = 0`). typecheck 0, lint 0 warnings.

---

## BUG-57: Group Ledger + Member Report — same 900px register cap as the Other Ledger page

- **Status:** fixed
- **Severity:** low
- **Found:** 2026-11-10 (during: user desktop UI review, immediately after BUG-55 — "same width measurement should apply to the group ledger and member report ledgers too")
- **Location:** `src/presentation/screens/GroupLedgerScreen.module.css:1-8` (`.container`) and `src/reports/presentation/screens/MemberReportScreen.module.css:1-8` (`.container`) — both `{ padding: 24px; max-width: 900px; margin: 0 auto; }`; both render `LedgerTable` (`desktop`), so the columns are the same `140px 84px 1fr 130px 130px 130px`
- **Description:** Both screens inherited the same cap as BUG-55, so on desktop the register (group ledger: the `All Accounts` ledger; member report: each account / loan / other-ledger section table) sat in a 900px strip with a large empty gutter on each side while the `1fr` Description column collapsed to ~156px. Expected: all three ledger-style screens use the same desktop width.
- **Root Cause:** identical to BUG-55 — a v1 mobile-first `max-width: 900px` on the page container; the app shell imposes no cap.
- **Fix Approach:** **user's call** — set both containers to `max-width: 1240px`, matching `OtherLedgerDetail` (BUG-55 option B). `LedgerTable` untouched, so the gain goes to Description. Member report print output is unaffected: its `@media print` block already forces `max-width: none; padding: 0`.
- **Resolved:** 2026-11-10 on `dev` — measured live at 1920 / 1440 with a seeded group and the seeded member: **both screens give container 1240 / 1172, table 1192 / 1124, columns `140 | 84 | 496 / 428 | 130 | 130 | 130`, no horizontal overflow** — identical to the Other Ledger page. typecheck 0, lint 0 warnings.

---

## BUG-51: Report filters — the custom date-range calendar never opens

- **Status:** fixed
- **Severity:** medium
- **Found:** 2026-11-05 (during: user UI review of the date-picker calendar; found while inspecting the month/year dropdown)
- **Location:** `src/reports/presentation/screens/ReportFilterSheet.tsx:56-64` (`<label className={styles.dateField}>From <DatePicker …/></label>`, same for `To`) + `src/components/ui/date-picker.tsx`
- **Description:** On the member report (`/member/:id/report`) → **Report filters** → **Custom**, clicking either date field or its calendar icon does nothing — the calendar popover never appears, so From/To can only be set by typing `YYYY-MM-DD`. Expected: the calendar opens, as it does everywhere else (`AddAccountModal`, `CreateLedgerModal`, `AddEntryModal`, `TransactionEditModal`, transaction wizard). Reproduced headless: `[data-slot="calendar"]` count stays 0, no popover node is ever mounted (a MutationObserver recorded zero add/remove events), and the trigger's `aria-expanded` stays `false`. `e2e/report-calendar.spec.ts:3` ("report filter custom calendar opens") is red for the same reason — it also targets a long-removed `Pick a date` label — so it cannot go green until this is fixed; the whole rest of the suite is green (34/35 as of 2026-11-05).
- **Root Cause:** each `DatePicker` sits inside a `<label>` whose implicit labelled control resolves to the Popover trigger `<button>` (`label.control` → `button[data-base-ui-click-trigger]`). A pointer press inside the label therefore activates that button **twice** — once from the click itself and once from the label's forwarding behaviour — so the Popover toggles open→closed inside one event turn and React never commits it. Verified by setting `label.htmlFor` to a non-existent id at runtime: the calendar then opens normally.
- **Fix Approach:** **lean (user's call)** — fix the call site, not the component. `ReportFilterSheet.tsx` replaces the two wrapping `<label className={styles.dateField}>` elements with `<div className={styles.dateField}>` + a plain `<span>` caption, matching the house `FormField` pattern (visual-only label, never an implicit form control). `DatePicker` itself is untouched. The alternatives were rejected: injecting a defensive `onClick` stop-propagation/label-guard inside `DatePicker` would hide the same class of bug at every future call site, and generating a real `htmlFor`/`id` pair would have made the label control a hidden input rather than the trigger.
- **Resolved:** 2026-11-05 — committed on `fix/calendar-dropdown-month-year` (same branch as the calendar dropdown restyle). `e2e/report-calendar.spec.ts` rewritten as a real regression guard: it opens the picker from the calendar icon, asserts `[data-slot="calendar"]` is visible, clicks the first enabled `button[data-day]`, then asserts the popover closed and the input holds `YYYY-MM-DD`. Full gate: typecheck 0, lint 0 warnings, vitest 248/248, **Playwright 35/35** (was 34/35 — this was the last red test).

---

## BUG-50: Other Ledgers index — a long ledger name overflows its card instead of shrinking

- **Status:** fixed
- **Severity:** medium
- **Found:** 2026-11-04 (during: user manual UI review of `/other-ledgers`)
- **Location:** `src/otherLedgers/presentation/screens/OtherLedgersIndex.module.css` (`.grid`, `.cardWrap`, `.card`, `.cardLeft` / `.cardInfo` / `.cardName`) and `OtherLedgersIndex.tsx` (`.card`'s two `span.anim-target` wrappers)
- **Description:** On `/other-ledgers`, when a ledger name is longer than the remaining space in its card, the content ran out past the card's right edge (the balance was pushed out / the name bled over the border) instead of the name wrapping and the card keeping its column width. Expected: the card always stays inside its grid column; the name wraps to fit (never hidden); entries count + creation date each on their own line; the balance separated and right-aligned; no page horizontal overflow.
- **Root Cause:** the card's two `<span className="anim-target">` wrappers (`OtherLedgersIndex.tsx:146,155`) are flex items with default `min-width: auto`, so each one's minimum size was its content's min-content width. `.cardName` was `white-space: nowrap`, so that minimum was the whole untruncated name — the `overflow: hidden`/`text-overflow: ellipsis` never got a narrower box to truncate into, so the left wrapper grew to the full name width and pushed the balance out. `.cardWrap` was a grid item with `min-width: auto`, so `repeat(auto-fill, minmax(280px,1fr))` couldn't shrink below the card's min-content and the page scrolled sideways at small widths.
- **Fix Approach:** CSS-only in `OtherLedgersIndex.module.css`: `.cardWrap { min-width: 0 }`; `.card > :global(.anim-target):first-child { flex: 1 1 0; min-width: 0; }` (left section fills available width so the name gets a bounded box to wrap within); `.card > :global(.anim-target):last-child { flex: 0 0 auto; }` (balance stays natural size); `.card` switched from `justify-content: space-between` to `gap` so the balance stays separated and right-aligned; `.cardName` changed from `nowrap`+`overflow:hidden`+`ellipsis` to `overflow-wrap: anywhere` so a long name wraps instead of being hidden; `.cardTag` kept `nowrap`+`ellipsis` on one line (entries count + creation date).
- **Resolved:** 2026-11-04 — committed on `dev`. typecheck / lint / vitest otherLedgers (14/14) / e2e 05-other-ledgers (2/2) green. Verified on the live dev server (:3000) at 1864/1280/1024/768/390: no card overflow anywhere, name wraps 1–4 lines, balance separated by a 12px gap inside the card, `pageW == vp` at every width.

---

## BUG-49: Playwright suite cannot start from a cold dev server (setup seed timeout)

- **Status:** fixed
- **Severity:** medium
- **Found:** 2026-11-02 (during: pre-merge gate before dev → master v2.2.0)
- **Location:** `e2e/auth.setup.ts:11` / `playwright.config.ts` (`navigationTimeout: 8_000`, `webServer`)
- **Description:** `page.goto('/')` in the setup spec times out twice in a row at 8s; screenshot shows the static splash (typed brand + v2.2.0 footer) rendered while the main bundle never finishes loading. Playwright cold-starts a fresh **dev** server each run (`reuseExistingServer` only helps if one is already up), and dev mode transforms the whole module graph on demand — the setup's first visit is the coldest one there is. Past green runs (31/0) presumably rode an already-warm server, which is why this never surfaced.
- **Root Cause:** the global 8s `navigationTimeout` (wants the full `load` event) is not enough to cover a cold Vite dev transform; the setup file has no timeout override of its own.
- **Fix Approach:** option (a) — override just the setup's first navigation to 30s in `e2e/auth.setup.ts` (surgical, test-only); `(b)`/`(c)` rejected: (b) masks real slowness globally, (c) is too much machinery for a cold first paint.
- **Resolved:** 2026-11-02 on `dev`. Full suite **31/31 green (~2.1 min)** from a cold server, three prior 8s timeouts eliminated; test-harness-only — no app code, no version bump.
## BUG-48: Tags page — idle LedgerSearch renders as an oval

- **Status:** fixed
- **Severity:** low
- **Found:** 2026-10-31 (during: user manual UI review of the Tags page)
- **Location:** `src/presentation/screens/TagLedgerScreen.module.css` (`.filterRow > :first-child`) vs `src/presentation/components/LedgerSearch.module.css` (`.wrap`)
- **Description:** On `/tags`, the ledger search sits as a squashed **oval** when the mouse is elsewhere; hovering expands it to a proper capsule, then idle again = oval. Expected: the idle state is a **30×30 circle** (its designed collapsed pill), everywhere else (member profile, loans detail, group ledger, other-ledger detail: all other `LedgerSearch` users) shows a circle.
- **Root Cause:** LedgerSearch's idle style is `width: 30px; height: 30px; border-radius: 50%` with a hover→180px expansion. The Tags screen's legacy flex rule `.filterRow > :first-child { flex: 1 1 240px; min-width: 0 }` was written for the old always-visible input and now forces LedgerSearch's base size to 240px (flex-basis beats width), so the idle geometry is 240×30 with `border-radius: 50%` — mathematically an ellipse, exactly the observed oval. Hover switches the component to `border-radius: 999px`, which is why it looks right only while hovered.
- **Fix Approach:** Option A (user-approved): delete the obsolete stretch rule so LedgerSearch runs its own idle-circle/expand-on-hover behavior app-wide.
- **Resolved:** 2026-10-31 on `beta_v2.0`. Measured via scratch Playwright: idle = exactly 30×30 with a clean circle radius (was 240×30 = ellipse), hover → 180×30 capsule; typecheck / scoped lint / vitest 235 / build green; `detect_changes` 1 changed file, 0 affected processes, risk low.

---

## BUG-36: Unused loan-store methods, one with inverted semantics

- **Status:** fixed
- **Severity:** low
- **Found:** 2026-10-17 (during: calculation-logic audit of all modules)
- **Location:** `src/loans/presentation/stores/useLoanStore.ts` (interface + implementations of `createGivenLoan`, `createReceivedLoan`, `recordPayback`) — removed
- **Description:** These three store methods had no UI caller. `createReceivedLoan` was a line-for-line copy of `createGivenLoan` (identical `lenderAccountId: params.sourceAccount` / `borrowerAccountId: params.destAccount` mapping, even keeping `createGivenLoan`'s `throw err`), so had it ever been wired up, a loan you *received* would have been recorded as a loan you *gave out* — an inverted balance effect. Expected: dead code removed, or semantics corrected and covered by a test before use.
- **Root Cause:** backwards-compatibility shims added for the pre-T-054 store were never deleted after the unified loan system shipped.
- **Fix Approach:** deleted (the audit's first option). These were re-implementations of flows the unified `LoanService` already owns and the UI already uses — `createLoan` via `TransactionFormModal`/`useSubmit`, and `recordRepayment` (which `recordPayback` merely delegated to) — so nothing was lost and no wrong-semantics code remains for a future caller to pick up. Chosen over correcting the mapping because keeping a second, untested path to the same operation is what let the two diverge in the first place.
- **Resolved:** 2026-10-18 on `fix/calculation-audit` (not merged yet). `impact` on each method returned **0 upstream callers**; repo-wide grep found references only in the audit and BUGS.md. Typecheck / lint / build PASS, 187 unit tests pass, and the loan specs (`05-other-ledgers`, `06-loans`, `14-loan-rename`) plus `01-dashboard` pass live (6 passed).

---

## BUG-37: `getFamilySummary` mislabelled account types as loans and was unused

- **Status:** fixed
- **Severity:** low
- **Found:** 2026-10-17 (during: calculation-logic audit of all modules)
- **Location:** `src/infrastructure/database/SQLiteDatabaseService.ts` (implementation), `src/core/ports/IDatabaseService.ts` (port method + `FamilySummary` interface), `src/core/ports/index.ts` (re-export) — removed
- **Description:** The summary summed `mobile_wallet` and `business` balances into the `activeLoans` field, ignored the real loan stacks entirely, and excluded `counterparty` accounts from every bucket while `totalAssets`/`netWorth` were built from that same partial set. No UI consumer (the dashboard computes its metrics from `loanStacks`), so nothing visibly broke — but the port is public, so any future caller would have received wrong figures under a label that said "loans".
- **Root Cause:** left over from the pre-unified-loan model, where those account types stood in for loans.
- **Fix Approach:** deleted (removal rather than repair). A "family summary" that is correct would have to be rebuilt on the same metrics the dashboard already exposes, and the audit's complaint is that this one answers a different question under the same names; keeping a corrected-but-untested second implementation of the dashboard's maths is the pattern that produced BUG-26 and BUG-28. Removed from the port, the implementation, the `FamilySummary` interface, the `core/ports` re-export and `docs/TAD.md`'s port inventory, so no half-documented surface remains.
- **Resolved:** 2026-10-18 on `fix/calculation-audit` (not merged yet). `impact` showed one implementer and no callers; repo-wide grep found references only in the audit, BUGS.md and the TAD line that has now been updated. Typecheck / lint / build PASS, 187 unit tests pass, dashboard + loans + other-ledger specs pass live.

---

## BUG-34: Loan status `on_track` meant the opposite of what it sounded like

- **Status:** fixed
- **Severity:** low
- **Found:** 2026-10-17 (during: calculation-logic audit of all modules)
- **Location:** `src/loans/infrastructure/LoanDatabase.ts` (`_getStackForBorrower`); the rule now lives in new `src/loans/domain/loanStatus.ts`
- **Description:** A loan with zero outstanding whose own row flag was still `active` was reported as `on_track` — a name that reads as "repayment proceeding on schedule" while it means the exact opposite: the money is all back. Reachable only from data written before the repayment paths maintained the flag, so nothing on screen was wrong today (`LoanItem.status` has no consumer), but the value was a trap for the next reader and any future UI. Expected: a status name that matches its meaning.
- **Root Cause:** the three display states were derived inline from `outstanding` with `settled` reserved for the stored flag, and the third one was named after a schedule rather than after the money.
- **Fix Approach:** the derived state is now `LoanItemStatus = 'active' | 'repaid' | 'settled'` (`'repaid'` replaces `'on_track'`) and the rule moved into one documented pure function, `loanItemStatus(loan)`, used by the row builder — so the name and the meaning sit together. Chose the rename over deleting the field (the state is real information about data that predates the flag being maintained) and over mapping it to `'settled'` (that would have labelled a row `settled` while the same function's caller puts it in the *active* list — see BUG-45, logged rather than silently folded in).
- **Resolved:** 2026-10-18 on `fix/calculation-audit` (not merged yet). Evidence: 4 new unit tests over the three inputs (settled flag wins; money still out → active; money all back → **repaid**, now also asserting the returned set never contains `on_track`); **mutation-verified** — mapping the zero-outstanding case back to `'active'` fails 2 of them. No consumer existed to update; typecheck / lint / build PASS.

---

## BUG-35: Other-ledger `recomputeBalances` rewrote every entry's `updated_at`

- **Status:** fixed
- **Severity:** low
- **Found:** 2026-10-17 (during: calculation-logic audit of all modules)
- **Location:** `src/otherLedgers/application/OtherLedgerService.ts` (`recomputeBalances`, called from `addEntry`, `updateEntry`, `deleteEntry`)
- **Description:** Every add/edit/delete of a single entry rewrote `balance` **and** `updatedAt` for **all** rows in the ledger, even the ones whose balance had not moved — row churn across the whole ledger on each mutation, which any `updated_at`-keyed digest/sync/diff logic would observe. It also wrote a **different timestamp format** from every other path in the file: `nowSql()` produced `YYYY-MM-DD HH:MM:SS` (space separated, no milliseconds) into a column the rest of the module fills with ISO `YYYY-MM-DDTHH:MM:SS.sssZ`. Not user-visible: the stored balance is never displayed (the detail screen and the PDF both recompute from the shared walk), which is why the audit rated it low.
- **Root Cause:** the recompute loop rebuilt the walk by hand and stamped `updated_at` unconditionally, instead of computing first and writing only the rows that differ — the very rule `computeOtherRunningBalances` (used by `getEntries` to display balances) already implements.
- **Fix Approach:** `recomputeBalances` now calls the same `computeOtherRunningBalances` walk the detail screen uses — so the stored figure and the shown figure come from one rule — and writes a row only when `balance` actually changed, with `nowIso()` like every other write path. The redundant inline walk and the now-unused `nowSql()` helper are gone.
- **Resolved:** 2026-10-18 on `fix/calculation-audit` (not merged yet). Evidence: 5 new unit tests over a fake DB asserting the number and identity of writes — a correct ledger is left completely alone (0 saves, timestamps intact), a stale middle row is the only row written, the write carries an ISO timestamp (guards the space-separated format), balances walk in **date** order not insertion order, and a second run is a no-op; **mutation-verified** — dropping the "balance unchanged" guard fails 3 of them. Live check (throwaway spec, deleted, never committed) drove the real write path against the real database: create ledger → debit 100 (`-100`) → credit 300 (`200`, first row still `-100`) → edit the first to 50 (the **second** row is the one rewritten, now `250`) → delete the second (`-50`) → reload persists `-50`. Typecheck / lint / build PASS; full Playwright at its documented baseline.

---

## BUG-32: Member ledger running balance was wrong when no account was selected

- **Status:** fixed
- **Severity:** low
- **Found:** 2026-10-17 (during: calculation-logic audit of all modules)
- **Location:** `src/presentation/screens/memberProfile/useMemberData.ts` (`isTxCredit` in `ledgerRows`), duplicated in `src/presentation/screens/memberProfile/pdfExport.ts`; both now use new `src/presentation/utils/memberLedger.ts`
- **Description:** The credit test for loan-like types was `tx.destAccount === selectedAccountId`. Audit said this "is always false" with no account selected; tracing it, that is only true for rows whose `destAccount` is set — the rows with `destAccount === null` (`lend`, `loan_issue`, money genuinely leaving) matched `null === null` and were booked as a **credit**. So in the All Accounts member ledger a **repayment received** (`Rafiq Repay`, dest = a member account) appeared in the **Debit** column, a **loan issued** appeared in **Credit**, and a transfer between two of the member's own accounts was debited the amount, so the running balance drifted by twice every repaid loan. Less latent than the audit judged: the *balance* column is hidden without a selection, but the debit/credit columns are on screen, and the PDF reused the same predicate. Expected: a sign rule that does not depend on a selected account.
- **Root Cause:** the sign rule was written for the single-account view and reused unguarded for the all-accounts view; it lived as a copy in each surface, so nothing forced them to agree.
- **Fix Approach:** replaced the per-type test with one pure `memberLedgerDelta(tx, accountIds)` (new `src/presentation/utils/memberLedger.ts`): money arriving inside the *view* is positive, money leaving is negative, and a row with both legs inside the view nets to **zero**. The view is `{selectedAccountId}` when one account is selected, otherwise the member's accounts. The debit/credit cells come from the same delta via `ledgerAmountCells`, so a row's columns and its balance can never disagree again; a movement inside the view (delta 0) is shown in **both** columns, matching the convention the group ledger already uses for internal transfers. The PDF's three duplicated row-builders collapsed into one, and its balance anchoring (opening-balance row vs account balance) is unchanged — with an account selected the new rule reproduces the old one exactly, which is the view where `showBalance` is true.
- **Resolved:** 2026-10-18 on `fix/calculation-audit` (not merged yet). Evidence: 10 new unit tests (shared with BUG-33, **178 total**, was 168) covering both views, the internal-transfer case, an outside account, and the mixed-ledger running balance; **mutation-verified** — restoring the old rule (`tx.destAccount === (accountIds.size === 1 ? … : null)`) fails 4 of them with exactly the reported symptoms: `expected -300 to be +0` (internal transfer), `expected -200 to be 200` (repayment received), `expected -1500 to be 1200` (running balance). Live check (throwaway spec, deleted, never committed): in the seeded member's All Accounts ledger `Rafiq Repay Travel` now sits in the **Credit** column with 5,000, `Loan to Rafiq` stays a debit of 20,000, and the DBBL→Cash `ATM Cash` transfer appears in both columns. Typecheck / lint / build PASS; full Playwright at its documented baseline (30 passed / 1 failed = BUG-39).

---

## BUG-33: Member ledger balance column was rendered without locale formatting

- **Status:** fixed
- **Severity:** low
- **Found:** 2026-10-17 (during: calculation-logic audit of all modules)
- **Location:** `src/presentation/screens/memberProfile/useMemberData.ts` (`balance: String(balance)`) rendered by `src/presentation/components/LedgerTable.tsx`
- **Description:** The running balance was passed as a raw `String(balance)`, so it bypassed `formatAmount()` / `useFormatNumber()` and printed `70000BDT` instead of `70,000BDT` — no thousands grouping, no locale digits — while every other money cell on the same row (debit/credit) was formatted. The table appends the currency label itself, so the cell only needed the amount part.
- **Root Cause:** the row model pre-stringified the balance instead of formatting a number at the boundary, so it silently opted out of the shared formatter.
- **Fix Approach:** not a decision point — `formatAmountParts(balance, locale, currency).amount`, the same helper the debit and credit cells beside it already used. `LedgerRow.balance` stays a display string, which is what `LedgerTable` expects.
- **Resolved:** 2026-10-18 on `fix/calculation-audit` (not merged yet), in the same commit as BUG-32 because both live in the same row builder and the same 10 tests. Live check (throwaway spec, deleted): with DBBL selected the last balance cell reads **"70,000BDT"**, and the test also asserts the unformatted `70000` does not appear. Typecheck / lint / build PASS; full Playwright at its documented baseline.

---

## BUG-29: Recycle Bin "Total Amount" summed incomparable quantities

- **Status:** fixed
- **Severity:** low
- **Found:** 2026-10-17 (during: calculation-logic audit of all modules)
- **Location:** `src/presentation/screens/RecycleBin.tsx` (headline stat + row amount) + new `src/presentation/constants/recycleKinds.ts`
- **Description:** The headline figure added transaction `amount`, account `balance`, `other_ledgers.opening_balance` and `other_ledger_entries.(debit+credit)` into one number — a flow added to a stock added to a ledger's opening balance — and every row prefixed its amount with `-`, so a positive deleted account balance of 70,000 rendered as **-70,000**. A deleted *income* transaction got the same treatment, even though its amount has no direction stored at all.
- **Root Cause:** each table exposes a different column as `amount`, and the UI summed them as if homogeneous; the `-` prefix was a blanket "this came out of your money" marker applied to quantities where it is simply wrong.
- **Fix Approach:** took the audit's first option — *"totals per tab/kind"* — and made the figure belong to one kind at a time: the stat now measures the **active tab** and names what it measures (Transactions → "Total Amount", Accounts → "Total Balances", Ledgers → "Total Value"). The one tab that mixes kinds by definition, **All Items**, shows how many kinds are in the bin ("Item Types") instead of a sum, which is the audit's second option for a heterogeneous set. The blanket `-` is gone: rows show the amount as a magnitude with the kind label beside it, because the sign was never derivable (transaction `amount` is `CHECK(amount > 0)`, so direction is not stored; an account balance is not a movement). Row colours were left alone — the audit did not raise them. The total follows the search box as well as the tab, so it always describes what is on screen.
- **Resolved:** 2026-10-18 on `fix/calculation-audit` (not merged yet). A throwaway spec — deleted, never committed — deleted the seeded DBBL account (balance 70,000) through the real UI and read the bin: the row showed **70,000 BDT** and `-70,000` was absent; the Accounts tab read "Total Balances" with 70,000; the Ledgers tab read "Total Value" over an empty list; All Items read "Item Types". Typecheck / lint / build PASS; full Playwright suite at its documented baseline (30 passed / 1 failed = BUG-39, after re-running `03-accounts`, which failed only under parallel load).
- **Note for the next session:** that run also showed the delete handler is fire-and-forget (`void handleDelete()` in `EditAccountModal`), so a reload *immediately* after the click can outrun the write — a test artifact at human speed, not a user-facing race, but worth remembering when writing e2e around deletes: wait for the row to disappear before navigating.

---

## BUG-30: Recycle Bin listed other-ledger rows as "Account" but made them unreachable

- **Status:** fixed
- **Severity:** low
- **Found:** 2026-10-17 (during: calculation-logic audit of all modules)
- **Location:** `src/presentation/screens/RecycleBin.tsx` (tab filter, tab counts, row label/icon) + new `src/presentation/constants/recycleKinds.ts`
- **Description:** Deleted `other_ledger` (Ledger) and `other_entry` (Ledger Entry) rows were rendered under **All Items** with the bank icon and the label "Account", but the **Accounts** tab filtered strictly on `type === 'account'`, so those rows could never be reached by switching tabs — and two different kinds were both displayed as "Account". Reachable in practice: the Other Ledgers UI soft-deletes both ledgers and entries.
- **Root Cause:** the tab predicate and the row labelling were written separately, and neither was updated when `other_ledger` / `other_entry` joined `DeletedItem['type']`.
- **Fix Approach:** took the audit's first option — *"surface the other-ledger kinds as their own tab/label"*. Both the labelling and the tab filter now come from **one** map (`DELETED_KIND` in `src/presentation/constants/recycleKinds.ts`), so a kind cannot be described as one thing and be filed somewhere else; a fourth **Ledgers** tab covers both ledger kinds, and the tab counts use the same predicate as the list. Chose a separate tab over folding them into Accounts because a ledger is not an account and the row label has to say what the record actually is.
- **Resolved:** 2026-10-18 on `fix/calculation-audit` (not merged yet). Evidence: 5 new unit tests (**168 total**, was 163) on the shared map, including one that fails if two kinds ever share a row label and one that fails if a tab is a dead end; **mutation-verified** — relabelling `other_ledger` as "Account" (the reported symptom) fails the distinct-label test with `expected 3 to be 4`. Live check via the throwaway spec above: all four tabs render (All Items / Transactions / Accounts / Ledgers), the deleted account appears under Accounts, and the Ledgers tab reports its own total over an empty list.

---

## BUG-26: Member profile "Total Income" and "Total Expenses" were not comparable

- **Status:** fixed
- **Severity:** medium
- **Found:** 2026-10-17 (during: calculation-logic audit of all modules)
- **Location:** `src/presentation/screens/memberProfile/useMemberData.ts` (`totalIncome` / `totalExpenses`, rendered by `ProfileHero.tsx`) + `src/presentation/screens/dashboard/useDashboardData.ts` (its private `INCOME_TYPES` / `EXPENSE_TYPES` are gone) + new shared `src/core/domain/transactionCategory.ts`
- **Description:** The two hero stats were built by two separate reducers with different filters: `totalIncome` counted only `type === 'income'`, while `totalExpenses` counted `expense` **plus** `loan_issue` and `lend`. Nothing was counted on the income side for `repay` / `loan_repayment` / `loan_received`, and `loan_paidback` was missing from the expense side. A member who lent money out and got it back therefore looked steadily poorer — income unchanged, expenses up by the whole loan. The two figures sit side by side under one hero, so they read as the same scope.
- **Root Cause:** the two reducers were written independently with different type filters. The dashboard had already settled the question (its `INCOME_TYPES` / `EXPENSE_TYPES` are symmetric and cover all eight non-transfer types), but that classification lived as a private const inside `useDashboardData.ts`, so the member profile grew its own — a fourth copy of the same idea (`TagLedgerScreen` holds a third, `cloudDiff.ts` a fifth, differently-scoped). Nothing forced them to agree.
- **Fix Approach:** taken from the audit's own expectation — *"symmetric, explicitly-defined buckets"* — and implemented as **one** definition rather than two that have to be kept in step: new `src/core/domain/transactionCategory.ts` exports `INCOME_TX_TYPES` / `EXPENSE_TX_TYPES`, `isIncomeTx` / `isExpenseTx` and `sumIncomeExpense(txs) → { income, expense, net }`. The dashboard now consumes it (behaviour unchanged — its sets were copied verbatim) and the member profile computes both hero figures from one call, so the surfaces cannot disagree about the same transactions again. `transfer` is documented as belonging to neither set. Loan principal stays on **both** sides, deliberately: whether it belongs in these totals *at all* is the separate, still-open BUG-25, and that decision now lands in exactly one file. Account opening balances are `income` transactions by construction (BUG-19 records them that way), so they count as income here — excluding them would be an app-wide change (dashboard month summary included), not a member-profile one, so it was not smuggled in.
- **Resolved:** 2026-10-18 on `fix/calculation-audit` (not merged yet). Evidence: 5 new unit tests (**163 total**, was 158) pinning the classification — including an exhaustiveness test over all nine schema types that fails if a type is ever neither income nor expense, and the loan-cycle case (`lend 1000` + `repay 1000` → income 1000, expense 1000, net 0); **mutation-verified** — reducing `INCOME_TX_TYPES` to `['income']` (the old member-profile rule) fails 3 of them, the loan-cycle one reading `expected { income: +0, expense: 1000 } to deeply equal { income: 1000, expense: 1000, net: 0 }`. Typecheck / lint / build PASS; full Playwright suite back at its documented baseline (**30 passed / 1 failed** = BUG-39). A throwaway spec — deleted, never committed — drove the real seeded database end to end: the Admin member's hero now reads **Net Balance 64,000 · Total Income 1,12,000 · Total Expenses 48,000**, where the old rules produced 1,07,000 / 48,000 (a 59,000 gap that did not match the 64,000 balance rendered beside it); the new pair reconciles exactly (income − expenses = 64,000 = the member's account balances, because the seed's only transfer is internal). Recorded mid-verification: the desktop hero class is `profileHero` / `heroStats`, the mobile one `profileCard` — a locator copied from the mobile spec finds nothing on desktop.

---

## BUG-28: Group ledger PDF exported only the currently visible page

- **Status:** fixed
- **Severity:** medium
- **Found:** 2026-10-17 (during: calculation-logic audit of all modules)
- **Location:** `src/presentation/screens/GroupLedgerScreen.tsx` (PDF builder; the `searchFilteredTxs = displayedTxs` alias is gone) + new shared `src/presentation/utils/runningBalance.ts`
- **Description:** The exported statement was built from `searchFilteredTxs` — an alias for `displayedTxs`, the `displayLimit` page slice (default 10 rows) — so every row past the first page was silently omitted, and the statement's Opening Balance / Total Debit / Total Credit came from that same slice. On any group with more history than one page the PDF presented itself as the group's statement while showing a page of it, with an "opening balance" that was really the balance 10 rows back.
- **Root Cause:** the PDF builder was pointed at the paginated view model instead of the full sorted set. The alias hid it: the name promised the full filtered set and delivered the page.
- **Fix Approach:** (no user decision needed — the audit's "expected: export the full filtered set" is the only defensible behaviour) export `searchFilteredAll`, the full search-filtered ledger, and derive the opening balance from it; the on-screen table keeps its page-scoped walk, which the audit explicitly verified as internally consistent. Two `running` accumulators were the reason the two surfaces could disagree, so the walk is now one shared pure helper used by both. The export deliberately keeps ignoring the type tabs, because the tabs themselves disagree across layouts (BUG-42, open) and adding tab support now would bake an undecided rule into a statement. The statement stays chronological regardless of the on-screen sort, as before.
- **Resolved:** 2026-10-18 on `fix/calculation-audit` (not merged yet). `handleDownloadPdf` walks `searchFilteredAll` through new `withRunningBalances(items, deltaOf, endBalance)`; `ledgerRows` uses the same helper, so table and PDF can no longer drift; the misleading alias was deleted and its two remaining consumers now read `displayedTxs`, which is what they actually meant. The PDF also now reuses the component's `isGroupCredit`/`isGroupDebit` instead of its own private credit predicate. Evidence: 5 new unit tests (**158 total**, was 153) covering the whole-ledger walk, zero-delta (internal transfer) items, negative balances, the empty case, and the slice-vs-ledger property itself — the test that documents *why* the old code was wrong; **mutation-verified** — replacing `endBalance - net` with `endBalance` fails 3 of them, the first reading `expected [1850, 1850, 1650, 1700] to deeply equal [1000, 1000, 800, 850]`. Typecheck / lint / build PASS; full Playwright suite at its documented baseline (**30 passed / 1 failed** = BUG-39). That run also surfaced two load-dependent flakes (`03-accounts` mobile modal, `15-cloud-sync` sign-out) which pass in isolation in 27s and are unrelated to this change.
- **Not covered:** the `handleDownloadPdf` → jsPDF wiring itself. The pure helper bounds the arithmetic, but no test asserts that the callback is fed the full set; driving it would mean intercepting a browser download, and extracting the PDF body for a unit test would duplicate its column layout.

---

## BUG-27: Loan stack repayment progress and total recovered exclude settled loans

- **Status:** fixed
- **Severity:** medium
- **Found:** 2026-10-17 (during: calculation-logic audit of all modules)
- **Location:** `src/loans/infrastructure/LoanDatabase.ts` (`_getStackForBorrower`; new pure `stackTotals`)
- **Description:** Settled loans were pushed into `settledLoans` and excluded from the aggregate figures, so `totalRecovered` and `progressPercent` described only the loans still open. A borrower who had fully repaid an earlier loan and then taken a new one saw "0% repaid" next to money that had genuinely been paid back, and the recovered total understated what had come in. The stack's own figures did not add up: `totalOutstanding` is the money *left*, so on a card showing 1,000 remaining after 1,000 had been repaid, "0% repaid" contradicted the amount beside it — remaining + repaid = lent.
- **Root Cause:** the settled/active split was introduced for the loan list (which genuinely wants the two groups) and then reused as the scope for the aggregate figures, where lifetime semantics were needed.
- **Fix Approach:** taken from the audit's expected behaviour — *"progress/recovered reflect the whole stack"* — chosen over the audit's alternative of relabelling them active-only. Relabelling would have left the two figures on the same card on different scopes (an active-only percentage next to a lifetime amount), which is what made the card read as wrong in the first place.
- **Resolved:** 2026-10-18 on `fix/calculation-audit` (not merged yet). New pure exported `stackTotals(loans)` computes `totalAmount` / `totalRecovered` / `progressPercent` over **every** loan in the stack, settled included; `_getStackForBorrower` derives its two aggregate fields from it. The active/settled split still drives the list, `activeCount`, `settledCount`, `isSettled` and `totalOutstanding` (unaffected anyway — `LoanService` only marks a loan settled once `outstanding` hits 0, and clamps `outstanding <= principal`, so recovered stays within 0..100% and no clamp is needed). One UI follow-through, flagged as the only visible change beyond the number: `LoanCard` and `LoanDetailView` no longer hide the percentage behind an `activeCount > 0` guard, so a fully settled stack reads **100%** instead of a dash, and the card and the detail bar finally state the same figure. Evidence: **8 new unit tests** (153 total, was 145) covering the mixed settled+active case, all-settled, nothing-repaid, partial repayments across loans, rounding and the empty stack; **mutation-verified** — restoring the active-only scope fails 5 of them, the first with `expected 1000 to be 2000` (the repaid loan's principal vanishing, exactly the reported symptom). Typecheck / lint / build PASS; full Playwright suite at its documented baseline (**30 passed / 1 failed** = BUG-39). A throwaway spec, deleted and never committed, seeded a real database with one settled (1,000 / 0) and one fresh loan (1,000 / 1,000) and the Loans screen rendered **"1 active • 1 settled • 50% repaid"** where it previously showed 0%. Note for whoever picks this up: `totalRecovered` still has no UI consumer (grepped) — it was fixed because it is part of the `LoanStack` contract, not because anything renders it.
- **Lesson (recorded because it cost a cycle):** the first version of the throwaway assertion used `getByText('0% repaid')`, which **substring-matches "50% repaid"** and failed against perfectly correct code. Negative text assertions must be anchored (`/^0% repaid$/`). The DOM snapshot, not guesswork, is what showed the app was right.

---

## BUG-41: Transactions damaged before the BUG-24 fix are never re-validated (the approved detection half)

- **Status:** fixed
- **Severity:** low
- **Found:** 2026-10-17 (during: reviewing the fixed findings against the audit's "Decisions needed" list; scope corrected twice the same day — after tracing the boot path, then after checking the schema)
- **Location:** write path `src/infrastructure/database/SQLiteDatabaseService.ts` (`saveTransaction`/`updateTransaction` → `validateTransaction`); boot path `src/main.tsx:90` → `recalculateBalances` (`:1485`) → `computeBalances`/`diffBalances` (`src/infrastructure/database/computeBalances.ts`); new scan `src/core/domain/transactionIntegrity.ts` + `findInvalidTransactions()` (end of `SQLiteDatabaseService`); surfaced in Settings → Backup & Storage → Data Integrity (`src/presentation/components/settings/sections/IntegrityRow.tsx`)
- **Description:** The approved decision for BUG-24 was **Option B**: *detect and report* records already damaged before the fix, never silently rewrite them. Only the prevention half had shipped. Building the detector produced **two corrections of record**, both of which weaken the original finding:
  **(1) "Nothing compares a stored balance against a replay of the transactions" was false.** `main.tsx:90` runs `recalculateBalances()` on **every boot** and it silently `UPDATE`s any account whose balance disagrees with the replay (`diffBalances` → `UPDATE`, `:1502-1512`). Balance-level divergence is therefore silently corrected at every launch rather than reported — closer to the Option C that was ruled out than to Option B. That replay is deliberate and load-bearing (`SetupWizard.tsx:114-117` and BUG-19's fix depend on it), which is why it stayed as-is and is tracked as Scope B below rather than changed here.
  **(2) "An edit could store amount `0`/NaN" was false.** Every shape the `transactions` table has ever had — the initial `SCHEMA`, and both rebuilds in `_migrate()` (`transactions_v2` `:309`, `transactions_v3` `:362`) — declares `amount REAL NOT NULL CHECK(amount > 0)`, so such a write is refused by SQLite on any database this app created. What BUG-24 could still persist and leave behind is an **empty description**, an **invalid date**, and above all a **link violation**: an expense/repayment whose source or destination account was nulled or crossed. That last case is the one that matters — the row survives, the app's replay **skips a row with no account**, so the money never moved in any balance, total or report, and nothing else in the app can see it, because a replay-mismatch check *agrees with the damage by construction*. The balance divergence left by a rejected edit (the old transaction's effect is reversed at `:1278` before the write throws at `:1280`) is repaired by the next boot's replay, so the audit's word "permanent" was too strong: the balance is wrong only until the next launch.
  Severity was therefore **lowered from medium to low** at fix time: amount corruption is impossible on current schemas, and what remains is record hygiene plus the rarer link case. The scan's value is as much **insurance** — a future guard bypass, an imported file, or a synced row that never passed through the guard — as it is a fix for existing damage.
- **Root Cause:** the BUG-24 fix was scoped to the write path and the detection half was left as follow-up instead of being logged; the boot replay does detect balance-level divergence but repairs silently, and it structurally cannot see damage stored inside a transaction row.
- **Fix Approach:** user-approved (**Scope A**, report-only; recommended over Scope B, which is kept open below) — a read-only validity scan over stored transactions that reuses the write path's own rules, surfaced in Settings. Never writes: Option B's rule.
- **Resolved:** 2026-10-17 — on `fix/calculation-audit` (not merged yet). New `src/core/domain/transactionIntegrity.ts` (`scanTransactions`) calls the same `validateTransactionFields`/`validateTransactionLinks` the guard uses; the account-link type sets and pairing messages were extracted into `transactionRules.ts` so the scan cannot drift from the write path it checks. `IDatabaseService.findInvalidTransactions()` (implemented at the end of `SQLiteDatabaseService`, reusing the replay's column set and ordering, never writing) feeds a new **Data Integrity** row in Settings → Backup & Storage, wired through `useBackupState` with the scan's failure caught so a broken scan can never take the backup card down. Evidence: 10 new pure unit tests (**145 total**, was 135); typecheck / lint / build PASS; the full Playwright suite at its documented baseline (**30 passed / 1 failed** = BUG-39, unchanged); and a throwaway spec — deleted, never committed — drove the real database end to end: healthy seed → *"All 12 records check out"*; seed damaged three ways (nulled source account, emptied description, unparseable date) → *"3 of 12 records need attention"* with each reason listed. That same spec re-verified **BUG-24 live after this refactor**: clearing the amount in the edit modal still shows "Amount must be a positive number" and keeps the modal open. `impact(validateTransaction)` came back **HIGH** (2 direct callers, 4 processes) — the guard's control flow, throw order and messages were kept identical and only its duplicated type lists and message strings were swapped for the shared helpers; `detect_changes` **high**, boot and write processes in scope.
- **Scope B — declined 2026-10-30 (closed, not doing it).** It would make the boot replay *report* what it is about to correct instead of correcting silently. Reasons: (1) it finds nothing the Data Integrity row above does not already report; (2) it edits load-bearing boot code that the setup wizard depends on — the area that produced BUG-19; (3) nothing about it is user-visible. Revisit only if the silent repair ever surprises someone in real use.

---

## BUG-22: Member report "closing" shows the live balance instead of the period-end balance

- **Status:** fixed
- **Severity:** high
- **Found:** 2026-10-17 (during: calculation-logic audit of all modules)
- **Location:** `src/reports/application/MemberReportService.ts:112-155` (`closing: acct.balance` at :155; `summaryClosing` at :163)
- **Description:** `opening` is derived by unwinding ALL transactions (`impliedOpening = acct.balance - netFull`) while the per-row `running` balance stops at the last in-period row, yet `closing` is set to the live `acct.balance` regardless of the selected range. For any range that ends before the last transaction, Opening + Credit − Debit ≠ Closing, and the report summary inherits the same error. Expected: closing = period-end running balance, so the statement's own arithmetic balances.
- **Root Cause:** `closing` was wired to the account row instead of to `running` at the end of the period; existing tests only cover ranges ending at the final transaction, where both definitions coincide.
- **Fix Approach:** user-approved — make the statement's own arithmetic the rule. `closing` is now the **period-end running balance** (`running` after the last in-period row) instead of the live `acct.balance`. `opening` already back-computes from the live balance, which is what keeps the unfiltered case exact: when the range reaches the last transaction, the period-end balance and the live balance are the same number, so only ranges that end early change. `summaryClosing` inherits the fix automatically because it sums the section closings. The class doc comment that claimed "live `account.balance` is the closing truth" was corrected too — it described the bug rather than the rule.
- **Resolved:** 2026-10-17 — on `fix/calculation-audit` (not merged yet). New regression test that ends the range **before** the newest transaction (the case the old suite never covered) plus a per-section invariant assertion (`closing = opening + totalCredit − totalDebit`). **Mutation-verified:** reverting `closing: running` back to `closing: acct.balance` fails the new test with `expected 1100 to be 1400` while the other 9 tests stay green — exactly the blindness that let the bug through. `npm test` 14 files / 135 tests pass; typecheck PASS, lint 0 PASS, build PASS. `impact` LOW (0 direct callers, 0 processes) — note the index does not resolve the chained `new MemberReportService(…).generateReport(…)` call, so the real call site is `MemberReportScreen.tsx:86`; the value's consumers are `ReportSections.tsx:41`, `memberReportPdf.ts:111` and the summary stat at `MemberReportScreen.tsx:206`. `detect_changes` risk low, 0 processes.

---

## BUG-20: Linked Accounts modal shows 0 BDT while dashboard shows the real total

- **Status:** fixed
- **Severity:** high
- **Found:** 2026-10-17 (during: mobile UI audit — BEFORE the BUG-19 reload, Dashboard "Total in Banks" read 28,000 in the same session)
- **Location:** `src/presentation/screens/memberProfile/AccountsSection.tsx` (Linked Accounts modal, route `/member/:id`); same data also shown by `src/presentation/modals/SelectAccountModal.tsx` and the desktop dropdown
- **Description:** The Linked Accounts modal lists "City Bank — 0 BDT Available Balance" and "Cash Wallet — 0 BDT Available Balance" while the dashboard reports "Total in Banks 28,000 BDT" for the same two accounts in the same session. Expected: the modal shows each account's current balance.
- **Root Cause:** diagnosed 2026-10-17 — not a separate defect: the same two faces of BUG-19. Those accounts carried a balance no transaction backed (the pre-BUG-19 wizard wrote the raw number onto the account row). Boot's `recalculateBalances()` recomputes every account balance from the transaction stream and rewrites unbacked rows to the replayed sum (0). The Linked Accounts modal re-reads those rows, while the dashboard metric renders the in-store value through `useAnimatedValue` — inside that window the same accounts read 0 in the modal and 28,000 on the dashboard. Every other balance writer was checked and cannot produce an unbacked balance: `AddAccountModal` and the fixed wizard write an `isOpeningBalance` income transaction, `EditAccountModal` cannot change a balance, `LoanService` creates counterparty accounts at 0.
- **Fix Approach:** user-confirmed (Option A — close as resolved-by-BUG-19, add a regression guard; no production code change warranted for a symptom that no longer exists) — re-verified live on the reported data set (City Bank + Cash Wallet): dashboard, members list, profile hero, mobile modal and desktop dropdown all read the same per-account values before and after a reload; NEW Playwright regression test pins dashboard ↔ Linked Accounts parity across a reload.
- **Resolved:** 2026-10-17 — resolved by `eff4d6c` (BUG-19 wizard fix) + regression test on `dev`; verified live (mobile modal + desktop dropdown + dashboard, before and after reload).

---

## BUG-38: `npm test` can never pass — vitest collects the Playwright specs

- **Status:** fixed
- **Severity:** low
- **Found:** 2026-10-17 (during: BUG-20 verification — running the unit-test gate before pushing `dev`)
- **Location:** `package.json:12` (`"test": "vitest run"`) — no `vitest.config.*` / `test.include` existed
- **Description:** `npx vitest run` reported `Test Files 21 failed | 13 passed (34)` with `Tests 113 passed (113)`: every file under `e2e/` (all 21 `*.spec.ts`) was collected by vitest and died with "Playwright Test did not expect test() to be called here", so the process exited 1. The 113 real unit tests all passed. Expected: the unit gate exits 0 by itself, so "unit tests green" is a real signal instead of a known-red command.
- **Root Cause:** default vitest `include` (`**/*.{test,spec}.?(c|m)[jt]s?(x)`) matches the Playwright spec directory; nothing told vitest to skip it.
- **Fix Approach:** user-confirmed (fix the verification gate before starting the calculation-audit work) — vitest `test.include` pinned to `src/**/*.{test,spec}.{ts,tsx}` in `vite.config.ts`, with a `/// <reference types="vitest/config" />` so Vite's `defineConfig` accepts the `test` key. A single config file was chosen deliberately over a separate `vitest.config.ts`: vitest would use the latter *instead of* `vite.config.ts`, silently dropping the React plugin, the `__APP_VERSION__`/`__GOOGLE_CLIENT_ID__` defines and the `@` alias for any unit test that later needs them. An `include` (allow-list) was preferred over `exclude: ['e2e/**']` so any future stray spec outside `src/` is skipped by default rather than silently collected.
- **Resolved:** 2026-10-17 — on `fix/calculation-audit`; `npm test` now reports `Test Files 13 passed (13)`, `Tests 113 passed (113)`, exit 0. typecheck PASS, lint 0 PASS, build PASS. `detect_changes` risk low (0 changed symbols — config-only).

---

## BUG-24: `updateTransaction` bypasses validation, so edits can corrupt account balances

- **Status:** fixed
- **Severity:** high
- **Found:** 2026-10-17 (during: calculation-logic audit of all modules)
- **Location:** `src/infrastructure/database/SQLiteDatabaseService.ts:1274-1283` (`updateTransaction`) vs `:1267-1272` (`saveTransaction` → `validateTransaction` at :1213-1254); UI entry `src/presentation/modals/TransactionEditModal.tsx:61,85` + `src/presentation/components/FormField.tsx:80-87`
- **Description:** The create path validates amount/description/date/accounts/source≠dest, but the update path never calls `validateTransaction`, and the edit modal posts `Number(amount)` from an unsanitized free-text input. Reachable through normal UI: blank amount → `0`, non-numeric → `NaN`, negative amounts, empty description, unparseable date, inactive accounts, and `source === dest`. `applyBalanceChange` (`:1305-1317`) then writes that delta straight into `accounts.balance`, so a single edit can permanently poison a balance (NaN/NULL survives the flush). Expected: edits enforce the same rules as creates.
- **Root Cause:** validation lives in `saveTransaction` only; `updateTransaction` was written as a direct write path.
- **Fix Approach:** user-confirmed (Option A1 + B1, chosen over A2/B2): one shared rules module — `src/core/domain/transactionRules.ts` (`validateTransactionFields`, `sanitizeAmountInput`, `parseAmountInput`) — is now the single source of truth used by the database guard, the edit modal and the create form. The edit modal validates *before* writing, shows each message against the offending field (reusing the existing `FormField` error slot, so no new error pattern or CSS), and stays open when a field fails. It also reads back the store's recorded error after the awaited save, because `useTransactionStore.updateTransaction` rolls back and logs instead of throwing — without that read-back a refused save still closed the modal. `SQLiteDatabaseService.updateTransaction` now calls `validateTransaction` before it touches any balance row, and the create form got the same read-back so a refused create no longer closes the form silently. A1 was preferred over A2 (make the store rethrow and handle it in every caller, incl. `TagLedgerScreen`) to keep the blast radius inside the two forms, with the database check left as the backstop for future callers. B1 was preferred over B2 (patch the missing check only) because the audit found three divergent copies of these rules. No maximum amount was introduced: the app has never enforced one, and inventing a ceiling is a product decision rather than a bug fix.
- **Resolved:** 2026-10-17 — on `fix/calculation-audit` (not merged yet). New `src/core/domain/transactionRules.ts` plus 17 unit tests in `src/core/domain/__tests__/transactionRules.test.ts` (zero / NaN / negative / Infinity amounts, empty and over-length descriptions, unparseable dates, all-broken-fields-at-once, sanitizer edge cases). `npm test` now reports 14 files / 130 tests pass (was 113); typecheck PASS, lint 0 PASS, build PASS. `detect_changes` risk **medium** — 9 changed symbols, 7 files, all presentation entry points; the 4 affected processes are the `HandleSave → …` chains. **Scope note:** this closes the *prevention* half only. The approved Option B also required *detecting and reporting* records already damaged before the fix — that half was not built and is now tracked as **BUG-41**.

---

## BUG-31: Amount entry rules differ between create and edit forms

- **Status:** fixed
- **Severity:** low
- **Found:** 2026-10-17 (during: calculation-logic audit of all modules)
- **Location:** `src/presentation/modals/TransactionFormModal.tsx:171-174` (strips `[^0-9]`, `parseInt`) and `:119,125` vs `src/presentation/modals/TransactionEditModal.tsx:23,61,85` + `src/presentation/components/FormField.tsx:80-87` (`inputMode="decimal"`, no sanitizing)
- **Description:** The create wizard accepts whole numbers only (all non-digits stripped, `parseInt`), while the edit modal accepts arbitrary free text and converts with `Number(amount)` — so a value that cannot be created can be produced by editing an existing transaction, and there is no maximum bound in either path. Expected: one shared amount rule for both forms.
- **Root Cause:** two independent amount inputs (custom numpad vs shared `AmountInput`) with no shared sanitizer/validator.
- **Fix Approach:** user-confirmed — folded into the BUG-24 fix rather than patched separately, because it is the same root cause. `sanitizeAmountInput` lives in the shared rules module and is now applied by *both* amount inputs: `AmountInput` in `src/presentation/components/FormField.tsx` (edit modal + Add Account initial balance) and `TransactionFormModal.handleAmountChange` (create). Both therefore accept digits plus at most one decimal separator and at most two decimals, and both are checked by the identical rule; `transactionForm/validation.ts` now delegates amount/description to the shared module and keeps only its own "Amount is required" wording for an empty box (so "required" still reads differently from "invalid"). `useSubmit` switched from `parseInt` to `parseAmountInput`, so two-decimal values survive a create instead of being truncated, and the create screen's grouped display preserves the decimals as typed instead of showing `100` for a typed `100.50`. Left explicitly unchanged: neither path enforces a maximum amount — no ceiling has ever existed in the app, so adding one is a product decision. Also unchanged (reported, not fixed): `TransactionEditModal.module.css` still contains pre-existing hardcoded hex fallbacks that predate this workstream.
- **Resolved:** 2026-10-17 — same commit as BUG-24 on `fix/calculation-audit` (see above); covered by the same 17 new unit tests, which assert that sanitizing and validating are one implementation shared by both forms.

---

## BUG-23: Loan overpayment is dropped from the loan record but booked in full as a repayment

- **Status:** fixed
- **Severity:** high
- **Found:** 2026-10-17 (during: calculation-logic audit of all modules)
- **Location:** `src/loans/application/LoanService.ts:104-127` (`recordRepayment`) + `src/loans/infrastructure/LoanDatabase.ts:168-190`
- **Description:** `applied = Math.min(remaining, loan.outstanding)` clamps the amount applied per loan and the leftover `remaining` is silently discarded, but the created transaction still carries the full `params.amount`. The loan stack therefore reports 100% settled while the ledger records more repaid than was lent, and no warning is shown. `LoanService.generateReport` derives outstanding from the transaction stream and can go negative (asserted at `src/loans/application/__tests__/LoanService.generateReport.test.ts:49`, `-2000`) while the stack clamps at `Math.max(0, …)` — two surfaces disagreeing about the same loan. Expected: either reject/warn on overpayment, or record the excess explicitly so both views agree.
- **Root Cause:** clamping was added to the loan rows without a matching rule for the transaction amount or user feedback.
- **Fix Approach:** user-confirmed **Option A**, read as "refuse the excess and tell the user" (the other half of that wording — booking the remainder as its own transaction — is a prepayment *feature* with its own statement treatment, so it was not invented here). `LoanService.recordRepayment` now totals the active outstanding across the loans it could pay down and throws a new `OverpaymentError{attempted, maximum}` **before any write**, so a refused repayment leaves every loan untouched instead of half-applied. `OverpaymentError` (`src/loans/domain/errors.ts`, re-exported from the `src/loans` public API) carries numbers rather than a sentence because the service has no locale/currency; the create form formats it with the user's own settings (`Only … is still outstanding for this borrower — reduce the amount.`) in the loan tab's existing `catch`, which already kept the form open. The ceiling is the borrower's **total** active outstanding, not the targeted lender's, because spillover onto other lenders is deliberate and covered by an existing test. Not done here: the same silent clamp reachable by **editing** a repayment upward is logged as BUG-40.
- **Resolved:** 2026-10-17 — on `fix/calculation-audit` (not merged yet). 4 new tests in `src/loans/application/__tests__/lenderRepayment.test.ts` (refuses above the total and writes nothing, reports the true ceiling while ignoring settled loans, still accepts paying off exactly everything, same guard on a targeted lender). `npm test` 14 files / 134 tests pass (was 130); typecheck PASS, lint 0 PASS, build PASS. `detect_changes` risk medium (changed symbol `recordRepayment`; affected processes `SettleLoanStack → LoanService`, `DeleteLoanStack → LoanService` — neighbouring paths surfaced by the class-level edit, not behaviour changes).

---

## BUG-19: Setup Wizard starting balances silently erased on next reload

- **Status:** fixed
- **Severity:** critical
- **Found:** 2026-10-17 (during: mobile UI audit — fresh guest profile, seeded accounts, reload)
- **Location:** `src/presentation/screens/SetupWizard.tsx:103` (`handleAddAccount` — `new Account(..., Number(accountDraft.balance))`) + `src/infrastructure/database/computeBalances.ts` / `SQLiteDatabaseService.recalculateBalances` (T-171 boot pass)
- **Description:** Wizard step 2 stores the "Starting balance" value directly on `accounts.balance` without creating an opening-balance transaction (the normal `AddAccountModal` flow, by contrast, saves the account with balance 0 and adds an `income` transaction tagged `isOpeningBalance: true`). On the next reload, boot's `recalculateBalances()` computes expected balances purely from the transaction stream (0 for a fresh account), sees 25,000 ≠ 0, and rewrites the row to 0. Observed: City Bank 25,000 + Cash Wallet 3,000 ("Total in Banks 28,000 BDT") → after one reload every surface (dashboard, member ledger, linked-accounts modal) reads 0 BDT. Expected: starting balances survive reload like normal-creation accounts. Severity = silent first-run data-wipe for every user who types a starting balance during setup.
- **Root Cause:** wizard saves starting balance as a raw account row field; boot balance math only replays transactions and treats the field as stale.
- **Fix Approach:** user-confirmed via deferred decision (user unresponsive; audit recommendation applied) — wizard `handleAddAccount` now saves the account with balance 0 and creates the `isOpeningBalance` income transaction exactly like `AddAccountModal`; boot replay then reproduces the balance, so nothing is rewritten. Live-verified: seeded 25,000 + 3,000 → reload → all surfaces still show 28,000 + both Opening Balance rows.
- **Resolved:** 2026-10-17 — on `dev`; typecheck PASS, scoped lint clean, unit 113/113 PASS, build PASS.

---

## BUG-18: False sync conflict on a single device

- **Status:** fixed
- **Severity:** high
- **Found:** 2026-10-17 (during: user report — conflict dialog while editing on one device only, no real data difference; mentions timestamp)
- **Location:** `decideSyncAction` + all four conflict-raising paths (`_maybeCloudSync`, `_cloudBootPull`, `reconcileAfterSignIn`, `checkRemoteUpdate` in `SQLiteDatabaseService.ts`) + `CloudUpdatePrompt.tsx` dialog copy
- **Description:** "Sync conflict — another device changed data" appears although only one device edits and both sides look the same. Expected: single-device states never raise a both-sides-moved choice.
- **Root Cause:** diagnosed 2026-10-17 (single tab + during-normal-use answers rule out multi-tab disagreement and sign-in/data-clear fingerprint loss): unconfirmed upload → stale fingerprint. An upload can land server-side while the client records failure (slow-network timeout on the response, stale verification read — BUG-15 timeouts made hangs fail, but a timed-out-while-successful upload still leaves meta stale). Next cycle the identical content triple-differs (local ≠ fingerprint, remote ≠ fingerprint) and `decideSyncAction` returns `conflict` — it never checks that local and remote are actually identical. The dialog's "Saved {time}" is then the user's own upload time, which is why the timestamp looks suspicious but meaningless.
- **Fix Approach:** user-confirmed (convergence guard) — `decideSyncAction` returns `idle` when local and remote hashes are identical regardless of fingerprint staleness; `_maybeCloudSync` heals the fingerprint + clears a same-state conflict on that path (conflict early-return moved after); NEW `healIfConverged()` re-verifies before `checkRemoteUpdate` re-alarms; sign-in reconcile refreshes stale fingerprints too; healed conflicts dismiss their own dialog. Genuine both-sides-moved states still ask.
- **Resolved:** 2026-10-17 — on `dev`; typecheck PASS, full lint 0 PASS, unit 113/113 PASS (convergence tests), build PASS.

---

## BUG-17: Sync asks to sign in again on every app open

- **Status:** fixed
- **Severity:** medium
- **Found:** 2026-10-17 (during: user report — every Sync-now tap after opening the app demands Google sign-in)
- **Location:** `src/infrastructure/database/GoogleAuth.ts` (`getValidToken` persistence + silent renewal) + `CloudSyncSection.handleSyncNow` fallback
- **Description:** Each fresh app open followed by Sync now pops the Google sign-in instead of reusing the previous session. Expected: within the token lifetime (and whenever silent renewal can succeed) sync proceeds with no popup.
- **Root Cause:** diagnosed 2026-10-17 (hours-later + same-URL answers rule out storage loss): the GIS implicit-flow token lives ~1h; on reopen the saved token is expired and silent `prompt:'none'` renewal fails, so every old session falls through to the interactive popup. Silent path is fragile by construction — GIS opens a real popup even for `none` (see BUG-15), so popup blockers kill the gesture-less boot attempt and third-party-cookie/FedCM blocks kill the Google-session reuse. Environmental checks (cookies, popup allow, test-user status) may restore silent renewal on their own.
- **Fix Approach:** user-confirmed (stretch + smooth) — `requestToken` now returns the real `expires_in` lifetime instead of assuming 1h (all three grant paths); NEW `renewBeforeExpiry()` silently renews inside the final 10-min window (activation-gated, throttled, backoff-honoring, expired delegates to the normal path); NEW `ensureProactiveRenewal()` activity listener wired once in `AppLayout`. Long-idle reopens still need one tap (implicit-flow platform limit, no backend).
- **Resolved:** 2026-10-17 — on `dev`; typecheck PASS, full lint 0 PASS, unit 112/112 PASS (5 new BUG-17 tests), build PASS.

---

## BUG-16: Google popup auto-closes with no callback; Sync-now bar stuck at 75%

- **Status:** fixed
- **Severity:** high
- **Found:** 2026-10-16 (during: user report — header sync tap opened Google popup that auto-closed; Settings Sync now progress stuck half-done)
- **Location:** `src/infrastructure/database/GoogleAuth.ts` (`signIn`, `getValidToken`, `refreshInteractive`, `loadGis`) + `src/presentation/components/settings/CloudSyncSection.tsx:93` (`handleSyncNow` stage)
- **Description:** Tapping sync opens the Google sign-in popup which closes by itself without signing in. Tapping Sync now in Settings then leaves the progress bar stuck at 75% ("Syncing your data…") forever — no error, no recovery without reload. Expected: a closed/cancelled popup always settles into an error message and clears the bar.
- **Root Cause:** GIS token promises (`new Promise` around `requestAccessToken`) have no timeout and assume the callback always fires; `loadGis()` likewise never times out. When the popup dies without a callback (unauthorized origin, blocker/FedCM kill, dead-session edge), the await hangs forever so `setStage(null)` never runs. BUG-15 added network timeouts but NOT GIS-callback timeouts — this is the remaining hole. Trigger-side candidates: opened URL not in Google Console authorized origins, popup/FedCM blocking, third-party cookies off.
- **Fix Approach:** user-confirmed (timeouts + config check) — shared `requestToken` helper races every GIS callback against a timer (60s interactive, 10s silent; script load 15s); silent timeout settles as backoff-null, interactive timeout rejects so the bar always clears; sign-in timeout maps to an actionable origin/blocker error instead of the cancel copy.
- **Resolved:** 2026-10-17 — on `dev`; typecheck PASS, full lint 0 PASS, unit 107/107 PASS (3 new BUG-16 timeout tests), build PASS.

---

## BUG-10: Nested collapsed disclosure leaks content (Google Drive Sync sliver)

- **Status:** fixed
- **Severity:** medium
- **Found:** 2026-10-16 (during: settings refresh S-2 verification, user report "Drive option going behind")
- **Location:** `src/presentation/components/settings/SettingsDisclosure.module.css:111` (`.trayOpen .trayInner`); visible in `BackupCard.tsx` (Google Drive Sync nested inside Backup & Storage card)
- **Description:** The collapsed Google Drive Sync section shows a clipped sliver of its body text ("Online sync is not set up…", cut mid-line) spilling into the Engine Health area. Top-level collapsed cards measure 0px; the nested tray measures ~29px. Expected: collapsed = 0px, nothing visible.
- **Root Cause:** `.trayOpen .trayInner` is a descendant selector — the open outer card's rule also matches the nested closed disclosure's trayInner, giving it open padding (12/16/16). The padding inflates the `0fr` grid track so one text line leaks. Any future nested disclosure would hit the same.
- **Fix Approach:** user-confirmed — scope the selector to `.trayOpen > .trayInner` (direct child) so open padding never reaches nested closed trays.
- **Resolved:** 2026-10-16 — one-selector fix on `feature/setup-settings-refresh`; verified live (nested Drive tray 29px → 0px, top-level trays unaffected); CHANGELOG entry deferred to `dev` merge.

---

## BUG-15: Background silent renewals spam blocked popups; Sync now bar sticks

- **Status:** fixed
- **Severity:** high
- **Found:** 2026-10-16 (during: user report — Sync-now progress never finishes + console shows 6× `GSI_LOGGER: Failed to open popup window … prompt=none … Maybe blocked by the browser?`)
- **Location:** `GoogleAuth.getValidToken()` silent path (called from boot/flush background paths) + `CloudSync` Drive fetches (no timeouts)
- **Description:** (1) Every background silent renewal opens a REAL popup even with `prompt:'none'`; outside user gestures the blocker kills it, so after the hourly token dies the app spams doomed popups on every flush/poll instead of settling into 'reconnect'. (2) `syncNow`'s Drive fetches have no timeout — on a hanging network the Sync-now progress bar sticks at 75% forever instead of failing into an error state.
- **Root Cause:** silent GIS renewal retried unconditionally per call with no per-session backoff; network layer assumes failure, never hangs.
- **Fix Approach:** (1) per-session silent-renewal backoff in `getValidToken` — one failure stops background GIS attempts until explicit sign-in/refresh succeeds or sign-out (explicit taps always attempt); (2) 30s `fetchWithTimeout` on all 6 Drive calls + profile fetch, so hangs surface as errors and the bar always completes.
- **Resolved:** 2026-10-16 — on `feature/setup-settings-refresh`; typecheck + scoped lint clean, unit 94/94 (backoff + timeout tests), e2e cloud-sync 4/4; CHANGELOG entry deferred to `dev` merge.

---

## BUG-14: Next-morning re-auth popup opens then closes by itself

- **Status:** fixed
- **Severity:** medium
- **Found:** 2026-10-16 (during: user report — signed in last night, morning Sync-now shows Google popup that auto-closes)
- **Location:** `src/infrastructure/database/GoogleAuth.ts:215` (`signIn`) + `:324` (`refreshInteractive`) — both `requestAccessToken({ prompt: '' })`
- **Description:** Access tokens live ~1h (GIS implicit flow, no refresh tokens); overnight the persisted token expires and silent `prompt:'none'` renewal fails (dead Google session / blocked third-party cookies). The explicit-tap fallback opens the popup with `prompt:''`, which fails closed (instant error, popup auto-closes) instead of offering the account chooser. Expected: tapping Sign in / Sync now always presents the chooser.
- **Root Cause:** `prompt:''` lets Google attempt silent issuance inside the popup and die with no UI; explicit user taps need `prompt:'select_account'`.
- **Fix Approach:** explicit taps (`signIn`, `refreshInteractive`) now request `prompt:'select_account'` — chooser always offered; silent `prompt:'none'` path untouched for background callers.
- **Resolved:** 2026-10-16 — on `feature/setup-settings-refresh`; typecheck + scoped lint clean, unit 92/92 (prompt assertions added/updated); CHANGELOG entry deferred to `dev` merge.

---

## BUG-13: Splash progress bar vanishes mid-splash, never shows completion

- **Status:** fixed
- **Severity:** low
- **Found:** 2026-10-16 (during: user report — bar shows "Starting…" then nothing until app loads)
- **Location:** `src/presentation/components/SplashScreen.tsx:80` (`{!ready && showProgress && ...}`)
- **Description:** On boots slower than 600ms the progress bar appears, but unmounts the instant `ready` fires — while the splash lingers ~800ms more for typing + fade. Users see a frozen "Starting…" flash, never staged progress or completion. Expected: bar stays through fade-out showing 100%.
- **Root Cause:** `!ready` in the render gate unmounts the bar (and its final 100%/Finalizing paint, batched with `ready`) before the fade completes. ProgressBar itself applies every update (T-165) — it just never stays mounted to show them.
- **Fix Approach:** render gate `{showProgress && ...}` with `ready ? 100/'Ready' : percent/status` — bar stays mounted through typing + fade showing completion.
- **Resolved:** 2026-10-16 — one-condition fix on `feature/setup-settings-refresh`; NEW e2e `17-splash` green (delayed engine → staged labels → Ready visible through fade → app loads); CHANGELOG entry deferred to `dev` merge.

---

## BUG-12: Startup timed out — recovery screen after dev restart / sign-out-erase window

- **Status:** fixed
- **Severity:** high
- **Found:** 2026-10-16 (during: user manual test — Database Error "Startup timed out. Your data may need recovery." with restore auto-backup / Start Fresh options)
- **Location:** boot init path (`getDatabase`/`initDatabase`, splash watchdog) — possibly connected to sign-out-erase `resetStorage()` on `feature/setup-settings-refresh`
- **Description:** App boots into the Database Error recovery screen instead of normal startup. Observed after the dev-server restart / sign-out-erase testing window. Expected: normal boot to dashboard/wizard.
- **Triage 2026-10-16:** loaded `/` read-only via probe — boots clean to dashboard, all 5 members + balances present, 0 console errors. Data is NOT wiped (rules out a completed sign-out-erase) and current boot is healthy. Server responds 200; repeat probe also clean — failure is isolated to the user's browser tab (hung boot / stale service worker / stuck recovery screen), not server or data. Awaiting what the tab shows.
- **Triage 2026-10-16 (2):** user confirms Playwright (clean profile) loads perfectly, normal Chrome errors repeatedly → profile-specific stored state (their OPFS/IDB/SW), not server or code. Error text is the watchdog ("Startup timed out") = a >15s HANG, not a thrown init error. Next: user tries Restore Latest Backup (safe) + shares console errors + storage size.
- **Triage 2026-10-16 (3):** restore completed (console clean) but after minutes-long load the app shows the SETUP WIZARD = restored DB has no members (+ setupComplete false). Mechanism: `restoreNewestSnapshot()` restores slot 0 = newest ring entry — and `resetStorage()`/empty flushes snapshot the EMPTY db into slot 0, so newest ≠ good data. Older slots may still hold the real data. Also user's dev server is DOWN (vite WS "server connection lost" in their console) — must restart and leave running. Next: snapshot inventory from their console (slots/times/sizes + settings flag), then restore the correct older slot; DO NOT enter wizard data yet (new snapshots rotate the ring).
- **Root cause 2026-10-16 (4, user-confirmed trigger: AFTER my sign-out-erase):** two defects in my path: (1) `resetStorage()` flushes the empty schema THROUGH the snapshot ring — slot 0 becomes an empty snapshot, so any later "Restore Latest Backup" lands on an empty DB → wizard. The sign-out wipe itself worked (e2e green); (2) recovery screen offers ONLY newest slot, no way to pick an older one. Fix: suppress snapshot during reset flush + exact-slot restore + slot picker UI + watchdog message names the stalled stage. Server flapping (repeated :3000 kills) explains the hangs/load delays.
- **Root Cause:** (unknown until diagnosed — candidates: OPFS state left by `resetStorage().clearAll()` + re-init; splash watchdog firing on slow ID-less/GIS boot; unrelated OPFS corruption)
- **Fix Approach:** user-confirmed direction (make recovery work + app loads to wizard): (1) `resetStorage()` suppresses the snapshot ring while flushing the empty schema — slot 0 can never be an empty snapshot again; (2) NEW `restoreSnapshotExact()` on the port/service (no fallback, per-slot errors); (3) recovery screen lists every slot with time + exact restore buttons + truthful Start Fresh copy ("resets to empty"); (4) watchdog message names the stalled boot stage.
- **Resolved:** 2026-10-16 — full computer restart cleared it; hosted + dev apps both load normally. Root cause was OS/machine-level (stale loopback sockets, zombie `vite`/Chrome processes from repeated :3000 kills, or a hung profile network service) — never app code or data: clean profiles always booted, and no data was lost. All hardening shipped along the way stays (slot picker, exact restore, no empty snapshots, boot/storage timeouts, busy states, guest sync entry, sign-out-erase). Lesson: after 2–3 kill/restart cycles, reboot before blaming the app. CHANGELOG entries ride with the `dev` merge.

---

## BUG-11: Primary Member uses native select (design mismatch); effect is invisible
- **Verification 2026-10-16:** typecheck PASS, scoped lint clean, NEW e2e `16-recovery` green (forced engine failure → Database Error UI + actions, slot list degrades without crashing), fresh-profile boot lands on the 4-step wizard with 0 errors. User action still needed: restart dev (was down), reload normal Chrome — expect the wizard (device was wiped by their sign-out, as requested) — then sign in / re-setup; older slots only help if they predate the wipe.
- **Root cause 2026-10-16 (4, from pasted screen):** stall was at boot stage `Starting…` = the sql.js engine file never finished loading (dead/restarting server), and Start Fresh silently no-ops without the engine (needs storage+SQL) → dead-end loop. Fixed: `wipePersistedStorage()` engine-free wipe (OPFS files + LS keys + cloud-sync IDB; auth/settings kept) wired to Start Fresh + `setupComplete:false` + reload; engine download now has a 10s timeout with an actionable message ("is the dev server running?") instead of a 15s mystery hang.
- **Triage 2026-10-16 (5):** user confirms MCP (clean profile) loads, normal Chrome still fails → 100% profile-local (SW/OPFS/IDB/extensions), server+code exonerated. Discriminator: incognito load test + exact current message (new code names the stalled stage).
- **Triage 2026-10-16 (6):** all 4 profile steps exhausted (single tab, hard refresh, SW unregistered, extensions off), other browsers fine → remaining suspect is the origin storage APIs themselves hanging (no error, just pending) — the one boot path with zero timeout. Fixed: 12s `withStorageTimeout` around adapter init + main read + snapshot recovery + slot-list load; hung origin now fails fast into the working Start Fresh instead of the 15s watchdog loop.
- **Triage 2026-10-16 (7):** user clarifies device is empty (expects wizard) but recovery buttons appear dead. Cause: recovery actions had no busy feedback and could hang silently on the same poisoned storage (wipe awaited hung stores forever; restore loop uncapped). Fixed: per-store 8s timeouts with a `WipeReport` (opfs/local/cloudMeta) + manual-clear guidance naming failed stores; all restore paths capped; Restoring…/Wiping… busy states; actions mutually disabled while one runs.
- **Triage 2026-10-16 (8):** hosted STABLE version also fails in the SAME single Chrome profile, works in user's other profiles. Different origin (separate OPFS/IDB/SW/cache) + released code (no branch changes) → exonerates dev server, all recent code, AND origin site data. Remaining suspects are profile-global: extensions, flags/policies, GPU/WASM environment. Next: exact hosted failure text + console, extension list diff.
- **Triage 2026-10-16 (9):** hosted shows the same 15s watchdog on OLD released code → hang is in long-stable paths (engine/storage/balances), profile does it to every origin. Per-profile network layer is now prime suspect: Chrome proxy and Secure-DNS settings are per-profile (a dead proxy / dead DNS provider hangs every fetch on every site, matching both origins). Extension-disable still unconfirmed. Next: confirm extensions all-off, proxy + SecureDNS state, chrome://version command line.

---

## BUG-11: Primary Member uses native select (design mismatch); effect is invisible

- **Status:** fixed
- **Severity:** low
- **Found:** 2026-10-16 (during: settings refresh, user report "dropdown not matching + function not working")
- **Location:** `src/presentation/components/settings/sections/MoneyRegionFields.tsx:47` (native `<select>`)
- **Description:** The Primary Member dropdown is a browser-native select while every other picker in the app uses the modal-picker pattern (DESIGN_IDENTITY §9 deprecates native selects) — popup styling/behavior doesn't match. Separately, setting it changes nothing visible: it only attributes new transactions' memberId (`transactionForm/useSubmit.ts:52`), so users can't tell it worked.
- **Root Cause:** (design) native select never migrated when T-155 established the picker pattern; (perception) no helper copy and no visible confirmation of what Primary Member does.
- **Fix Approach:** user-confirmed modal picker — NEW `MemberPicker` (trigger + overlay + list, own tokens-only CSS, reduced-motion guard) in `MoneyRegionFields`, plus "New transactions belong to this member." helper.
- **Resolved:** 2026-10-16 — on `feature/setup-settings-refresh`; verified live (open → pick Namira → Save → id persisted + trigger label updates; reset to null after); CHANGELOG entry deferred to `dev` merge.

---

## BUG-9: Big amounts clipped on the left in Recent Transactions

- **Status:** fixed
- **Severity:** medium
- **Found:** 2026-10-02 (during: `feature/ui-polish` verification, page feedback)
- **Location:** `src/presentation/screens/Dashboard.module.css` `.txAmount`; `LedgerTable.module.css` `.debit/.credit/.balance`
- **Description:** Long amounts (e.g. 7+ digits + arrow + currency) exceed the fixed 100px amount cell; the cell can't shrink and content is nowrap right-aligned, so digits overflow to the left and get cut. Expected: full amount always visible.
- **Root Cause:** Fixed-width amount column sized for small numbers; ledger cells were additionally center-aligned so overflow clipped both sides with no readable anchor.
- **Fix Approach:** owner-approved scope (dashboard + ledgers) — dashboard cell `width` → `min-width` (grows, description flexes); ledger amount cells `center` → `right` so leading digits + ellipsis stay readable. NOTE: `minmax` tracks were considered for ledgers but rejected — header and rows are separate grids sharing the template, so content-sized tracks would misalign them.
- **Resolved:** 2026-10-02 — two CSS-only edits on `feature/ui-polish`; build + typecheck green; impact LOW (LedgerTable: 3 render-only consumers).

---

## BUG-8: Dashboard "New Transaction" icon + label wrap to two lines

- **Status:** fixed
- **Severity:** low
- **Found:** 2026-10-02 (during: app-wide button-animation rollout verification, page feedback on `/`)
- **Location:** `src/presentation/screens/Dashboard.tsx:54` (`actBtn actPrimary`)
- **Description:** The "New Transaction" button shows its plus icon and label stacked on two lines instead of one row. Expected: icon + label side by side with the 8px flex gap.
- **Root Cause:** The rollout wrapped the svg + text in a single `.anim-target` span inside the row-flex `.actBtn` (`gap: 8px`) → flex gap lost, inline content wraps.
- **Fix Approach:** split into two `.anim-target` spans sharing one replay key (same pattern as the MemberList/OtherLedgersIndex card fix).
- **Resolved:** 2026-10-02 — split spans committed on `feature/ui-polish`; tree-wide audit confirms no other svg+text single-span wrappers; typecheck + eslint clean.

---

## BUG-5: Account card text unreadable in light mode (+ missed on-primary whites)

- **Status:** fixed
- **Severity:** medium
- **Found:** 2026-10-02 (during: Phase 17 follow-up, user report)
- **Location:** `AccountCard.module.css` `.card`/`.actions`; filter/add buttons in `OtherLedgerDetail`, `GroupLedgerScreen`, `GroupsListScreen`, `MemberProfile`
- **Description:** Account cards keep their fixed dark gradients in light mode, but `.name`/`.balance`/`.type` inherit theme ink → dark text on dark card. Card action buttons use theme-secondary (same failure). Separately, several solid-primary buttons still use hardcoded white (`filterPillActive`, `addBtn:hover`, `obBtn`, `filterIconBox`) — missed in the T-137 on-primary sweep, breaking under gold/teal accents. Also `.card:active` paints a wash that stomps the gradient (same pattern as BUG-4).
- **Root Cause:** Card chrome never declared its own ink color (relied on dark-mode body text); sweep only covered gradient backgrounds, not solid-primary ones.
- **Fix Approach:** owner-approved option A (dark cards, white ink) — `.card` pins `color:#fff`, actions go white/white-hover, `:active` becomes press-scale instead of wash; missed solid-primary whites swept to `var(--color-text-on-primary)`.
- **Resolved:** 2026-10-02 — fix commit on `feature/theme-accent`; verified live on demo.db (light mode: real card gradient bg + all-white text via computed styles). CHANGELOG entry deferred to `dev` merge.

---

## BUG-3: Accounts list shows stale balance (0) right after Add-Account

- **Status:** fixed
- **Severity:** low
- **Found:** 2026-08-24 (during: BUG-2 reproduction testing)
- **Location:** `AddAccountModal.tsx` handleSave → `useAccountStore.accounts`
- **Description:** After creating an account with an initial balance, the in-memory accounts store still reported the pre-transaction snapshot (balance 0) because only the transactions store was updated; the UI corrected itself on next remount/refetch.
- **Root Cause:** Modal awaited `saveAccount` + `addTransaction` but never re-fetched accounts.
- **Fix Approach:** owner-approved — call `fetchAccounts()` after the opening-balance transaction in `handleSave`.
- **Resolved:** 2026-08-24 — commit adds `await fetchAccounts()`; verified live (immediate balance 777 visible post-save, no reload).

---

## BUG-4: Dashboard "+ New Transaction" label unreadable on hover in light mode

- **Status:** fixed
- **Severity:** low
- **Found:** 2026-10-02 (during: Phase 16 light-mode verification, user report)
- **Location:** `src/presentation/screens/Dashboard.module.css` `.actBtn:hover` vs `.actPrimary`
- **Description:** In light mode, hovering the gradient "+ New Transaction" button washes the label out. Observed: hover background turns near-white while the label stays white. Expected: gradient persists on hover with a glow/opacity shift, label stays readable.
- **Root Cause:** `.actBtn:hover` (specificity 0,2,0) sets a wash `background`, which beats `.actPrimary`'s gradient (0,1,0); `.actPrimary:hover` only sets `opacity`, so it never restores the background. In dark mode the wash-over-dark stayed readable, which hid the defect.
- **Fix Approach:** owner-approved option A (scoped variant hover) — `.actPrimary:hover` re-asserts the primary gradient + opacity/glow, matching every other gradient button.
- **Resolved:** 2026-10-02 — fix commit on `feature/theme-accent`; verified live (light-mode hover keeps gradient + white label, screenshot + computed-style check). CHANGELOG entry deferred to `dev` merge.

---

## BUG-2: App "restarts" while creating a new account under a member

- **Status:** wontfix
- **Severity:** high
- **Found:** 2026-08-24 (during: user manual test report)
- **Location:** Add-Account flow (MemberProfile → AddAccountModal)
- **Description:** App appeared to restart while creating an account under a member.
- **Root Cause:** Could not reproduce in current build (v1.0.0+): scripted E2E run created an account under a member with **no reload** (page marker survived), correct member link, and correct persistence (opening balance 500 + Opening Balance transaction verified after reload). Strongest explanation: Vite dev-server auto-restarts/full-reloads during the recent heavy editing sessions — browser tabs auto-refreshed mid-action, which looks exactly like an app restart. Production/PWA builds have no such trigger.
- **Fix Approach:** none required for the app. If it recurs outside dev-server sessions, capture the time + console state and reopen.
- **Resolved:** 2026-08-24 — closed as dev-environment artifact; see BUG-3 for the real (minor) issue found during this investigation.

---

## BUG-1: Real family names and financial PDF persist in tracked docs and git history

- **Status:** fixed
- **Severity:** high
- **Found:** 2026-08-24 (during: full-project PII name audit requested by owner)
- **Location:** `Project_plan/Financial_Review.md` (25 hits), `Project_plan/*.md`, `DESIGN_FILES/*.html`, `DESIGN.md`, `docs/PRD.md`, `AGENTS.md`, `session_log.md`, and **git history**: PDF blob added in `f9f802a`, removed at HEAD by `68f3771`, still reachable from `master`
- **Description:** SECURITY.md §5 forbids real person names tied to financial figures. Full names were present across 14+ tracked files and an exported loan-ledger PDF remained extractable from history. Runtime code was already clean.
- **Root Cause:** Scaffolding docs authored from the family's real spreadsheet audit; mockups reused real member names; data PDF slipped into one fix commit before `.gitignore` covered `USER_DATA/`.
- **Fix Approach:** owner-approved Option B2 — full `git filter-repo` rewrite on a mirror clone: USER_DATA paths purged + all family/counterparty names replaced with role placeholders across every commit; all refs force-pushed.
- **Resolved:** 2026-08-24 — history rewrite (all SHAs replaced; pre-rewrite backup bundle `C:\Dev_Projects\moneyflows-backup-pre-rewrite.bundle`; post-rewrite scan shows 0 tracked files with real names). Residual platform caveat documented in `docs/audit/PII_NAMES_AUDIT_2026-08-24.md` §7.

---

## BUG-46: A loan write made after an earlier flush was dropped on reload

- **Status:** fixed
- **Severity:** high
- **Found:** 2026-10-18 (during: BUG-40 live verification — an accepted edit moved the ledger but the loan came back unchanged after the reload)
- **Location:** `src/infrastructure/database/SQLiteDatabaseService.ts` (`_scheduleFlush` never cleared its flag; `markDirty`; `flush` clears `dirty`; the lifecycle flush is gated on `dirty`) and `src/loans/infrastructure/LoanDatabase.ts` (`run()` writes straight into the raw sql.js database that `getSqlJsDb()` hands out)
- **Description:** A loan create / repayment / settle / edit-sync executes SQL on the raw sql.js database and never announced itself, and the coalesced-write path was effectively one-shot per page load, so a loan write could stay in the in-memory copy and vanish on reload. Observed live: editing a repayment from 5,000 to 20,000 saved the transaction and ran `syncLoanTransaction` (the row read back inside the same page as `outstanding 0 / settled`), yet after a reload the loan still read 15,000 outstanding / 25% repaid. Order-dependent, which is why it hid: `createLoan` and `recordRepayment` write the loan rows *before* their `saveTransaction()` call, so that transaction's own flush carried them out; the edit path writes the transaction first and the loan second, and `settleLoan` writes no transaction at all — both lost the loan side. Expected: every write is persisted, whichever module performed it.
- **Root Cause:** two things, one symptom. (1) `_scheduleFlush` set `flushScheduled = true` and nothing ever cleared it, so after the first scheduled write of a page load every later `markDirty()` was a silent no-op — the dirty flag stopped meaning "will be written". (2) `LoanDatabase` writes to the same database but had no link back to the service that owns flushing, so even a working scheduler would not have known a loan write had happened. Instrumented runs pinned it: the flush that followed the loan write logged, then never reached the storage adapter, while the exported bytes after the write were byte-identical to those before it (full-content fingerprint), and the reload read exactly that older copy. The `pagehide` safety net does not cover this either — during teardown the write lock is not granted, so the flushes fired on reload logged and wrote nothing.
- **Fix Approach:** both halves, smallest first: the scheduled flag is cleared as the flush starts (so a change that lands mid-flush schedules a follow-up instead of being dropped), and `LoanDatabase` takes an `onWrite` callback that `LoanService` wires to a now-public `markDirty()` — `getSqlJsDb()` has exactly one consumer, so that closes the whole raw-write surface. Chose this over routing loan SQL through `IDatabaseService` (a much larger refactor of the module Phase 7 deliberately gave its own SQL) and over always flushing on `pagehide` (which hides the lie and still loses the write when the page is killed without it).
- **Resolved:** 2026-10-18 on `fix/calculation-audit` (not merged yet). Evidence: 3 new unit tests for the coalescing contract (one write per burst, a later change always writes, repeated writes keep flushing) and 3 for the announcement contract (`LoanDatabase` announces every write, still writes without an owner listening, and `LoanService` wires it to `markDirty`); **mutation-verified** — restoring the sticky flag fails 2 coalescing tests, dropping the announcement fails 2 wiring tests. Live (throwaway spec, deleted, never committed): with a seeded legacy-shaped repayment linked to a loan, the 5,000 → 20,000 edit now settles the loan and **survives a reload** (Loans screen reads nothing outstanding both before and after), and lowering it back to 5,000 restores 15,000 outstanding / active. Typecheck / lint / build PASS; **203 unit tests** (was 187).

---

## BUG-40: Editing a repayment upward silently clamped the loan instead of refusing (BUG-23's second door)

- **Status:** fixed
- **Severity:** medium
- **Found:** 2026-10-17 (during: BUG-23 fix — tracing every write path that changes `loans.outstanding`)
- **Location:** `src/loans/application/LoanService.ts` (`syncLoanTransaction`), new `src/loans/domain/repaymentEdit.ts` + `RepaymentEditError` in `src/loans/domain/errors.ts`, reached from `src/presentation/modals/TransactionEditModal.tsx` when a linked repayment is edited
- **Description:** BUG-23's overpayment is refused on the create path, but the **edit** path held the same silent clamp: `loan.outstanding -= diff` followed by `Math.max(0, …)`. Editing an existing repayment *upward* past what the loan still owes raised the amount on the ledger while the loan record stopped at zero — the same "ledger says more was repaid than the loan received" divergence, reachable through an ordinary edit. The mirror case was wrong too: cutting a repayment below what had actually been repaid drives `outstanding` above `principal`, which every "recovered" figure then renders as negative.
- **Root Cause:** `syncLoanTransaction` applied a delta to the single linked loan and clamped, treating that loan as the only one the transaction could have touched and never asking whether the movement was possible at all.
- **Fix Approach:** the same shape as BUG-23, on a shared rule. `repaymentEditViolation(loan, oldAmount, newAmount)` is a pure function returning the numbers (direction, room, ceiling/floor) rather than a sentence: a raise is limited by what is still outstanding, a cut by what has actually been repaid (`principal - outstanding`), and `null` means the edit fits. `LoanService.assertRepaymentEditAllowed` throws a typed `RepaymentEditError` carrying those numbers, and the edit modal calls it **before** writing the transaction — the transaction write and the loan sync are separate steps, so checking afterwards would leave the edited amount on the ledger with the loan clamped, which is the bug. The modal formats the numbers with the user's locale and currency and stays open with the message, exactly as the create path does. `syncLoanTransaction` refuses the same way instead of clamping, so the rule cannot be bypassed. The allocation question this bug depends on (one `loanRef` per transaction vs a recorded split) is deliberately *not* decided here — it is logged as BUG-47 with options.
- **Resolved:** 2026-10-18 on `fix/calculation-audit` (not merged yet). Evidence: 13 new unit tests (7 for the pure rule including both boundaries and a settled loan, 6 for the service: over-raise and over-cut refused with **nothing written**, an absorbed raise applied, a raise that brings the loan to zero settling it, `assertRepaymentEditAllowed` returning quietly for a fitting edit / no ref / unknown loan, and lending edits still moving principal and outstanding together); **mutation-verified** — restoring the clamp fails 4 of them, disabling the cut limit fails 1. Live (throwaway spec, deleted, never committed) drove the real modal against a seeded legacy-shaped repayment (only shape that carries a `loanRef` today, see BUG-47): raising 5,000 → 25,000 was refused with "Only 15,000 BDT is still owed on this loan — the repayment can be raised to at most 20,000 BDT.", the modal stayed open, and reopening showed the untouched 5,000; raising to exactly 20,000 was accepted and settled the loan; lowering back to 5,000 was accepted and reactivated it. Typecheck / lint / build PASS; **203 unit tests** (was 187).
---

## BUG-47: A repayment recorded no loan reference, so editing one never reached the loan

- **Status:** fixed
- **Severity:** medium
- **Found:** 2026-10-18 (during: BUG-40 live verification — the guard could not be triggered from a repayment the current flow created)
- **Location:** `src/loans/application/LoanService.ts` (`recordRepayment` built its transaction with `loanRef` undefined; `syncLoanTransaction`/`assertRepaymentEditAllowed`), new `src/loans/domain/repaymentAllocations.ts` and `reapplyRepayment`, consumer `src/presentation/modals/TransactionEditModal.tsx`
- **Description:** `createLoan` stamps `loanRef = loan.id` on the `lend` transaction, so editing a loan's amount moved principal and outstanding together. `recordRepayment` stamped **nothing**: a repayment pays one loan first and lets the remainder spill onto the borrower's older loans, so there is no single loan to point at — and the split that was computed and applied was then thrown away. Editing such a repayment updated the ledger while the loans kept their old outstanding: a silent no-op (`syncLoanTransaction` returned immediately), which is the same ledger/record divergence BUG-40 refuses in the other direction. It also meant BUG-40's guard was reachable only from data written before the unified loan system, so its live verification had to use a seeded legacy-shaped row.
- **Root Cause:** the allocation was transient. A repayment can touch several loans at once and the transaction model records one optional `loanRef`, so the only truth about the split existed in the loop that applied it.
- **Fix Approach:** record the split where the money went — `metadata.allocations: [{ loanId, amount }, …]` on the repayment transaction, in the order it was applied (the `metadata` column already existed, so no migration, and the same shape serves the Other Ledgers V2 dual-post). An edit now has something exact to reverse: `reapplyRepayment` gives every recorded loan back precisely what this repayment took, then walks the new amount over the **same loans in the same order**, so a smaller repayment pays the same loans first instead of rearranging them, and a raise continues with the borrower's remaining loans oldest-first exactly as `recordRepayment` allocates. `assertRepaymentEditAllowed` judges the two shapes it can see: a recorded split can be reversed, so a cut always fits and a raise is limited by what the borrower's loans still owe between them (message scoped "across these loans"); a bare legacy `loanRef` keeps the conservative single-loan rule from BUG-40. When one loan absorbed the whole repayment it is also stamped as `loanRef`, the way `createLoan` does, so the detail view and `deleteLoan` keep working. Only rows whose figures actually move are written, with the same timestamp as every other write (BUG-35).
- **Resolved:** 2026-10-18 on `fix/calculation-audit` (not merged yet). Evidence: 11 new unit tests — reading/recording a split (well-formed, order preserved, malformed entries ignored, other metadata keys kept), recording from `recordRepayment` (spillover records the split and no single reference; a single-loan repayment records both), and the edit path (a cut revives the settled loan and re-pays in the recorded order; a raise re-applies over the same loans; an unchanged amount writes nothing; a since-deleted loan is skipped without losing the rest; the raise ceiling is refused with `scope: 'loans'` and its boundary allowed; the sync refuses too, without persisting the reversal). **Mutation-verified twice** — ignoring the recorded split in the sync fails 4 tests, and not recording it in `recordRepayment` fails 2. Typecheck / lint (`--max-warnings 0`) pass; **217 unit tests** (was 206). The existing loan/ledger specs (`05-other-ledgers`, `06-loans`, `14-loan-rename`) still pass (4 passed). Known limitation, deliberate: `deleteLoan` still removes only transactions carrying `loanRef`, so a loan deleted while a *split* repayment paid part of it leaves that repayment's share allocated to it — the split has no dialog of its own yet, and reversing one of several loans is a design call rather than a repair. **Not yet run live: the edit flow through the UI (wizard repayment → edit → loans move) — the wiring is typechecked and unit-covered, but this is the one verification still outstanding for BUG-47.**

---

## BUG-21: Dashboard metric chips used two different formulas under one "vs last month" label

- **Status:** fixed
- **Severity:** high
- **Found:** 2026-10-17 (during: calculation-logic audit of all modules)
- **Location:** `src/presentation/screens/dashboard/useDashboardData.ts` (the four trend formulas), `src/presentation/screens/dashboard/sections.tsx` (four duplicated trend lines), new `src/presentation/screens/dashboard/metricTrend.ts` + new `src/core/domain/balanceEffect.ts`; `src/infrastructure/database/computeBalances.ts` now delegates to the shared rule
- **Description:** The four metric cards computed their trend from inconsistent inputs: `prevAssets = totalAssets - thisMonthNet` and `prevCash = cashInHand - thisMonthNet` (this month's net), but `prevBanks = totalInBanks - lastMonthNet` and `prevLoans = activeLoansOutstanding - lastMonthNet` (last month's net). All four chips read "vs last month". `loansChange` subtracted an income/expense net from a loan stock, which is not a comparable quantity, and `thisMonthNet`/`lastMonthNet` are family-wide yet were applied to single buckets — so an expense paid from a bank account also moved the Cash-in-Hand baseline the money never touched.
- **Root Cause:** two formulas evolved side by side (assets/cash moved to month-to-date, banks/loans kept last month's net) and the shared label was never updated; each chip had its own inline copy of the trend markup, so nothing forced them to agree.
- **Fix Approach:** one agreed definition, applied to all four: **each metric is compared with its own value at the end of last month** — its current value minus the movement of *its own* accounts since then (and, for the loans chip, of the loans stock itself: `lend` in, `repay` out). The per-transaction sign rule moved into `src/core/domain/balanceEffect.ts` (`balanceEffects`, `loanStockDelta`) so the dashboard trends and the boot balance reconciliation (`computeBalances`, which now delegates to it) cannot drift apart; `metricTrend.ts` does the arithmetic. A percentage of a zero-or-negative baseline is not readable, so those chips show the change in currency instead of a nonsense figure. The four duplicated trend spans became one `TrendLine` component, which is what keeps the shared wording true.
- **Resolved:** 2026-10-30 on `fix/calculation-audit` (not merged yet). Evidence: 10 new unit tests — the trend arithmetic including the currency fallback for a base of zero or below, `accountMovement` for every balance-effect shape (income, expense, transfer, lend, repay, unattributable types, accounts outside the set), `loanMovement`, and the regression itself: a 5,000 expense paid from the bank leaves Cash-in-Hand's baseline at 10,000 with a zero delta while the bank's baseline moves to 25,000 with −5,000. **Mutation-verified** (dropping the account-set filter fails 3 tests, including the regression). `impact` on `computeBalances` reported **LOW** risk (one direct caller, `recalculateBalances`). Live: a throwaway Playwright spec (deleted, never committed) opened the seeded dashboard and read the four cards — `Cash in Hand −6,000 BDT | 0 BDT vs last month`, `Total in Banks 70,000 BDT | 0.0% vs last month`, `Active Loans 0 BDT | 0 BDT vs last month`, `Total Assets 64,000 BDT | 0.0% vs last month` — no `NaN`/`undefined`, and the negative-cash card correctly took the currency fallback. Typecheck / lint (`--max-warnings 0`) / build pass; **227 unit tests** (was 217).

---

## BUG-25: Loan movements are counted as income and expenses in every "net" figure

- **Status:** wontfix (product decision, 2026-10-30)
- **Severity:** medium
- **Found:** 2026-10-17 (during: calculation-logic audit of all modules)
- **Location:** `src/core/domain/transactionCategory.ts` (`INCOME_TX_TYPES` / `EXPENSE_TX_TYPES`), consumed by `src/presentation/screens/dashboard/useDashboardData.ts` (`sumIncomeExpense`)
- **Description:** `INCOME_TX_TYPES` includes `loan_repayment`, `repay`, `loan_received` and `EXPENSE_TX_TYPES` includes `loan_issue`, `lend`, `loan_paidback`. Lending money out is an asset conversion (cash → receivable) rather than an expense, and a repayment is not income, so loan principal moves every "net" figure — the Month Summary panel and the dashboard's income/expense totals.
- **Root Cause:** the type sets were built from transaction type lists without separating principal movements from real income/expense.
- **Fix Approach:** the audit offered three options — exclude loan principal from income/expense entirely (treat it as a transfer), count it but report it as its own category, or leave it as is. **Decision (2026-10-30): keep counting loan movements as income and expense for now** — the current behaviour is accepted, and the two live definitions stay as they are. No code change; `transactionCategory.ts` remains the single place a future change of mind lands.
- **Resolved:** closed by decision, not by code. Note what this decision does and does not settle: BUG-21 is fixed independently, so the dashboard metric chips no longer derive their baselines from these totals — the income/expense classification now only feeds the Month Summary panel and the plain income/expense sums, which is exactly the surface the decision accepts.

## BUG-43: Bare `dashboard` gitignore pattern silently ignored the dashboard source folder

- **Status:** fixed
- **Severity:** medium
- **Found:** 2026-10-18 (during: the BUG-26 commit — `git add` reported `src/presentation/screens/dashboard` as ignored)
- **Location:** `.gitignore:42` (`dashboard`, added with the T-085 debug-artifact pass)
- **Description:** The rule was a bare pattern, so it matched **any** path component named `dashboard` — not only the debug artifact at the repo root, but also `src/presentation/screens/dashboard/`. Tracked files kept working (git ignores the rule for paths it already tracks), which is what made it silent: every *new* file in that folder was dropped without a word. It finally bit for real on 2026-10-30 — the BUG-21 fix added `dashboard/metricTrend.ts` and its test, and neither showed up as untracked.
- **Root Cause:** a bare filename pattern instead of a root-anchored path, added without noticing that a source directory shared the name.
- **Fix Approach:** as recorded — anchor it: `dashboard` → `/dashboard`. The root artifact stays ignored, the source folder is no longer matched.
- **Resolved:** 2026-10-30 on `fix/calculation-audit` (not merged yet). Verified both ways: `git check-ignore -v dashboard` still reports `.gitignore:42:/dashboard` for the root file, and `git status` now lists `src/presentation/screens/dashboard/metricTrend.ts` and its `__tests__/` as untracked instead of hiding them. No tracked file changed behaviour.


---

## BUG-39: Stale `search.smoke.spec.ts` made the Playwright suite permanently red

- **Status:** fixed
- **Severity:** low
- **Found:** 2026-10-17 (during: BUG-20 verification — full `npx playwright test` before pushing `dev`)
- **Location:** `e2e/search.smoke.spec.ts` (the stale case at `:13-23`)
- **Description:** The test waited for a dashboard search *input* (`getByPlaceholder('Search...')`) and timed out: the dashboard no longer has one — global search moved to the header Search button + overlay (`a641ba9`, merged after the smoke was written on 2026-08-26). `npx playwright test` therefore ended 30 passed / 1 failed on an untouched app, so "the suite is red" carried no information.
- **Root Cause:** the smoke asserted pre-S-1 UI that the global-search feature replaced; only the sibling "ledger-scoped" smoke was made tolerant of the new UI.
- **Fix Approach:** as recommended — assert the UI that exists now. The file's own header comment had said it should be updated to assert highlighting + all-transactions scope after S-2/S-3, so the rewritten case makes that point directly: typing in the header search must open the results list and find a description (`Groceries`) that the dashboard's recent slice cannot show.
- **Resolved:** 2026-10-30 on `beta_v2.0`. The suite now ends **31 passed / 0 failed** (was 30/1) in a full serial run, which is the first time the documented baseline has actually been green. The second case (ledger-scoped search) was left as-is — it was already tolerant and still passes.

---

## BUG-42: Group ledger "Expense" tab counted lending on mobile but not on desktop

- **Status:** fixed
- **Severity:** low
- **Found:** 2026-10-18 (during: BUG-28 fix — deciding which filtered set the group ledger PDF must export)
- **Location:** new `src/presentation/constants/ledgerTabs.ts` (`matchesLedgerTab`); used by `src/presentation/screens/GroupLedgerScreen.tsx` (phone list, desktop table and the PDF's row set)
- **Description:** Both layouts offered the same five tabs (All / Income / Expense / Transfer / Loan), but the **Expense** tab selected different rows per layout: a `lend` or `loan_issue` transaction was listed under Expense on mobile and under Loan on desktop. The other four tabs agreed. The tab set is presented as one shared filter, so the same tab showing two different row sets was a defect in one of them.
- **Root Cause:** the mobile list was given its own inline type→tab map instead of reusing the desktop table's classification — two private answers to one question.
- **Fix Approach:** user-approved direction (matching the BUG-25 product call) — **lending counts as an expense**, so the phone's reading was right and the desktop was brought to it. One shared `matchesLedgerTab(type, tab)` now answers for the phone list, the desktop table *and* the PDF, built on the existing classification so it cannot drift: `income`/`expense` tabs use `INCOME_TX_TYPES`/`EXPENSE_TX_TYPES` (BUG-25 — loan movements count as income/expense), `loan` uses the six loan types, `transfer` is its own tab. A loan movement therefore appears on its own Loan tab *and* on the income/expense side it belongs to: two views, not competing definitions. On the desktop the tab filter now runs on the transaction type before the rows are mapped, so the running-balance column is still computed over the whole ledger (what the column means) and only the *listing* is filtered.
- **Resolved:** 2026-10-30 on `beta_v2.0`. Evidence: new `ledgerTabs.test.ts` (5 tests) covering lending on Expense, repayments on Income, all six loan types on Loan, plain types staying put, transfers being neither income nor expense, and unknown tabs matching nothing — **mutation-verified** (reverting the Expense branch to `type === 'expense'` fails the lending test). Full Playwright suite green (31 passed).

---

## BUG-44: Full Playwright runs were flaky under parallel load

- **Status:** fixed (gate made trustworthy; root cause still undiagnosed and recorded)
- **Severity:** low
- **Found:** 2026-10-18 (during: BUG-29/BUG-30 and BUG-32/BUG-33 verification — observed across runs of `fix/calculation-audit`)
- **Location:** `playwright.config.ts` (`fullyParallel`, `workers`); previously flaking at `e2e/flows/03-accounts.spec.ts:57` and `:102`, `e2e/flows/15-cloud-sync.spec.ts`
- **Description:** With no source change, full runs reported 29/2, 28/3 and 30/1 on this machine. The failing specs always came from the same short list and always failed the same way — an element that should exist was "not found" rather than wrong — and each passed in isolation. The damage was that a red full run could not be trusted, so every failure cost a re-run to interpret, and the documented baseline ("30 passed / 1 failed = BUG-39") was only reproducible serially.
- **Root Cause:** not diagnosed, deliberately. Candidates recorded: the seed/setup step writing the DB while parallel workers boot, the app's own boot path (splash watchdog / OPFS init) being slower under N workers, or a spec selecting a control that only exists after a hover/animation settles. Every symptom is "not found / still loading", which points at timing rather than logic.
- **Fix Approach:** user-approved option (a) first — run the suite on one worker and treat that as the real gate, documented, rather than masking the cause with retries. `fullyParallel: false` + `workers: 1`; CI keeps its 2 retries because a slow shared runner is a different problem. Option (b) — explicit app-level "data loaded" readiness waits — stays the follow-up once the cause is found.
- **Resolved:** 2026-10-30 on `beta_v2.0`. Evidence: a full run on one worker is **31 passed / 0 failed in 1.9 min**, reproduced with the BUG-39 fix in place. Cost: wall-clock time (about 2 minutes). The honest limit: this restores a trustworthy pass/fail signal, it does not explain *why* parallel runs flaked.

---

## BUG-45: A fully repaid loan with a stale flag still counted as "active" in the Loans list

- **Status:** fixed
- **Severity:** low
- **Found:** 2026-10-18 (during: BUG-34 fix — tracing who consumes `LoanItem.status`)
- **Location:** `src/loans/domain/loanStatus.ts` (new `isLoanRunning`, `splitStack`, `stackIsSettled`); `src/loans/infrastructure/LoanDatabase.ts` (`_getStackForBorrower` split + `isSettled`); `src/presentation/screens/dashboard/panels.tsx` (Settled/Partial badge)
- **Description:** A loan whose `outstanding` was 0 but whose row flag was still `active` — the state BUG-34's third status exists to describe — was counted in `activeCount`, pushed into `activeLoanItems`, and kept `stack.isSettled` false. A stack fully repaid in money terms still appeared under the Loans **Active** filter, its card reading "1 active" beside an outstanding of 0 BDT and a 100% progress bar. Not reachable through the UI (every path that drives `outstanding` to 0 also flips the flag); reachable from data written before those paths maintained the flag — which is why the third state exists at all.
- **Root Cause:** two sources of truth for one question — the derived item status (computed, consumed by nothing) and the raw row flag (which drove the split) — with nothing forcing them to agree. A third copy of the same question lived in the dashboard panel's badge, which re-derived "settled" from the row flags itself.
- **Fix Approach:** user-approved definition — **"nothing left to pay" wins**, the flag can only describe a loan, never outvote its money. One place now answers: `isLoanRunning` (built on the existing `loanItemStatus`), `splitStack` for the running/finished split and the outstanding total, `stackIsSettled` for the stack verdict. `_getStackForBorrower` uses all three, so `activeCount`, `settledCount`, `totalOutstanding`, the `loans` order and `isSettled` all agree; the dashboard panel badge now reads the stack's own `isSettled` instead of re-deriving it.
- **Resolved:** 2026-10-30 on `beta_v2.0`. Evidence: 3 new tests in `loanStatus.test.ts` — a stale-flag/zero-outstanding loan counts as finished with nothing owed; a mixed stack splits correctly and totals only what is owed; a stack is settled only when every loan is finished (and an empty stack is not settled). **Mutation-verified** (restoring `loan.status === 'active'` fails all 3). Full Playwright suite green (31 passed); typecheck / lint / 235 unit tests pass.

## BUG-52: Other Ledgers Add Entry — date field had no padding/height

- **Status:** fixed
- **Severity:** low
- **Found:** 2026-11-05 (during: page feedback on /other-ledgers Add Entry form)
- **Location:** `src/components/ui/date-picker.tsx` (default chrome) + `src/otherLedgers/presentation/components/AddEntryModal.tsx`
- **Description:** The Date field in the Add Entry form rendered with zero inner padding and an improper (too short) height, not matching the other fields (Description, Amount). Root cause: the DatePicker default styling relied on Tailwind arbitrary classes `px-[14px]`/`py-[12px]`, which Tailwind v4 did not generate in this project, leaving the composite unstyled. Fields that passed `className={styles.inputField}` (transaction form) worked, masking the issue.
- **Fix Approach:** Moved the field chrome into a dedicated CSS module (`src/components/ui/date-picker.module.css`) so padding/border/background/radius are guaranteed to apply; tuned vertical padding so the 32px calendar button keeps the field height (~40px) aligned with other single-line fields. Removed the now-redundant `className={styles.inputField}` from the transaction form.
- **Resolved:** 2026-11-05 — working tree (uncommitted).

## BUG-53: Other Ledgers 'Choose ledger' picker used bespoke design

- **Status:** fixed
- **Severity:** low
- **Found:** 2026-11-05 (during: page feedback on /other-ledgers)
- **Location:** `src/otherLedgers/presentation/screens/OtherLedgersIndex.tsx` (entry picker overlay)
- **Description:** The "Choose ledger" picker used a bespoke `pickerSheet`/`pickerTitle`/`pickerItem` style that did not match the app's standard picker modal (used by "Select member", "Select Account", etc.) — no header bar, no close button, different container styling.
- **Fix Approach:** Replaced the bespoke styles with the shared `txStyles` (TransactionFormModal.module.css) picker classes: `pickerOverlay`/`pickerModal`/`pickerHeader`/`pickerTitle`/`pickerClose`/`pickerList`/`pickerItem`/`pickerEmpty`, including the close (X) button. Added `pickerCloseKey`/`replayPickerClose` for the close-button animation.
- **Resolved:** 2026-11-05 — commit `a9dd1df`.

## BUG-54: Other Ledgers picker — entries not sorted by member with dividers

- **Status:** fixed
- **Severity:** low
- **Found:** 2026-11-05 (during: page feedback on /other-ledgers)
- **Location:** `src/otherLedgers/presentation/screens/OtherLedgersIndex.tsx` (picker overlay)
- **Description:** The "Choose ledger" entry picker showed all ledgers in a flat list without sorting by member, and lacked scrollable overflow when the list exceeded available height.
- **Fix Approach:** Grouped ledgers by owner (member name or external person name), sorted groups alphabetically, added dividers between groups and a group label header above each group. Added `pickerGroupList` class with `max-height: 60vh` and `overflow-y: auto` for scrollability. Used the same `txStyles` picker classes as the standard "Select member" picker.
- **Resolved:** 2026-11-05 — commit `8a2de68`.

## BUG-59: README and SECURITY doc describe a pre-sync, pre-v2.4 app

- **Status:** fixed
- **Severity:** low
- **Found:** 2026-11-18 (during: project analysis / improvement review)
- **Location:** `README.md` (version badge, License badge, feature table, quality gates, Privacy & Security), `docs/SECURITY.md` (v3.0 threat model + §2 auth)
- **Description:** README's version badge still reads 2.0.0 against `package.json:4` = 2.4.3, the quality-gate block claims 235 unit / 31 e2e tests (actual 248 / 35), the MIT badge has no `LICENSE` file behind it, and "No network calls / No authentication" ignores the shipped Google Drive sync + OAuth. `SECURITY.md` is still v3.0: "no network I/O", "Cloud sync, if approved", "on branch", and "Remote attack: N/A" contradict Phase 19, which has shipped since v1.17.0. Expected: docs match the shipped product.
- **Root Cause:** release bumps updated `package.json`, `whatsNew.ts` and `CHANGELOG.md`, but not the README or the threat model; the sync doc note was written while the feature was still on a branch and never promoted.
- **Fix Approach:** user-confirmed (2026-11-18): refresh README badges/counts/feature table/privacy wording and **remove the MIT badge** (no license is granted — adding a LICENSE file was offered and declined); promote `SECURITY.md` to v4 with the sync network path and token storage in the threat model. No product code changes.
- **Resolved:** 2026-11-18 on `dev`. README now shows 2.4.3 / 248 unit / 35 e2e, has an optional-Cloud-Sync feature row, and no longer claims MIT or zero network calls. SECURITY v4 adds two threat rows (sync token misuse, remote attack) and rewrites §2 around the shipped Drive-sync identity, keeping the RLS note for a future multi-user backend. Verified the "access token only, no refresh token" claim against `GoogleAuth.ts`. Gates: typecheck 0, lint 0 warnings, unit 248/248, build green; Playwright 35/35 from a cold server (BUG-61 harness fix included in the same batch).

## BUG-60: Dashboard leftovers — `as any` escape hatches, dead code and banned inline styles

- **Status:** fixed
- **Severity:** low
- **Found:** 2026-11-18 (during: project analysis / improvement review)
- **Location:** `src/presentation/screens/Dashboard.tsx:1,23,48-52`, `src/presentation/screens/dashboard/panels.tsx:1,12,26,33,65-66`, `src/main.tsx:139-249`
- **Description:** Dashboard disables `no-explicit-any` file-wide, destructures `useDashboardData()` through `d as any`, and contains a no-op `(activeLoanStacks as any[]).filter(() => true)` plus an `as any` re-read of `rawQuery` that the hook already returns. `panels.tsx` types every panel's props as `any` and uses three inline `style={{}}` attributes (avatar gradient, account-type colour, loan bar width) — a `DESIGN_IDENTITY.md` §2/§16 violation (T-049 missed these). The Database Error screen in `main.tsx` has ~15 inline styles and hardcoded hex colours, so it ignores light theme and accent tokens. Expected: typed props, no dead code, styles as CSS-module classes / CSS custom properties.
- **Root Cause:** these files predate T-049's inline-style sweep and T-045's locale pass; Dashboard's hook return was cast wholesale to `any` when the dashboard was split into `dashboard/*` files, so the compiler stopped checking the consumer.
- **Fix Approach:** user-confirmed (2026-11-18): remove the dead filter and the `any` casts, type the panel props from the domain types, migrate the inline styles to CSS-module classes / CSS custom properties using existing tokens, and extract the recovery screen into a component so `main.tsx` stays under 300 LOC. Visual values (member gradients, recovery colours mapped to tokens) are preserved. Exact-symbol GitNexus `impact` was LOW (Dashboard 0, Root 1 direct caller); an ambiguous-name query produced a false CRITICAL/130 result from unrelated files.
- **Resolved:** 2026-11-18 on `dev`. Dashboard destructures the hook's inferred return directly, passes `activeLoanStacks` straight through (dead filter gone), and uses module classes for skeleton sizing. `panels.tsx` has typed props (`Account`/`Member`/`Transaction`/`LoanStack`/`NavigateFunction`), all three inline styles are CSS custom properties (`--member-gradient`, `--icon-accent`, `--progress-width`), and the last raw `Intl.NumberFormat` call is replaced by the shared `formatAmountParts`. New `DatabaseErrorScreen.tsx` + CSS module replace ~115 lines of inline-styled JSX in `main.tsx` (now 216 LOC); backup timestamps use the configured locale and buttons use `--color-success` / `--color-primary` with `--color-text-on-primary`. Gates: typecheck 0, lint 0 warnings, unit 248/248, build green; Playwright 35/35 from a cold server (BUG-61 harness fix included in the same batch).

## BUG-61: Calendar Escape test intermittently times out opening the transaction wizard

- **Status:** fixed
- **Severity:** low
- **Found:** 2026-11-18 (during: verification of the BUG-59/60 batch, full Playwright suite)
- **Location:** `e2e/calendar-dropdown.spec.ts:16-25` (`openCalendar` helper, used by all 5 tests) and `:96-106` (Escape test)
- **Description:** In one full-suite run (35 tests, 1 worker), test 6 timed out after 8s waiting for `input[placeholder="YYYY-MM-DD"]` following `page.getByRole('button', { name: /New Transaction/i }).first().click()`. The failure snapshot shows a fully rendered dashboard with both a header **"New transaction"** button and an action-row **"New Transaction"** button; the fuzzy `/New Transaction/i` matches both and `.first()` picks the header one. The other 4 tests using the same helper passed, and the preceding 3 calendar tests passed in the same worker — so the modal sometimes never opens from that click. Expected: the helper reliably opens the transaction wizard before the calendar assertions run.
- **Root Cause:** an ambiguous locator in the test helper. `getByRole('button', { name: /New Transaction/i }).first()` matched both the header's **"New transaction"** button and the dashboard action **"New Transaction"**. Whichever it picked, the next wait used `input[placeholder="YYYY-MM-DD"]:visible` without scoping to the wizard, and the wizard renders more than one DatePicker — so the helper was racing hidden/other date inputs. The BUG-59/60 code changes touched only dashboard types/styles and the recovery screen, not the wizard or calendar; dashboard smoke specs passed in the failing run.
- **Fix Approach:** user's call (§3.10) — **harden the helper (A)**: target the dashboard action with `{ name: 'New Transaction', exact: true }`, assert it is visible (15s) before clicking, and assert the *visible* date input is shown. Options B (document as a flake) and C (deep click-path investigation) were declined.
- **Resolved:** 2026-11-18 on `dev`. `e2e/calendar-dropdown.spec.ts` helper now waits for the un-ambiguous dashboard action, then for `input[placeholder="YYYY-MM-DD"]:visible`. First hardening pass briefly exposed a hidden date input when `.first()` lost the `:visible` filter — fixed by keeping that filter. Verified with an isolated run (5/5) and a final full cold-server suite: **35 passed / 0 failed (2.5m)**. Test tooling only — no app behaviour change.
