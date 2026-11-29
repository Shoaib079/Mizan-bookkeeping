## 2026-11-29 — Staff saved monthly salary (owner product ask)

**Choice:** `employees.monthly_salary_minor` (nullable integer, pay-currency minor units). Pay salary dialog prefills **Salary for this month** from it when the period has no accrual yet (and no typed override). Recording a period salary (cash or partner-funded) writes `period_salary_minor` back onto the employee. Staff list shows the saved amount. Editable on employee create/edit.

**Why:** Owner should not retype the same monthly figure every month; changing it once should stick until changed again.

## 2026-11-29 — Apply-advance stamps open pay periods (FIFO)

**Choice:** `post_apply_advance` (including auto-settle after staff writes) attributes its `SALARY_PAYMENT` / `ADVANCE_APPLIED` rows to open months oldest-first. Leftover against unperiodized owed (e.g. extra days) stays untagged.

**Why:** Without period tags, Pay salary showed month remaining > 0 after books were settled (Salary owed 0) — owner typed the false remainder and it previewed as a new advance.

**Rejected:** Redefining Salary owed = month remaining (would invite double cash pay). Counting `ADVANCE_APPLIED` in `period_paid` (would double-count payment-time apply).

## 2026-11-28 — Same-day cash + card sales sides (owner product ask)

**Choice:** A business day may have **one posted cash side and one posted card side** for POS / manual daily sales. They may be recorded in separate posts (cash-only then card-only, or vice versa). A second post of a side that already has amount > 0 is blocked. Soft warning when the other side is still missing — never blocks. Correct / void paths unchanged (no new edit-after-post).

**Why (owner):** After recording only cash for a day, they could not add card for the same day (and vice versa) — Phase 6 treated any second posted summary as a duplicate day.

**Supersedes:** Phase 6 “at most one posted POS daily summary per `(entity_id, summary_date)`” uniqueness granularity (`uq_pos_daily_summaries_entity_date_posted`). Anti-double-record intent kept, scoped per side. Migration `099`.

**GL:** Unchanged — cash still `Dr cash / Cr 4000`; card still `Dr 1400 / Cr 4000`; complementary posts simply add the missing leg.

## 2026-08-24 — Button colours match sticker language (accepted-live)

**Choice:** Shared `Button` colours are **accepted-live everywhere**:
- **primary / secondary** — filled blue `#2563EB` (white text). Secondary stays a separate variant for “supporting action” semantics but looks the same fill (owner: outline / white secondary read as “no colour”).
- **positive** — filled green `#16A34A` for Pay profit / Allocate profit (sticker green).
- **destructive** — filled red; **ghost** — primary text; disabled — muted opacity.
- No gradients; no theme CSS that paints secondary white.

**Why (owner 2026-08-24, verbatim):** *"staff page download and give advance has no color match the app sticker colors partner page allocate profit pay profit and download lost color count cash on cash drawer download button lost color through out the app why."*

**Root cause:** `v0.v2-locked-spec` forced `[data-button-variant=secondary]` to white+hairline under `data-theme=v2`; `v0.v2-only` made that the only look.

**Supersedes:** v2-locked-spec secondary white+hairline / destructive blush restyles for buttons.

## 2026-08-24 — v2 is the only look (owner)

**Choice:** Visual theme is **always v2**. `<html data-theme="v2">` is baked unconditionally. The New look on/off toggle, `mizan:visual-theme` localStorage, `NEXT_PUBLIC_DEFAULT_THEME`, and `NEXT_PUBLIC_THEME_TOGGLE` are **removed**. There is no v1 grace fallback.

**Why (owner 2026-08-24, verbatim):** *"i have new look off and on on the dashboard on live app get rid of it always new look on shince v2 has been shipped to live."*

**Supersedes:** 2026-08-24 “v2 look is the default” (grace fallback + toggle + emergency DEFAULT_THEME=v1).

## 2026-08-24 — v2 look is the default (owner rollout) — **SUPERSEDED**

**Superseded 2026-08-24** by “v2 is the only look” — toggle and v1 fallback removed.

**Historical choice:** `data-theme="v2"` default with New look toggle as grace fallback to v1; `DEFAULT_THEME=v1` emergency.

## 2026-08-24 — Dashboard is as-of-only; period analysis in Reports

**Choice:** Home dashboard no longer shows a **This period** sticker or any date-range controls (From/To/Apply/This month/mobile period chip). Cash & bank (as-of) and Right now remain. The weekly chart stays for now, pinned to month-to-date internally with a muted **This month** caption (no controls) — removable later. v2 greeting header is greeting + display name only (no today's date). Reports pages keep their own ranges.

**Why (owner 2026-08-24, verbatim):** *"remove date completely do not like the look and have this period sticker removed i do not need it and then ship v2."*

**Supersedes:** 2026-08-23 “Dashboard Apply visibility… This period restored on v2” (period-and-cash KPI pair).

## 2026-08-23 — Single page title: no muted duplicate above H1 (accepted-live)

**Choice:** Desktop shell no longer prints the page title as a muted trail above `PageHeader`'s bold H1. The trail is **breadcrumb only** (section context when it exists); when there is no crumb, nothing appears above the H1. `PageHeader` stays one H1 with no eyebrow slot. Applies to **both** themes. Mobile top bar (title + restaurant subtitle on dashboard) and v2 dashboard greeting header are unchanged.

**Why:** Owner saw “Dashboard / Dashboard” (muted + bold) and the same duplication on Record and other pages — one bold title is enough.

**Accepted-live:** production v1 and sandbox v2.

## 2026-08-23 — Dashboard Apply visibility + Cash & bank total + mobile period chip — **PARTLY SUPERSEDED**

**Superseded 2026-08-24** for the **This period** KPI + dashboard date-range controls (see “Dashboard is as-of-only”). **Still in force:** Cash & bank **Total balance** two-row layout (label + “as of today”; full-width figure, never truncated inline) on the shared card.

**Historical choice:** On both themes, home KPI was This period + Cash & bank (`period-and-cash`); mobile period chip; desktop From/To/Apply.

## 2026-08-23 — Balances stickers: direction-colored absolute figures (accepted-live)

**Choice:** Dashboard / Balances hub stickers colour the **figure** by direction on **both** themes: you-owe `#16A34A`, they-owe `#DC2626`, zero/settled muted + caption **Nothing outstanding**, FX/neutral ink `#0B1526`. Amounts render as **absolute values** (never a minus). Payables/receivables captions flip with direction (e.g. negative payables → “Net advances — suppliers owe you”). Bars and icon chips unchanged.

**Why:** Owner disliked grey payables/receivables figures; direction colour + captions match the sticker convention already used on supplier/customer/partner detail.

## 2026-08-24 — Cash & bank: hairline + bold subtotals (shared)

**Choice:** Cash & bank card uses a **shared** vertical hairline (`#E6EAF2`) between Cash drawers and Bank accounts (plus horizontal separator when stacked &lt;sm), and **Cash / Banks** subtotal labels are **13px / weight 700 / `#3D4A63`**. Not a theme fork.

**Why:** Owner asked to align columns and restore the line (`v0.dashboard-cash-bank-align-divider`); review closed the muted-subtotal regression from the parity sweep (owner-approved bold labels).

**Supersedes:** 2026-08-23 “Cash & bank card: column separation + bold subtotals (v2-only)” and the `v0.dashboard-cash-bank-v2-parity` removal of hairline + bold labels.

## 2026-08-23 — Cash & bank card: column separation + bold subtotals (v2-only) — **SUPERSEDED**

**Superseded 2026-08-24** by “Cash & bank: hairline + bold subtotals (shared)” (`v0.dashboard-cash-bank-align-divider` + follow-up restore). The vertical hairline is **restored** (shared); Cash/Banks subtotals are **bold dark slate** again (shared). Parity’s “no dividers / muted labels” no longer applies.

**Historical choice:** Under `data-theme="v2"` only, hairline + bold Cash/Banks; then parity made one shared card and dropped both. Live greeting header was still the only v2 dashboard chrome at the time.


## 2026-08-22 — Accepted-live theme chrome + gating rule

**Choice:** After `v0.v2-meaning-bars-everywhere` reached production, the owner **accepted the live look as-is** (muted left accent bars + tinted Lucide `IconSquare` on meaning cards). That chrome is now the **intentional baseline** — shared everywhere. Remaining v2 polish (sticker white/heading tokens, KPI type sizes, button/segment/tab restyles, full canvas token remap) lives under `[data-theme="v2"]` (which is always on — see “v2 is the only look”).

**Gating rule (updated 2026-08-24):** v2 is the **only** look. `ThemeV2Only` / `ThemeV2OnlyMarker` and the New look toggle are removed. Historical sandbox pair-gate and grace fallback no longer apply.

**Why:** Component chrome had been mounted unconditionally while only some tokens were theme-scoped — IconSquare hex fallbacks painted on live; env layout could bake theme from DEFAULT alone. Accepting what shipped avoids a live visual rollback; v2-only then removed the dual-theme machinery.

## 2026-08-21 — Partner capital + loans: Edit (correctable), not void-only

**Choice:** `partner_capital_contribution`, `partner_loan_received`, and `partner_loan_repaid` are **correctable** through the dedicated partner ledger correct route (void + repost GL + partner subledger). They left `VOID_AND_REENTER_SOURCES`. Generic `.../ledger/entries/{id}/correct` still refuses them.

**Why (owner):** Mistyped capital amounts need Edit; void-and-reenter was too heavy. Partner loans are the same two-line / one-subledger class, so all three flipped together.

**Was:** Deliberate void-only (cited as the pattern for profit paid on 2026-08-04). Profit paid already flipped earlier; capital/loans catch up here.

## 2026-08-21 — Partner page: one live net figure; dated ledger for detail

**Choice:** Partner page shows **ONE live net figure** (who owes whom) as the answer; the dated ledger below is the only detail view. Owner removed the 2026-07-14 summary stickers because they showed gross drawings/fronted without netting, had no dates, and could lag posted entries. The books keep drawings (`3200`) and fronted expenses (`2150`) as separate legs; every display nets them, and settlement order (fronted first, then drawings) does the settling when money moves. Any future breakdown must be derived live at read time from the same posted ledger rows, be dated or period-labelled, and show the net — never cached gross figures.

**Why:** Gross, undated, or lagging panels answered a different question than the books and confused recording. One live net plus the dated ledger is enough.

## 2026-08-13 — Partner-funded TRY salary (owe partner on 2150)

**Choice:** A partner may pay a staff salary **from their pocket**. The company **owes the partner** on reimbursement payable (`2150`). The salary stays in the **staff flow** so expense account `5100` posts **once** (normal accrual Dr `5100` / Cr `2250`). Partner-funded pay is Dr `2250` / Cr `1300` (advance offset, same rule as cash, including excess parked as advance) / Cr `2150` for the remainder — no cash or bank lines. **TRY only** (FX-paid workers keep the existing FX salary path). Correction is **void-and-re-enter** — UI offers **Void only**, no in-place Edit. One journal writes staff + partner (`salary_fronted` / source `partner_salary_fronted`); dual void reverses GL + both subledgers. Repayment reuses existing Pay partner / reimbursement. Partner-fronted *expense* APIs reject `5100`.

**Why:** Booking salary as a partner-fronted expense would double-count `5100` and skip the staff ledger. Paying through staff keeps accruals, advances, and employee balances correct while still owing the partner on `2150`.

**Product mirror:** Restaurant_Bookkeeping_App_Decisions.md §16 / §17.

## 2026-08-04 — Profit allocation: typed amount wins; Edit on GL

**Choice:** When allocating profit, a typed TRY amount is what gets distributed. Optional period from/to only sets the drawings netting cutoff (`netting_as_of`). Leave amount blank to distribute that period’s full net P&L. Owners can **Edit** a posted partner profit share on the general ledger (void+repost) so capital / unpaid figures update without a separate void campaign.

## 2026-08-04 — Ledger repairs: void+repost recipes, run-once per restaurant

**Choice:** When money rules change, posted books do **not** recompute on deploy. Each change that needs history fixed ships a **named repair recipe** that voids the old journal and reposts under current rules (full audit). Applied automatically once per entity via `ledger_repairs` (`repair_key` unique). Re-deploy is a no-op.

**Not built:** Silent UPDATE of JE line amounts; a generic “rewrite all history for any code change”; auto-void of partner cash profit payments already made (those are reported for operator review only).

**First key:** `profit_allocation_v3` — bring legacy partner profit allocations to settle-then-net (full Dr `3100`, Cr `3200` + Cr `3300`, `PROFIT_SETTLEMENT` + `PROFIT_ALLOCATION`). Soft-locked months use unlock reason `ledger repair profit_allocation_v3`.

**When it runs:** `migrate_production.sh` after `alembic upgrade head`; API startup is a fail-closed fallback if the release command is not wired.

## 2026-08-04 — Partner page: one Record dialog

**Choice:** Partner detail has a single **Record** action (also Add → Record). Dialog kinds: **Cash taken / withdrawn** (settle 2150 then drawing 3200), **Pay profit**, **Capital in**, **Partner returned cash** (always listed; repay up to outstanding **drawings net**, not capital balance — contributions must not block a return). Removed separate partner-page buttons and deleted Add entry points for drawing / capital / expense-fronted / split-buy forms (not hidden — removed). Split hub (`/split`) remains for bank/supplier personal peel. Daily expenses covers partner-fronted expenses.

**Why:** One partner cash desk; options must not reappear as hidden stubs.

## 2026-08-04 — One Pay partner cash button (settle then withdraw)

**Choice:** Owner cash-out to a partner is one action — **Pay partner** (`POST .../partners/{id}/cash-payments`). Amount settles fronted reimbursement payable (`2150`) first; any remainder posts as a drawing (`3200`). UI: partner page + Add → Pay partner. Removed separate **Pay reimbursement** / **Record drawing** buttons for this path. Legacy `POST .../reimbursements` and `POST .../drawings` remain for statement classify and corrections. **Pay profit**, **Record capital**, and **Partner returned cash** (drawing repayment) stay separate.

**Why:** One partner book — “paid him” and “he took cash” are the same desk action; books still keep 2150 vs 3200 for control-account integrity.

## 2026-08-04 — Split hub (bank expense → partner personal)

**Choice:** One **Split** page (`/split`, also Record → Split) peels personal share off an already-posted **bank expense** (e.g. SGK) or a **supplier payment** onto a **partner drawing**. Enter personal; restaurant = total − personal. Bank is not touched again.

**Books:** Dr `3200` Owner drawings / Cr expense account (personal only). Partner ledger `drawing` linked to the source. JE source `expense_personal_split`. Cap: cumulative personal splits ≤ source amount. Supplier payment path requires picking which expense account to reverse.

**Out of scope (same hub later):** staff share; classify-time shortcut. Pocket/AP partner-paid Metro still uses Partners → Split buy.

**API:** `POST /entities/{id}/splits/bank-expenses`; `POST .../splits/supplier-payments`; list endpoints for both.

## 2026-08-04 — Partner split buy (amount split + optional invoice #)

**Choice:** Partners → **Split buy** records a Metro-style purchase split by **money amounts** (not invoice lines).
- **UI:** enter **total** + **personal**; restaurant share = total − personal (never type both shares — avoids add mistakes).
- **Note** required; **invoice number** optional (text in description for later search — no invoice FK; payables stay balance-based).
- **No supplier:** partner paid from pocket → restaurant share = expense fronted (Dr expense / Cr 2150); personal share is description-only (partner’s own money).
- **Supplier selected:** partner paid the supplier against existing AP → restaurant share Dr AP / Cr 2150 (owe partner, no second expense); personal share Dr AP / Cr expense (clear AP + reverse personal from P&L). Total ≤ supplier payable; overpay uses normal supplier payment/advance.
- **Out of scope:** line-item splits; auto-retag of an already-posted bank supplier payment (void then use this flow).

**API:** `POST .../partners/{id}/split-buys`. Journal source `partner_supplier_paid` for AP-clear legs.

## 2026-08-04 — Partner manual money is cash-only; bank via statement

**Choice:** Partner page / Record forms (capital, drawing, repayment, profit paid, reimbursement) accept **cash drawers only**. Bank inflows/outflows for partners are recorded by **classifying the bank statement** (Partner capital, Partner withdrawal, Partner profit paid, etc.). Manual APIs reject non-cash payment accounts.

**Why:** Owner rule — never manually double-post a bank line. Statement is the source of truth for bank.

## 2026-08-04 — Partner profit: allocate on books, pay from cash/bank separately

**Choice:** Partner profit is two steps.
1. **Allocate** — books only: credit Partner Capital (`3300`) by ownership share; optional **net against amount already taken** clears cash-settleable net (drawings etc.) via settlement as of `period_to` (or allocation date for a fixed amount). Does **not** move cash or bank.
2. **Pay profit** —
   - **Cash:** Partners → Pay profit (drawer only). Manual HTTP API rejects bank accounts so you cannot double-post.
   - **Bank:** classify the statement outflow as **Partner profit paid** (`partner_profit_paid`) — Dr `3300` / Cr bank. Do **not** also use Pay profit for the same transfer.

Amount capped at **unpaid allocated profit**. Correctable via the dedicated partner ledger route (same class as drawings); was void-only until profit-paid Edit shipped.

**Why:** Owners hand partners cash or bank transfers after the books say how much each is owed. Mixing bank payout into a manual form double-counts when the statement lands. Netting ignores drawings after the profit period.

**API:** `POST .../partners/{id}/profit-payments` (cash); statement classify `partner_profit_paid`; ledger `unpaid_profit_kurus`. Journal source `partner_profit_paid` (financing on cash-flow).

## 2026-08-03 — Clerk invitation email on Add member

**Status:** Built (pending commit/tag).

**Owner intent:** When an owner adds a teammate by email (Settings → Team), Mizan creates the local user + membership **and** Clerk emails a sign-up link. The invitee opens the link, completes sign-up, then signs in; first session links `external_auth_id` as today.

**Config:** API needs `CLERK_SECRET_KEY` + optional `PUBLIC_APP_URL` (redirect to `/sign-up`). Missing secret → member added, email skipped (response flags `invite_status`).

**Out of scope:** Clerk Organizations; custom SMTP; resend-invite button (can add later).

## 2026-08-04 — Manual backup to Cloudflare R2

**Choice:** Settings → **Backup now** (owner/admin) enqueues the same `run_backup()` pipeline as the nightly job and uploads immediately to Cloudflare R2 via the Celery worker. If any successful backup artifact already exists for that **UTC calendar day**, the nightly task **skips create/upload** and only runs retention prune. No restore UI.

## 2026-08-03 — Partner capital from cash (and bank) with a required note

**Choice:** Partner capital can be recorded manually from **Record → Partner capital** (people picker) or **People → Partners →** open the partner → **Record capital**, into a cash drawer or bank account — same posting as bank-statement classify (`post_capital_contribution`). A **note is required** (why they invested) on both the manual form and statement classify as Partner capital; the note is stored on the journal and partner ledger.

## 2026-08-03 — Separate Count cash from Close day

**Status:** Built (this session).

**Owner choice:** Count cash = calculator + sticky draft only (posts nothing). Close day = post over/short + lock the drawer day. Send cash to another drawer only after Close day (not after Count).

**Counter float (owner 2026-08-03):** Main Drawer always keeps some cash. After Close day, send **part** to Cash at home; cash left in Main is normal — not “uncleared.” Post-close UI prefills Cash at home and states the float explicitly on the done screen.

**Main till only (owner 2026-08-03):** Count cash and Close day operate on **Main Drawer only** — no drawer picker. **Cash at home** is shown as a read-only balance reference so nobody counts or closes home by mistake. Sending *to* home after Close day stays available.

**Create drawers only in Banking (owner 2026-08-03):** New cash drawers are created only under **Banking → Cash**. Count cash / Close day / post-close send never create drawers — they only use drawers that already exist.

**Record:** Two primary actions — **Count cash** and **Close day**. Count can **Continue to Close day** (draft shared). Banking → Cash has both buttons.

**Aligns with** Decisions §14 — EOD close is the optional step that writes the books; counting prep sits in front without locking.

## 2026-08-03 — Cash count: keep-here must not look unfinished

**Status:** Built (this session).

**Problem:** After post, “keep cash here” cleared the success step and showed the count form again (especially on Record). Cashiers thought the post failed, counted/transferred again, and created duplicate over/short + transfers.

**Choice:** After a successful **Close day** post → explicit **choose** step → **Keep all cash here — done** or **Send some to another drawer**. Keep-here / send finish on a **done** screen; never return to the close form until “Close another day”.

## 2026-08-02 — Cash count by notes + post-close drawer split

**Status:** Built (`v0.cash-count-notes` pending tag); superseded in part by 2026-08-03 Count vs Close split.

**Owner intent:** Cashier counts physical cash with a note/coin calculator (qty × denomination → total). No shift handover. Expected balance is shown; cashier compares by eye — no freeze/lock. **Close day** posts over/short and may send amounts to other drawers. Drawer names are editable (rename).

**Home:** **Record → Count cash** (prep) then **Close day** (post). Banking → Cash keeps history, rename, and both dialogs.

**Draft:** Mid-count note quantities / total autosave to localStorage per restaurant until Close day posts or discard — survives leaving Record or switching modes. No server draft in v1.

**Books:** Only the **counted total** (and over/short) is posted. Note/coin lines are a calculator helper — not stored on the session or in the ledger. Manual total-only close still allowed.

**Out of scope:** shift handover, dual control, FX in the TRY note count, per-note GL accounts, historical note breakdown.

## 2026-07-31 — Staff settlement: accrue full, net at pay (no accrual popup)

**Status:** Built in `v0.staff-net-pay` (this session).

**Owner intent:** Accrue the full month salary always. Do not ask “apply advance into accrual?” Overpay parks as advance; next month the card shows **Net to pay** = salary owed − advance held; **Pay salary** prefills that net and applies the advance automatically (already the 2026-07-13 rule — keep it).

**Presentation:** Employee card hero = Net to pay; lines for Salary owed and Advance held; pay dialog preview “Pay X cash · use Y advance · clear Z salary.” Ledger payment lines still note advance used.

**Corrections:** TRY accrual / advance / extra days / simple payment → Edit or Void. Payment that also applied an advance → Void then re-pay (no half-edit). Advance return → Void. FX staff rows → Void (no fake Edit until FX correction fields exist).

**Out of scope here:** staff opening balances — **won't build** (owner 2026-07-31: not wanted). Opening balances for suppliers/partners/customers/banks/cash/FX remain; staff start at zero and accrue/pay from go-live.

## 2026-07-31 — No staff opening balances (owner)

**Status:** ⛔ **WON'T BUILD.** Owner: do not add per-employee opening balances. Staff ledgers start empty; day-one salary/advances are recorded as normal movements after go-live. Do not put this on the roadmap as next work. Product Decisions §19 still lists “staff balances” historically — this entry overrides for implementation.

## 2026-07-27 — No fixed assets or depreciation (deliberate, NOT a gap to fix)

**Status:** ⛔ **WON'T BUILD for now.** Owner decision 2026-07-27: *"i do not know how depreciation works in turkey. and i do not really care about them rn. bcz i am just using this to keep record and profits nothing more for now."*

**What's absent:** the chart has no fixed-asset accounts (no equipment, furniture, vehicles, accumulated depreciation). Assets stop at cash, bank, receivables, employee advances and clearing accounts. So a capital purchase — an oven, refrigeration — has nowhere to go and is recorded as an expense.

**Consequences, accepted knowingly:**
- The month of a large purchase shows a sharply understated profit; later months are correspondingly overstated because nothing depreciates. **Cash figures stay correct** — the money really did leave.
- The balance sheet doesn't show the business owns the asset.
- The cash-flow statement files the purchase as *operating* when it is *investing*. This is the practical face of FINANCIAL_AUDIT F5, and no category override fixes it: the entry is in the wrong account, not merely the wrong category.

**Why this is coherent rather than sloppy:** these books are already a **management view, not a tax basis** — F2 (no output VAT, mixed-basis expenses) says so explicitly. Fixed assets would be a fourth thing that only matters when producing tax-credible statements. The owner's mali müşavir files from invoices, not from this app.

**Turkish context, for whoever picks this up** (verify before building — the figures change annually): the tax authority publishes a lira threshold below which a purchase may be expensed outright, and useful lives above it (kitchen equipment and furniture are typically five years). Straight-line and declining-balance methods both exist, and inflation adjustment applies in some years. This is a real accounting-policy question, not a schema question.

**Revisit when:** the owner starts producing statements for a bank, an investor or the tax authority; or buys equipment large enough that a single month's profit becomes misleading to *him*. At that point it is a proper slice — asset accounts, a purchase flow, a monthly depreciation run, and disposal — not a patch.

## 2026-07-27 — Month close: soft lock + close-time snapshot (design agreed — NOT BUILT)

**Status:** ✅ **COMPLETE — slices 1, 2 and 3 built 2026-07-27.** Month close page + readiness checks + blocking enforcement; close-time snapshot + as-closed reports (resolves FINANCIAL_AUDIT F3); drill-down showing *which* entries moved a sealed month. This entry exists so the design isn't re-litigated and the existing backend isn't rebuilt by mistake.

### What already exists — do NOT rebuild

The **engine is complete and tested**; only the front of it is missing.

- `period_locks` table with `DAY` and `MONTH` kinds (`core/period_locks/models.py`)
- `close_period` / `reopen_period` / `list_period_locks` (`core/period_locks/service.py`)
- `POST /period-locks/close`, `POST /period-locks/{id}/reopen`, `GET /period-locks`
- **`assert_entry_dates_allowed` runs on every posting path** — ledger posting, corrections, staff, group sales, manual journals, partner profit allocation
- `PeriodLockAuditEvent` with `CLOSE` / `REOPEN` / `UNLOCK_WRITE` actions and a reason
- `dirty` flag on the lock, already exposed in `PeriodLockOut`
- Tests: `backend/tests/test_period_locks.py`

**Missing:** any UI (the only frontend trace is `lib/period-unlock.ts`, a 422 handler), any readiness gate before closing, any surfacing of `dirty`, any freezing of figures.

### Owner decisions (2026-07-27)

**1. Soft lock — no backend change needed.** The guard already implements exactly this: non-owner writing into a closed period → `PeriodLockedError`; owner with no reason → `PeriodUnlockRequiredError`; owner **with** a reason → the post goes through, an `UNLOCK_WRITE` audit event records the reason, and the lock flips `dirty`. Owner asked directly whether closed months stay amendable — **they do**, at the cost of one typed reason. `Reopen` stays available for batches of fixes (clears the lock entirely; re-close afterwards). Slice 1 is therefore UI-only over a tested backend.

**2. Snapshot on close — fixes FINANCIAL_AUDIT F3.** Closing writes a frozen trial balance; closed-month reports serve the snapshot, so an exported month stops moving. Without this, voiding a January entry in March silently rewrites January (`balances.py` excludes both the voided original and its reversal).

**3. Only unclassified bank lines block the close.** Everything else warns. Rationale: an unclassified statement line is a *real money movement missing from the books* — closing over it means the month is knowingly wrong. Every other check is judgement (a residual may legitimately carry, a drawer may go uncounted on a closed day).

### Design

**Page:** Reports → Month close. Month picker → readiness checklist → Close (with optional note). Below it, the history: closed months, who/when, `dirty` badge, Reopen.

**Checklist** — every item is derivable from something already built:

| Check | Source | Severity |
| --- | --- | --- |
| Statement lines dated in the month still unclassified | `reports/bank_reconciliation.py`, scoped to the period | **BLOCK** |
| Books vs bank's stated closing balance | same (needs the balance entered) | warn |
| Card clearing (1400) residual at month end | `balance_as_of_kurus` | warn |
| Drawer counted; cash book vs last count | `reports/cash_book.py` | warn |
| Manual journals still in draft | `features/manual_journals` | warn |
| Staff with no salary accrual for the month | `core/staff/ledger.py` | warn |

**Snapshot model:** `period_close_snapshots` — one row per account per close: `(period_lock_id, account_id, closing_balance_kurus, period_debit_kurus, period_credit_kurus, created_at)`. Written **in the same transaction as `close_period`**. Reopen keeps the snapshot (it is history); re-closing writes a new one; latest-per-lock wins.

**Report integration:** P&L, balance sheet, period comparison and cash flow serve the snapshot when the requested period is closed and a snapshot exists, with an "as closed 01.08.2026" banner. If the lock is `dirty`, show **as-closed and live side by side** rather than silently picking one.

### Slices (build in this order)

1. ✅ **Month close UI + readiness checklist** over the existing backend. No migration. Immediately useful, low risk.
2. ✅ **Snapshot** — migration 083, write-on-close, report integration, as-closed/live banner.
3. ✅ **Dirty surfacing** — which entries changed a closed month.

**Why sliced:** slice 1 is UI over tested code; slice 2 changes what every financial report returns and must ship with `pytest` green.

### Slice 2 as built (2026-07-27)

- Migration `083_period_close_snapshots` + `PeriodCloseSnapshot` (RLS-registered). One row per account per closed month: closing balance, period activity, period debits, period credits.
- `core/period_locks/snapshot.py` — `write_close_snapshot` / `active_month_lock` / `snapshot_figures_by_account`.
- Written **inside `close_period`'s transaction**, MONTH kind only. A lock that committed without its snapshot would claim the month is sealed while still serving figures that can move.
- `get_profit_and_loss` and `get_balance_sheet` take `view="as_closed" | "live"`, default sealed, and return `source` + `sealed` (with `drifted` and `drift_kurus`). Exports inherit the default, so exporting a closed month gives the sealed figures.
- **The as-closed account set comes from the snapshot, not `is_active`** — deactivating an account later must not drop it from a month already sent out.
- **Balance-sheet `unclosed_net_income` is rebuilt from the same frozen figures**, or the sheet wouldn't balance (sealed assets against a live net income).
- Re-closing **replaces** the snapshot rather than versioning it; the close/reopen audit events already record the reseal.
- Frontend: `SealedPeriodBanner` on P&L and balance sheet, backed by pure `lib/sealed-period.ts` (5 tests). Zero drift is not printed — "differs by 0,00 ₺" reads as a bug.

**Scope limits (deliberate, not gaps):** exact month ranges only; a mid-month balance sheet is live; months closed before this shipped serve live; only P&L and balance sheet consult snapshots — cash flow, period comparison, ledger and registers are working views and stay live.

### Slice 3 as built (2026-07-27)

`features/period_locks/changes.py` + `GET /period-locks/{lock_id}/changes`, rendered on the Month close page whenever the selected month is closed **and** dirty.

**Two things move a sealed month and both are caught, by different columns:**
- Something **posted** into it — `entry_date` inside the period, `created_at` after `closed_at`.
- Something already in it **voided** — the original keeps its creation date, so it was there when the month closed; only `voided_at` reveals it. The `created_at <= closed_at` filter on that query is what stops an entry that was added *and then* voided appearing twice.

A void's **reversal** is a separate entry that also lands in the month, so it appears too — labelled rather than hidden, because seeing both halves is the point of an audit trail.

**The stated reasons are listed alongside, not joined to the entries.** `UNLOCK_WRITE` audit events are written by the posting guard *before* the entry exists, so they carry no journal entry id. Correlating them by timestamp would look precise and occasionally be wrong. The UI says so in one line rather than implying a link that isn't there.

**The summary counts additions and removals separately** — "3 changes" hides whether someone added a forgotten invoice or deleted one, and those are very different conversations. Reversals are excluded from the addition count, or every deletion would read as "1 added, 1 removed".

### Slice 1 as built (2026-07-27)

- `features/period_locks/readiness.py` — six checks; only `unclassified_statement_lines` is `BLOCK`
- `GET /entities/{id}/period-locks/readiness?year=&month=` (member read)
- `close_entity_period` refuses a `MONTH` close while a blocking check fails → `MonthNotReadyError` → **409**. Enforced in the *feature* service, not `core.close_period`, so day-close and the lock primitive stay generic.
- Page `/reports/month-close` (Reports card): month picker, checklist split failed/passed with Fix links, close/reopen with an optional note, list of closed months with a "Changed since close" badge when `dirty`.
- `lib/month-close.ts` — pure month/label/state helpers, 17 unit tests.
- **The current month is deliberately not offerable.** Closing a month you're still trading in would lock the books against today's own sales, and every remaining entry that month would demand an unlock reason.
- **Statement lines are scoped by `transaction_date`, not by the statement's period** — an import can straddle a month boundary, and it's the transaction that belongs to the month, not the file.
- **The hard block is only fair because `other_income` shipped first.** Before it, an inflow with no matching classification could never be cleared, and such a month would have been uncloseable forever (BUGLOG 2026-07-27).

**Known limit of the guarantee:** the blocking check only sees lines that were *imported*. A bank account with no statement import for the month has nothing to say and the month closes clean. The promise is "nothing imported is unexplained", not "nothing happened that I missed". The `bank_balance_confirmed` warn-check is the partial counterweight.

## 2026-07-13 — Forex-only group sales (design agreed; **IMPLEMENTED** `v0.gs-fx-forex-only-group-sales`)

**Status:** ✅ **IMPLEMENTED** 2026-08-22 (`v0.gs-fx-forex-only-group-sales`; migration `097`; follow-on discount `v0.gs-fx-forex-native-discount`). Design agreed with owner 2026-07-13; built in dedicated test-covered session per POST_LAUNCH_PLAN § GS-FX. Rated forex group sales (with `fx_rate_used`) unchanged — existing GL path.

**Owner need:** When a group/agency booking is agreed in a foreign currency (e.g. "5,000 USD"), the owner thinks and settles in that currency and keeps the forex record separate. Entering a TRY rate + TRY amount + TRY total at sale time is confusing and, to the owner, useless *at that moment*. Quote: *"even if i do not record TRY and it does not show in GL or financials is also fine for me bcz i am keeping forex record separate and when i sell the forex i will have them in financials."*

**Agreed accounting model — TRY recognition deferred to forex conversion:**
- **Forex group sale (no rate):** records a **forex-only receivable in the customer subledger** (forex amount tracked via existing `total_forex_minor` / native-balance logic). **No GL journal entry**, no TRY revenue, no TRY receivable. `customer_ledger_entries.amount_kurus = 0`, `journal_entry_id = NULL`.
- **Forex payment against it:** reduces the forex receivable (native balance) and the forex **enters the FX wallet at ZERO TRY cost**. **No TRY/GL posting** on the AR side (otherwise AR goes negative in TRY against a receivable that was never booked).
- **Conversion (FX sale → TRY):** existing average-cost FX engine — zero-cost forex means the **full TRY proceeds surface as income at conversion**. This is exactly "the TRY hits my financials when I sell the forex." Cash-basis-style deferral of revenue recognition to conversion, by design.

**Why this was a real multi-path change (not a field toggle) — all shipped together:**
1. **Sale entry** — `GroupSaleCreate` validator + `compute_group_sale` allow forex with *no* `fx_rate_used`/`total_kurus`; `post_forex_only_credit_sale` (subledger row, `amount_kurus=0`, `journal_entry_id=None`, no GL).
2. **Void** — forex-only branch voids the subledger row when there is no `journal_entry_id` (no GL reversal).
3. **Discount / write-off** — forex-native path in `v0.gs-fx-forex-native-discount` (TRY/rated-FX still use Dr 5800 / Cr AR).
4. **Forex payment posting** — skips TRY/GL for forex-only sales and deposits forex to the wallet at zero cost.
5. **FX wallet cost basis** — **zero-cost lot** on receipt (migration `097`); conversion yields proceeds-as-income.

**Known caveat (tell the owner):** if one FX wallet holds *both* purchased forex (real TRY cost) and sale-received forex (zero cost), the average-cost math **blends** them, so a later conversion smears the two attributions. Acceptable for most restaurants; flag if precise per-lot attribution is ever needed (would require lot-level tracking).

**Build history:** Originally deferred because it touches the double-entry engine, revenue-recognition timing, and FX cost basis on a **live** app; shipped 2026-08-22 with tests (`test_gs_fx.py` / `test_gs_fx_discount.py`) — see tags above.

## 2026-08-22 — Forex-native discount on forex-only group sales (**IMPLEMENTED** `v0.gs-fx-forex-native-discount`)

**Status:** ✅ **IMPLEMENTED** 2026-08-22. Subledger-only — **no GL, no 5800, no TRY** until forex conversion.

**Model:** A discount on a rateless (forex-only) group sale reduces the **native receivable only** ($500 sale − $50 discount → $450 owed). Post `CustomerMovementType.DISCOUNT` with negative `total_forex_minor`, `amount_kurus = 0`, `journal_entry_id = NULL`, linked to the group sale via existing `reference_type="group_sale"` / `reference_id` (same linkage and void-reversal pattern as TRY discounts — not a second linkage).

**Guard:** `discount_native ≤ outstanding native` (sale native − payments native − prior discounts native) → 422.

**Void:** Void the discount → subledger reversal restores native receivable. Void the sale with linked discount → reverse discount rows too (mirror TRY path). Correct (void+repost) on a sale with discount → reverse linked discounts on void (same as TRY).

**TRY / rated-FX discounts unchanged:** Dr 5800 / Cr AR path stays for any sale that booked TRY at sale time.

**Rated FX discount (2026-08-22 extension):** Owner enters discount in **native** on the unified dialog; backend derives TRY at the sale's `fx_rate_used` and posts **one** `DISCOUNT` subledger row with negative `total_forex_minor` **and** negative `amount_kurus`, linked to Dr 5800 / Cr 1200. Native and TRY receivable both reduce; payment clearing and `native_balance_for_currency` stay tied.

**Frontend (all types):** Group-sale detail → **Apply discount** while outstanding > 0 (TRY, rated FX, forex-only); customer ledger label **Discount**; void via write-off route (ledger id when no journal, journal id when 5800 posted).

## 2026-07 — Production stack of record: Neon + Railway + Vercel + R2 (supersedes ALL "Render" references)

**Authoritative stack (verified 2026-07):**
- **Database:** Neon (managed Postgres). `DATABASE_URL` on Railway points here.
- **Backend API + worker:** **Railway** (`mizan-api` service). Auto-deploys from GitHub `main`; runs `alembic upgrade head` (via `scripts/migrate_production.sh`) as its **pre-deploy command**, so each deploy migrates Neon automatically. The Docker entrypoint runs uvicorn only — migrations are the Railway pre-deploy step, not the entrypoint (single migration path).
- **Frontend:** **Vercel** (Next.js). Netlify → Render → Vercel; only Vercel is current.
- **Auth:** Clerk. **Backups:** Cloudflare R2 (nightly `pg_dump`).

**History:** Backend was briefly targeted at Render (old `render.yaml` blueprint, the "Render API" language in DEPLOY.md / archived `docs/archive/ops/GO_LIVE_RUNBOOK.md` / older DECISIONS entries) — that is **stale**. `render.yaml` was **removed** (owner-approved docs cleanup); it is NOT the deploy path. The frontend moved off Render to Vercel when Render credits ran out. Wherever any doc says "Render (API)" or "Render pre-deploy," read **Railway**.

**Prod status (2026-07):** Neon at migration `072` (head) — backend fully current. Take a fresh R2 backup before any future in-place data migration (e.g. the 071 enum-normalize pattern that rewrites `accounts` + `journal_entry_lines`).

## 2026-07 — Frontend hosting moved Netlify → Vercel (supersedes 2026-06-27 hosting stack)

> ⚠️ **HISTORICAL — superseded 2026-07 by "Production stack of record: Neon + Railway + Vercel + R2" above.** The backend is on **Railway**, not Render, and Railway **auto-deploys from `main`** and runs `alembic upgrade head` pre-deploy. Every "Render" and "manual deploy" statement in this entry is obsolete; it is kept only so the Netlify→Vercel reasoning isn't lost.

**Choice:** Frontend now deploys on **Vercel** (was Netlify). Backend stays **Render** (FastAPI web + Celery worker + beat). This SUPERSEDES the "Production hosting stack (Phase 12 Slice 12.1)" entry below wherever it says Netlify.

**Consequences (do not re-add Netlify):**
- `netlify.toml` is retired — Vercel does NOT read it. Security headers (X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy) and static cache rules must live in `frontend/next.config.ts` `headers()`, not `netlify.toml`. (Tracked as the Vercel-cleanup slice, `POST_LAUNCH_PLAN.md` § Phase 13 / DEPLOY.)
- `CORS_ORIGINS` on Render must be the Vercel production origin; `NEXT_PUBLIC_API_URL` on Vercel must point at the Render API (SEC-4 makes a missing value hard-fail the prod build — intended).
- Render services are `autoDeploy: false` → API deploys are MANUAL. A GitHub push runs CI only, not a deploy.
- The stale "Railway CORS_ORIGINS" hint in `frontend/src/lib/api.ts` should read Render.

~~**Deploy reality (2026-07):** last successful prod deploy is `68a262a` — ~72 commits behind `main`.~~ **Resolved.** Railway auto-deploys from `main`; the backlog is shipped. See archived `docs/archive/ops/PRE_DEPLOY_CHECKLIST.md` for the one-time cutover checklist; living ops guide is `DEPLOY.md`.

## 2026-06-25 — Delivery monthly gross sales + platform-linked commission (Decisions §9; migration `059`)

**Choice:** Simplify delivery intake to **one posted monthly gross sales entry per platform per calendar month** (KDV dahil). Same workflow for **all** platforms (Getir, Yemeksepeti, Trendyol, etc.) — owner enters gross only; no per-report commission/net split on the sales row.

**Monthly sales posting:** `post_delivery_report()` posts **Dr** platform clearing / **Cr** `4000` for **gross** at **month-end date** (`period_year` + `period_month`). Partial unique index on `(entity_id, delivery_platform_id, period_year, period_month)` where posted — one entry per platform per month. Duplicate post → 409.

**Commission e-Faturas:** Reuse `invoice_drafts` with `invoice_kind=delivery_commission`. Commission drafts link to **`delivery_platform_id`** (not `delivery_report_id`). On PDF upload, **Komisyon** layout auto-detects kind and matches platform by supplier name/VKN. Post: **Dr** `5500` + **Dr** `1500` / **Cr** platform clearing (gross). Removed report-linked commission API (`link-delivery-report`), `commission_kurus`/`net_kurus` on reports, and `commission_journal_entry_id`.

**Reconciliation:** `balance_left_kurus` = posted gross sales − commission posted (e-Fatura gross) − bank settlements received. Clearing GL balance shown separately; dashboard exposes non-zero `delivery_balance_left` rows.

**Deferred:** Full Turkey output-VAT split on delivery sales (KDV ayrıştırma) — gross-only revenue posting for now.

**Migration:** Alembic `059` — `period_year`/`period_month` on `delivery_reports`; `delivery_platform_id` on `invoice_drafts`; drops report commission columns and invoice `delivery_report_id`.

**API:** `POST .../delivery/reports` body uses `period_year`, `period_month`, `gross_kurus` only; `POST .../invoices/drafts/{id}/link-delivery-platform` / `unlink-delivery-platform`; removed `link-delivery-report`.

**Supersedes (partially):** 2026-06-22 delivery platform reports slice (gross/commission/net per upload) and commission e-Fatura slice (report-linked commission + `in_transit_kurus` naming) — historical entries retained below with **superseded** notes where applicable.

## 2026-06-27 — Clearance auto-pick for POS/delivery settlements (Phase 12.5; `v0.72.0-clearance-auto-pick`)

**Choice:** Extend post-import rule auto-apply so HIGH-confidence learned rules for **`pos_settlement`** and **`delivery_settlement`** auto-**link** bank inflows to **existing** settlement records — never auto-create settlements or post new GL from the auto path.

**Gating:** Same HIGH-confidence + non-conflict checks as `v0.71.15`. Inflow only (`amount_kurus > 0`). **Exactly one** unused settlement must match amount + date (+ bank account). Zero matches → `needs_review` ("no matching … settlement on file"). Multiple matches → `needs_review` (delivery: "multiple delivery settlements match — confirm manually"; POS: same pattern). Linked lines flagged `classification_source=rule_auto`.

**Delivery platform:** Learned rules carry no `platform_id`. Auto-link searches all active entity delivery platforms via `list_delivery_platforms` + `_find_matching_delivery_settlement`; platform is inferred only when **one** platform has a matching unused settlement.

**Reuse:** `_find_matching_pos_settlement`, `_link_pos_settlement_to_line`, `_find_matching_delivery_settlement`, `_link_delivery_settlement_to_line` from `statements.py` — same link semantics as manual classify (status `LINKED`, journal from settlement row).

**Alternatives considered:** Auto-post new settlement when no match (rejected — creates ledger without human confirmation); auto-link without learned rule (rejected — amount+date collisions too risky); require platform on learned rule (rejected — owner learns from description token only).

**Owner sign-off APPROVED (2026-06-28).** **677 pytest green** at sign-off.

## 2026-06-27 — Statement classification learning & rule auto-apply (Phase 12.5; `v0.71.14`–`v0.71.15`)

**Per-entity rules only:** Learned `StatementClassificationRule` rows are **entity-scoped with RLS** (`statement_classification_rules` registered in `RLS_TABLES`). Rules learned in entity A are never visible or applied in entity B. No global/shared rule store across users or restaurants.

**Suggestions vs auto-post:** `suggest_classification()` is read-only — it never posts GL or changes line status. Suggestions appear on `needs_review` lines; conflicting rules for the same description → **no suggestion** (owner must decide manually).

**Auto-post scope (`v0.71.15`, extended `v0.72.0`):** On import, a **single non-conflicting HIGH-confidence** rule may auto-classify and post **only** `bank_fee` (via `post_bank_fee`) or `supplier_payment` (via existing payable posting / exact amount+date link guard). **`pos_settlement` / `delivery_settlement`** auto-**link** to existing settlement records when exactly one unused match exists (`v0.72.0` — link-only, never creates settlements). Never auto-link supplier payment unless `_find_matching_payment` agrees. Below HIGH confidence or any conflict → `needs_review` + suggestion, **no posting/link**. Other classifications (transfer, etc.) always require manual review.

**HIGH confidence:** `confirmation_count >= 3` **and** `confirmations_since_correction >= 3` with no recent correction degrading the streak. If the owner confirms a **different** classification for the same token, `confirmation_count` **resets to 1** (flip-flopping token must not auto-apply).

**Corrections:** `correct_statement_line` reverses POSTED lines through the existing **`void_journal_entry`** path (books stay tied; audit immutable). LINKED lines unlink without voiding the underlying payment journal. Correction increments `correction_count`, zeros `confirmations_since_correction`, and **learns the corrected mapping** so the next identical line uses the fix — not the old rule. Auto-posted lines flagged `classification_source=rule_auto` / journal `source=RULE_AUTO` for audit/filter.

**Token trim:** `create-supplier-from-line` accepts optional `match_token` (e.g. `MIGROS`) so learned rules generalize across varied descriptions; classify learn-on-confirm uses normalized description when no explicit token.

**Alternatives considered:** Global rule pool across entities (rejected — privacy + unlike-for-unlike restaurants); auto-post all classification types at HIGH (rejected — money-critical types need extra params); hard-delete rules on correction (rejected — downgrade + relearn preserves audit trail).

## 2026-06-27 — Production hosting stack (Phase 12 Slice 12.1)

**Choice:** Split hosting by layer — **Netlify** for Next.js frontend (`netlify.toml`, monorepo `base=frontend`); **Render** for FastAPI web + Celery worker + Celery beat (`render.yaml` then; **file since removed** — API is Railway, `backend/Dockerfile`). Managed **Postgres** (Neon/Supabase) and **Upstash Redis** via env URLs. **S3-compatible** storage (R2/S3) for off-site backup bundles only; **uploads stay on persistent disk** mounted at `/app/data/uploads` on the API host (no cheap Netlify Blobs adapter for runtime uploads).

**CORS:** `CORS_ORIGINS` comma-separated env replaces hardcoded localhost in `main.py` — required for browser calls from Netlify to Render.

**Out of scope this slice:** Production `alembic upgrade head`, Clerk live keys, live deploy — owner steps in `DEPLOY.md`; execution in Slice 12.2.

## 2026-06-27 — Production provisioning (Phase 12 Slice 12.2)

**Choice:** Canonical production schema = **`alembic upgrade head` only** (no `init_database` / schema drop). `run_production_migrations()` runs migrate + `mizan_app` grants; `verify_production_database()` asserts Alembic head, RLS on every `RLS_TABLES` entry, named lookup policies, and immutability triggers.

**Readiness:** `GET /health/ready` pings Postgres (503 if unreachable); Render health check and pre-deploy migrate/verify on API deploy.

**Boot guards:** `APP_ENV=production` rejects localhost CORS default, Clerk test keys (`sk_test_`/`pk_test_`), disabled auth enforcement, and missing JWT verification env.

**Owner runbook:** `DEPLOY.md` + `scripts/smoke_staging.sh`; Clerk JWT template must include `email` + `email_verified`.

**Alternatives considered:** `create_all` bootstrap for prod (rejected — drift from Alembic chain); init_database on boot (rejected — non-idempotent, bypasses migration history).

**Alternatives considered:** Railway (equivalent to Render — documented in DEPLOY.md); Netlify Functions for API (rejected — FastAPI + Celery + pg_dump need a long-running host).

## 2026-06-27 — Pre-launch security pass (Phase 12 Slice 12.5)

**Choice:** Automated pre-go-live gate in CI + owner scripts — `pip-audit` on **production** dependencies only (`security_dependency_scan.sh`); tracked-source secret pattern scan (`security_secrets_audit.sh`); production-like auth/CORS env pytest for `test_launch_settings.py` + `test_security_invariants.py` with `APP_ENV=test` for DB (`security_production_pytest.sh`).

**KVKK / data protection:** Documented owner conscious decision in `DEPLOY.md` §14 — encryption at rest (managed Postgres), restricted backup-bucket credentials, known entity-deletion path (operator process in v1; no self-service delete UI). Owner sign-off required before real people's data.

**Not in slice:** Self-service GDPR/KVKK erasure UI; automated KVKK compliance certification.

## 2026-06-27 — Observability (Phase 12 Slice 12.4)

**Choice:** Optional **Sentry** via `SENTRY_DSN` — `sentry-sdk[fastapi]` init at boot when set; no DSN = no error tracking (dev/test unchanged). Production **JSON logs** on stderr + request logging middleware (method, path, status, duration; no bodies/secrets).

**Rate limiting:** In-memory **60 req/min per IP** in production only (`RATE_LIMIT_PER_MINUTE`); exempt `/health`, `/health/ready`, `/docs`, OpenAPI. **Not shared across Render instances** — acceptable for single-instance launch; document Redis-backed limit if scaled.

**Uptime:** Render health check stays on `/health/ready` (DB ping); external uptime monitor recommended on same path; Netlify frontend needs no API health check.

**Owner runbook:** `DEPLOY.md` §12 — create Sentry project, set DSN on Render, enable alerts + optional external uptime.

**Alternatives considered:** slowapi/Redis rate limit (deferred — extra infra for launch); mandatory Sentry in dev (rejected — optional only).

## 2026-06-27 — Backup restore drill (Phase 12 Slice 12.3)

**Choice:** Restore-verify is a **real drill**, not a code-only checkbox — shell scripts (`verify_backup_restore.sh`, `run_backup_drill.sh`) for owner staging/prod on managed Postgres; CI installs `postgresql-client` so pytest restore tests run in pipeline when pg tools are present.

**Pipeline:** Celery beat runs backup → `verify_latest_backup()` (scratch DB + ledger integrity) → prune; failures log at ERROR on worker (`daily backup task failed`).

**Owner runbook:** `DEPLOY.md` §11 + `OPS_RESTORE.md`; staging-first before production trust.

**Alternatives considered:** New `/health/backup` endpoint (rejected — verify is heavy, owner-triggered); skip CI pg tools (rejected — restore path never exercised in CI).

## 2026-06-24 — Card-tip day ops guidance (Phase 8.8 H4)

**Choice:** When Z ≠ system card, Needs Review `review_reason` explains the owner workflow instead of a generic mismatch line. If Z exceeds system card: on re-confirm, reallocate cash→card so card equals Z (same daily total), record the tip on the expense paper (`Dr 5700 / Cr cash`), then confirm again. Decisions §9 operator note documents the same steps.

**What changed:** `_z_mismatch_review_reason()` in `daily_summary_service.py`; Decisions §9 operator note; integration test in `test_pos_card_tips.py`.

**Not in slice:** Frontend copy (Phase 9 Slice 2d).

## 2026-06-24 — Z report match-or-review; no POS tip posting (supersedes Slice B1 tip basis)

**Canonical Z description (`v0.57.0`).** Single source of truth for card-terminal Z handling — supersedes original Slice B1 (`v0.49.0`) `system`/`z_report`/`ask` GL model below.

**Choice:** Simplify POS daily-summary confirm per owner direction: tips are **only** on the expense list (`Dr 5700 / Cr cash` via `post_expense_entry`), never derived or posted at POS. When `card_tips_z_report_enabled` is on, the owner enters the card-terminal **Z report** with the intake; the app compares **Z to system card sale** — **match → post** cash + card as on the system slip; **mismatch → Needs Review** (owner corrects figures). Removed `card_sale_basis` / `expected_tip_kurus` from confirm APIs; `card_sale_basis` entity setting is **deprecated** (ignored). Removed `POS_CARD_TIP` posting from `confirm_pos_daily_summary`; card clearing (`1400`) debits **system card sale** only. `JournalEntrySource.POS_CARD_TIP` retained in the registry for voiding any historical rows. Ops workflow when Z > system card: Phase 8.8 H4 (reallocate cash→card, expense-paper tip, re-confirm).

**GL:** Sales gross — `Dr cash / Cr 4000` + `Dr 1400 / Cr 4000` (card = system slip). Tips on expense paper roll into P&L (`5700`) and reduce cash on the balance sheet — same as any expense line.

**Tests:** `test_pos_card_tips.py` rewritten for match-or-review; `test_expense_receipt` asserts P&L + balance sheet after multi-line confirm.

**Status:** money-critical — owner sign-off required.

## 2026-06-24 — Expense receipt OCR multi-line + manual daily sales (Phase 8.7; owner decision)

**Choice:** Supersedes Slice C tip-only OCR with a **parent intake** model (`expense_receipt_intakes` + `expense_receipt_lines`). One uploaded photo → N draft lines → atomic confirm posts N `ExpenseEntry` rows via existing `post_expense_entry` (`source=expense_entry`, no new `JournalEntrySource`). Fingerprint dedup moves to the intake table; migration `048` drops the per-row unique on `expense_entries.source_document_fingerprint` (blocked multi-line from one photo).

**Receipt OCR:** `adapters/ocr_ai/expense_receipt.py` — fixture registry → UTF-8 heuristics → vision OCR (strict JSON, env-gated). One line per item; tip → `5700`, others → `5200`. Cash-only (`money_account_id` must be cash). Review-first; deterministic Needs Review guards (no lines, zero amounts, fuzzy items, optional total mismatch).

**API:** `POST/GET .../expense-receipts`, `POST .../confirm`, `POST .../reject`. Legacy `POST .../expenses/tip-photos` delegates to unified intake.

**Manual sales:** `POST .../pos/manual-daily-sales` — typed cash + card; reuses `confirm_pos_daily_summary` posting path; optional Z-report tip when entity enabled.

**Frontend (Phase 9):** **New** dropdown — manual expense, manual daily sales, expense receipt upload; receipt review screen (photo + editable lines).

**Status:** money-critical — independent review + owner sign-off per slice.

## 2026-06-24 — Expense-photo OCR cash-tip (Slice C; owner ask)

**Choice:** Reuse the existing **expenses pipeline** to capture a cash tip read from an uploaded receipt photo, rather than build a new intake table. A tip is already a cash expense (`Dr 5700 Tips Expense / Cr cash`, Slice A); the only new need is reading the tip off a photo and holding it for review. The photo upload creates an `ExpenseEntry` in `needs_review` pointed at `5700`; confirm posts it through the unchanged `post_expense_entry` boundary with `source=expense_entry`. Because no new `JournalEntrySource` is introduced, the correction registry, cash-flow categorization, and RLS registries need **no changes** (connected-surface audit).

**Reader:** `adapters/ocr_ai/expense_photo.py` mirrors the POS daily-summary reader — a fixture registry (deterministic tests) first, then UTF-8 text heuristics; real binary images raise `ExpensePhotoUnsupportedError` and route to Needs Review until vision OCR lands. Tip labels: `Bahşiş` / `Bahsis` / `Servis(  Ücreti)` / `Tip` / `Gratuity`. Amounts use the canonical `core/money.parse_try_loose` (no duplicate Turkish-number parser). Scope is deliberately the **tip only** — the general receipt total / line-item read stays the manual expenses pipeline's job (no speculative scope).

**Review-first:** nothing posts on upload. The draft carries a review reason ("Tip read from expense photo: 50,00 ₺ — confirm or correct" or, when nothing is found, "No tip detected — enter the tip amount"). Confirm (`ConfirmTipPhotoRequest`) may correct the **amount, cash/bank account, and date**. A zero/empty tip cannot post (`ExpenseNotReviewableError`); confirming a non-photo expense via this route is refused (`NotATipPhotoError`); confirming twice is blocked by the `needs_review` status guard (no double-post).

**Storage / dedup:** new nullable columns `expense_entries.source_document_fingerprint` (SHA-256) + `source_document_path`, with a unique `(entity_id, source_document_fingerprint)` constraint. Per-entity dedup (NULLs stay distinct, so manual expenses without a photo never collide; the same photo is allowed in different restaurants). The pre-insert `select` plus a commit-time `IntegrityError → DuplicateExpenseDocumentError` makes a concurrent-upload race a clean 409, not a 500.

**API:** `POST /entities/{id}/expenses/tip-photos` (multipart: `file` + `money_account_id` + `actor_id`) → draft; `POST /entities/{id}/expenses/tip-photos/{expense_id}/confirm` → posted. Migration `047_expense_source_document` (additive/nullable). Considered and rejected: a dedicated `expense_documents` intake table (over-built for a tip-only slice) and a shared OCR text-parsing module that would have refactored the money-critical POS reader (unnecessary blast radius — reused `parse_try_loose` instead).

**Status:** money-critical (touches the posting boundary + a migration) — independent review + owner sign-off required.

## 2026-06-24 — Card commission via total clearance (Slice B2; owner decision)

**Choice:** Hidden bank commission is derived as the **card-clearing residual** — no configuration. Both banks' card deposits credit the one card-clearing account `1400`; whatever remains after the owner records net deposits is the commission. The owner explicitly rejected a `commission_recognition` cadence setting ("keep it the way it was — I don't have to do anything"): record net deposits, then press one button when all deposits are in.

**Trigger:** owner decision — one button, **no period** (`ondemand_nodate`). Books whatever is currently in `1400`. (Considered and rejected: a per-period one-click and a fully-automatic month-end post.)

**GL:** `Dr 5300 Bank Charges / Cr 1400 Card Sales Clearing` for the current `1400` debit balance; `source=pos_commission_sweep`. Zeros the clearing account. No subledger row and **no migration** — a standalone GL journal (like a manual journal / opening-balance post).

**Guards:** reject a **zero** balance (`NothingToClearError` → 422 "nothing to clear") and a **negative** balance (deposits exceed card sales — review deposits first). **Phase 8.8 H1:** reject when reconciliation shows `in_transit_kurus > 0` and **no bank deposits recorded** (`pos_settlement_count == 0`) — `InTransitCardSalesError` → 422 with a clear message — so undeposited card sales cannot be swept as commission. After net deposits are in, `in_transit_kurus` may still reflect the commission residual in clearing (Slice B2 workflow); sweep is allowed once at least one settlement exists. **Repeatable** by design: each press clears the current leftover, so a later sales/deposit cycle is swept by pressing again (no per-period idempotency marker needed).

**Interplay with per-settlement commission:** unchanged and complementary — if a settlement already recorded commission (explicit or inferred from a linked batch), it credited `1400` by the gross, so the residual the sweep books is only the still-unaccounted commission. No double count.

**API:** `POST /entities/{id}/pos/clearing-reconciliation/clear-commission` → `{commission_kurus, clearing_balance_before_kurus, clearing_balance_after_kurus, clearance_date, journal_entry_id}`. Core: `post_card_commission_clearance()`. New `JournalEntrySource.POS_COMMISSION_SWEEP` (cash-flow operating; correction void-and-reenter).

## 2026-06-24 — Card tips via the card-terminal Z report (Slice B1; owner decision)

> **SUPERSEDED (`v0.49.0` → removed in `v0.57.0`).** Canonical model: see **"Z report match-or-review; no POS tip posting"** above. Do **not** re-implement `card_sale_basis`, `system`/`z_report`/`ask` GL legs, or `POS_CARD_TIP` posting at confirm. Historical record only.

**Choice:** Restaurants that collect tips on the card terminal reconcile them with the terminal's **Z report**. Z report total = system card sale + card tips, so the day's card tip is `tip = Z − system card sale`. Whether and how this is applied is **per-entity** (every restaurant runs differently — some take platform sales as cash on the Z report, some are card-only, etc.).

**Settings (`entity_settings`):**
- `card_tips_z_report_enabled` (`true`/`false`, default off) — when off, the daily summary posts gross card sales exactly as before; a passed `z_report_kurus` is ignored.
- `card_sale_basis` (`system` | `z_report` | `ask`, default **`ask`**) — how to treat a tip-bearing day:
  - `system` — book the POS system card sale as revenue; the tip is a **pass-through** (received via card clearing, paid to staff from the drawer); no P&L impact.
  - `z_report` — book the **Z total** as revenue; expense the tip to `5700` (paid to staff from the drawer).
  - `ask` — never auto-post a tip-bearing day; route to Needs Review so the owner decides per entry.

**GL model (anchor: `1400` card clearing must always be debited the full Z deposit so deposits + the commission sweep clear it to zero).** Worked example — system card sale 1000, tip 100, Z 1100, hidden commission 30, bank deposit 1070:

- **system basis:** card sale `Dr 1400 1000 / Cr 4000 1000`; tip pass-through `Dr 1400 100 / Cr cash 100`. `1400` = 1100. Revenue = 1000.
- **z_report basis:** card sale `Dr 1400 1100 / Cr 4000 1100`; tip expense `Dr 5700 100 / Cr cash 100`. `1400` = 1100. Revenue = 1100, tip expense = 100.
- both: deposit `Dr bank 1070 / Cr 1400 1070`; commission `Dr 5300 30 / Cr 1400 30` → `1400` = 0.

The `card_sales_batch.gross_amount_kurus` is stored as the full **Z** total (the amount that will be deposited) so clearing reconciliation and settlement/commission matching operate on the deposited figure. The tip leg is its own journal with `source=pos_card_tip` (separate from the `card_sales` sale journal) to keep cash-flow classification and corrections clean.

**Needs Review (nothing with a tip discrepancy auto-posts):** `ask` basis + tip > 0; `tip < 0` (Z below system sale); Z entered with no card sale; and an optional `expected_tip_kurus` cross-check that does not equal `Z − card`. The owner re-confirms with an explicit per-entry `card_sale_basis` override (and/or corrected figures) to post.

**What changed:** `features/pos/settings.py` (settings + `CardSaleBasis`); `ConfirmPosDailySummaryRequest` gains `z_report_kurus`, `card_sale_basis`, `expected_tip_kurus`; `PosDailySummary.z_report_kurus` (+ read schema); `confirm_pos_daily_summary` posts the tip leg per basis; the intake service resolves Z+basis and routes to Needs Review. New `JournalEntrySource.POS_CARD_TIP` (cash-flow operating; correction void-and-reenter). Migration `046_pos_card_tips_z_report` adds the nullable `z_report_kurus` column (additive).

**Not in slice:** commission recognition cadence (`commission_recognition`: per-settlement vs month-end) and the month-end **total-clearance** commission sweep (`1400` residual → `5300`) — Slice B2. Decisions doc §9/§14 updated.

## 2026-06-23 — Tips are an expense, not a pass-through liability (Slice A; owner decision)

**Choice:** A tip is an **expense paid from cash**, and sales are recorded **gross**. This reverses two prior signed-off decisions: Phase 6 "Tips (pass-through, not revenue/expense)" (`v0.35.0`) and Phase 8.6 Item 4 "carve tips from POS revenue at confirm" (`v0.47.17`).

**What changed:** New expense account `5700 Tips Expense / Bahşiş Gideri` (EXPENSE/DEBIT). Removed the entire Tips Payable liability subsystem: `2260 Tips Payable` account, `tip_accruals`/`tip_payouts` tables, `features/tips/`, `core/tips/posting.py`, `JournalEntrySource.TIP_ACCRUAL`/`TIP_PAYOUT` (+ correction registry entries + `correct_tip_accrual/payout`), the `tip_accruals` control-account tie, the `tip_accruals`/`tip_payouts` RLS entries, and the cash-flow TIP_* source classifications. POS daily-summary confirm now posts **gross** revenue (removed `_accrue_pos_tips`/`_tip_split`/`tips_kurus` plumbing and the `pos_daily_summaries.tips_kurus` column). A tip is now recorded through the existing expenses pipeline against `5700` from a cash money account (`Dr 5700 / Cr cash`). Migration `045_tips_expense_not_liability` drops the tables/column and removes `2260`, guarded to abort if any tip rows or `2260` postings exist (pre-launch: none; if real data existed it would be reversed via the posting boundary, never hard-deleted).

**Phase 8.8 H2 guard:** `post_expense_entry` rejects account `5700` unless `money_account` is cash (`InvalidExpensePostingError` → 422 "tips expense must be paid from a cash account"). Receipt intake was already cash-only at upload; this closes the adversarial gap on generic `POST .../expenses` and any other caller of the posting boundary.

**Not in slice:** Z-report ↔ system ↔ bank total-clearance reconciliation (card tip vs hidden bank commission) and the expense-photo OCR — separate later slices (B and C). Decisions doc §9/§14 updated.

## 2026-06-23 — Flexible dates + soft period locks (Phase 8.5 Slice 4)

**Choice:** User-entered **calendar dates** for all transaction dates (`entry_date`, movement dates, void/reversal dates). No timezone setting; audit timestamps UTC via `utcnow()`. Default entry date when omitted: `datetime.now(timezone.utc).date()` (not local machine tz). Go-live floor from `entity_settings.go_live_date` — reject earlier dates at posting boundary (422).

**Soft locks:** `period_locks` table (`lock_kind` day|month, `period_start`/`period_end`, `closed_at`/`closed_by`, `reopened_at`/`reopened_by`, `dirty`). `period_lock_audit_events` for close, reopen, unlock_write. Active lock (`reopened_at IS NULL`) blocks post/void/correct for non-owners when any checked date falls in range. Owner may write with required `period_unlock_reason` (body field on mutation requests) — audited. Owner-only close/reopen via `require_owner_members`. `dirty` set when writes touch a period that was ever closed. Central guard `assert_entry_dates_allowed()` in `core/period_locks/guards.py` called from `prepare_journal_entry`, void, and `_correct_journal_entry_in_transaction` (checks original entry_date, void_date, corrected entry_date).

## 2026-06-23 — Correct/amend whitelist guard (Phase 8.5 Slice 2)

**Choice:** Generic ledger correct uses a **whitelist** (`GENERIC_CORRECTABLE_SOURCES = {MANUAL, BANK_FEE}`), not a blocklist of known subledger sources. Every other `JournalEntrySource` is either in `DEDICATED_CORRECTION_ROUTES` (type-specific flow) or `VOID_AND_REENTER_SOURCES` (409 with “void and re-enter”). `verify_correction_source_registry_complete()` + permanent test ensure new enum values fail CI until classified.

## 2026-06-23 — Subledger-safe correct/amend (Phase 8.5 Slice 2 follow-up)

**Choice:** Generic ledger correct is manual-only; subledger-backed journal sources must use type-specific correction flows in `app/core/ledger/correction.py`. Each flow atomically: GL correct via `_correct_journal_entry_in_transaction`, append reversing subledger row on reversal JE (opposite sign, immutable), append new subledger row on corrected JE, update mutable detail tables where applicable (`expense_entries`, `invoice_drafts`, `tip_accruals`/`tip_payouts`). Dedicated HTTP endpoints for supplier payment, customer payment, FX purchase; core helpers also cover credit sale, supplier invoice, expense entry, staff, partner, tips, FX conversion/spend.

**Not in slice:** Per-feature HTTP endpoints for every type (staff/partners/tips/invoices/expenses use core correction helpers; add routes when frontend needs them).

## 2026-06-23 — Pagination + search + filters (Phase 8.5 Slice 3)

**Choice:** Shared `app/core/listing/` module — limit/offset pagination (default 50, max 200), `PaginatedListOut` response shape (`items`, `total`, `limit`, `offset`). Free-text `q` uses Turkish-aware normalization (same rules as expense-item matching: I→ı, İ→i, casefold). Consistent filter param names: `q`, `from`, `to`, `min_amount`, `max_amount`, `status`, plus resource-specific `*_id` filters. All entity-scoped list endpoints updated; new `GET .../ledger/entries` for journal entry search. Payables/receivables summaries paginate row lists but compute aggregate totals over full filtered set.

**Not in slice:** Cursor-based pagination; normalized search columns in DB (SQL `turkish_fold` helper used instead).

## 2026-06-23 — Atomic correct/amend (Phase 8.5 Slice 2)

**Choice:** One backend operation `correct_journal_entry()` — void + reversal + corrected post in a single DB transaction. Never client-orchestrated void-then-create. Generic ledger endpoint `POST .../ledger/entries/{id}/correct` (not per-feature amend routes). Links via `amends_entry_id` / `amended_by_entry_id`; corrected preserves original `source`. Audit: VOID on original, POST on reversal and corrected, AMEND on corrected.

**Not in slice:** Per-feature amend endpoints; pagination; UI.

## 2026-06-23 — Idempotency on writes (Phase 8.5 Slice 1)

**Choice:** Central `IdempotencyMiddleware` (not per-route) intercepts POST/PATCH/PUT/DELETE. Client sends `Idempotency-Key` UUID per distinct submission; scope = `user_id` + method + path + key (anonymous sentinel when auth off). Repeated key returns stored JSON + status; different keys with same payload both post. `idempotency_enforcement` env setting (default true; false in pytest). Table `idempotency_records` (not entity-scoped, no RLS). Alembic `039`.

**Not in slice:** Near-duplicate detection / soft "possible duplicate?" prompt (separate UX concern).

## 2026-06-23 — Phase 8 owner sign-off

**Status:** Phase 8 (roles, backups, security hardening, launch readiness, auth hardening, DB provisioning) owner signed off. Backend v1 complete at tag `v0.47.2-phase8-db-provisioning` (423 pytest). Next work: Phase 8.5 pre-frontend API hardening before Phase 9 frontend.

## 2026-06-22 — Auth hardening + pre-sign-off (Phase 8 Slice 5)

**Production guards:** Boot refuses `CLERK_TEST_MODE=true` when `APP_ENV=production`. `CLERK_AUDIENCE` required alongside `CLERK_JWKS_URL` and `CLERK_ISSUER` when auth enforcement is on and not in test mode.

**Clerk claims:** `_extract_email` requires explicit `email_verified=true` in JWT — no fallback to unverified `email` or `primary_email_address`.

**Permanent guard tests:** Route-guard inventory (every entity-scoped FastAPI route must depend on a auth guard); single posting boundary (no `JournalEntry` construction outside `core/ledger`); RLS registry parity + live policy check against PostgreSQL.

**RLS fix:** Completed `RLS_TABLES` for tables already migrated; `_apply_entity_guc` + delivery platform lookup re-sync GUC after connection churn post-commit.

**Not in slice:** Alembic revision id length fix (`006_ledger_immutability_bootstrap` > 32 chars blocks empty-DB `upgrade head` — pre-existing).

## 2026-06-22 — Clerk launch readiness (Phase 8 Slice 4)

**Choice:** Replace `X-User-Id` transport with verified Clerk session JWT (`Authorization: Bearer`). Verification via Clerk JWKS — signature, issuer, audience, expiry. Keys from env only (`CLERK_JWKS_URL`, `CLERK_ISSUER`, `CLERK_AUDIENCE`); no hardcoded secrets.

**Provisioning:** Invite-only. Local `users` row pre-created by admin; first Clerk sign-in links `external_auth_id` when verified email matches. No self-service signup. Unverified email, unknown email, identity conflict, or inactive user → denied with audit event.

**Enforcement:** `AUTH_ENFORCEMENT` default `true`. Production boot (`APP_ENV=production`) refuses start if enforcement off or Clerk keys missing when not in test mode. Existing permission guards unchanged — only identity resolution changed.

**Test mode:** `CLERK_TEST_MODE=true` accepts deterministic tokens `test:{clerk_id}:{email}` for pytest (no live Clerk).

**Schema:** `users.external_auth_id` (unique, nullable); `auth_audit_events` for login success/denial/token invalid. Alembic `037`.

**Not in slice:** Clerk frontend UI, webhooks, orgs, OAuth provider config (Clerk Dashboard), password flows.

## 2026-06-22 — Entity roles & permissions (Phase 8 Slice 1)

**Choice:** Per-entity roles via `entity_memberships` (FK to global `users` table). Four roles: `owner`, `partner`, `cashier`, `partner_view_only` — matching Decisions §18. Extensible `Permission` string enum with `ROLE_PERMISSIONS` map. v1 identity transport: `X-User-Id` header (UUID) — no JWT/login/password/OAuth this slice.

**Enforcement:** `settings.auth_enforcement` / env `AUTH_ENFORCEMENT=true` for production. Default `false` so existing tests and dev workflows pass without headers. When on: guarded routes require header + membership + permission.

**Permissions (v1):**
- `financial_reports:read` — P&L, balance sheet, cash flow, period comparison (+ exports). Owner, partner, partner_view_only. **Not** cashier (DESIGN_SYSTEM).
- `operations:write` — posting/mutations. Owner, partner, cashier.
- `reports:read` — dashboard, KDV input, delivery sales. All roles including cashier.
- `admin:manage_members` — list/add/patch memberships. Owner, partner.

**Guarded routes (this slice):** financial report GET + export endpoints only. Dashboard, KDV, delivery sales unguarded. Pattern: `financial_reports_guard` dependency — no-op when enforcement off.

**API:** `POST/GET /users`; `GET/POST/PATCH /entities/{id}/members`. User bootstrap open (no password).

**Not in slice:** JWT/Clerk/OAuth, month locking for cashier write restrictions (deferred), enforcing permissions on every endpoint, UI, RLS on `users`.

## 2026-08-03 — Custom member access (Option B)

**Choice:** Owners configure **per-member grants** per restaurant (Decisions §18). Canonical catalog in `backend/app/core/auth/grants.py` (mirrored in `frontend/src/lib/member-grants.ts`). Stored as JSONB `entity_memberships.grants`; migration `088` backfills from role preset. Role enum remains for display and preset shortcuts (`ROLE_PRESET_GRANTS`).

**Grant groups:** API capabilities (`operations:write`, `daily_transactions:write`, `financial_reports:read`, `reports:read`, `admin:manage_members`); navigation (`nav:*`); Record hub actions (`record:sales`, …); scopes (`scope:live_month_edit_void`, `scope:switch_entity`, `scope:financial_dashboard_kpis`, `scope:export`).

**Enforcement:** `effective_grants(membership)` resolves stored list or role fallback. Backend `require_permission` / guards read grants; frontend `useEntityAccess().grants` + `entity-access.ts` helpers. Live-month posting limit when `scope:live_month_edit_void` without `operations:write`.

**UI:** Settings → Members & roles → **Edit access** (`MemberAccessEditor`); `PATCH /entities/{id}/members/{id}` accepts `{ grants: string[], role? }`.

**Invariant:** Run `alembic upgrade head` (`088`) before deploying code that reads `grants` — otherwise members API 500s.

## 2026-08-21 — Enforce `scope:export` on generated downloads

**Choice:** Make the previously dead `scope:export` grant real. **View** a report = existing read grant alone; **download** a generated Excel/PDF = that read grant **and** `scope:export`. Raw uploaded-file `FileResponse`s (invoice documents, expense photos, restaurant logo) stay on `member_read_guard` only — inline preview must keep working for view-only.

**How:** One shared FastAPI dependency `export_scope_guard`, layered **after** each route’s existing read guard on every generated-export route (reports, month pack, S9 book exports, subledgers, supplier activity, delivery/POS exports, group-menu PDF). No per-route copies of the check. Frontend hides Download/Export chrome (`DownloadMenu` funnel + standalone buttons) when the grant is missing.

**Presets:** owner + partner include `scope:export`; cashier and `partner_view_only` do not. Migration `096` **adds** the grant where the new preset includes it and it is missing, and **strips** it from existing `partner_view_only` stored grants (088 had seeded it). Per-member override in Settings remains available afterwards.

**Why:** Exporting books is a privileged action distinct from on-screen viewing; a dead grant in Settings was misleading and left downloads open to anyone who could read.

## 2026-06-22 — Daily expenses + spelling tolerance (Phase 6 Slice 6)

**Choice:** Daily handwritten and manual typed expenses are first-class `expense_entries` — post Dr expense / Cr bank or cash via `post_expense_entry()` (`JournalEntrySource.EXPENSE_ENTRY`). `has_source_document=false` when no receipt attached. Item descriptions use canonical `expense_items` + `expense_item_aliases` with Turkish-aware normalization (`normalize_expense_item_text`) and fuzzy match (≥0.85 → `needs_review` until owner confirms; confirm remembers alias). Only `posted` expenses hit GL.

**Bank classify `rent_utility`:** Outflow only; owner supplies `expense_account_id` (e.g. `5000` rent, `5200` utility); same posting path; links `expense_entry_id` on statement line.

**API:** `POST/GET /entities/{id}/expense-items`, `POST .../expense-items/merge`, `POST/GET /entities/{id}/expenses`, `POST .../expenses/{id}/confirm-item`.

**Not in slice:** OCR for handwritten papers, document upload/archive, credit card statement extraction, UI, locked-period enforcement, expense sub-categories.

## 2026-06-22 — Bank feed adapter (read-only, deferred)

**Choice (future):** Add a **read-only** bank feed as an additional **input adapter** — account-information / transaction pull only. **Never payment-initiation**; the app never moves money. Output is the same normalized transaction row shape as the manual statement importer (`bank_statement_lines`), feeding the **same** downstream pipeline: classify → clearing → near-match → anti-double-count. No parallel classification or posting logic.

**Manual upload permanent:** CSV/statement file upload remains the universal fallback (every bank; feed connection down or unavailable). Feed and manual upload **coexist** — the feed does not replace upload.

**Design notes for implementation (when scoped):**
- Dedup on the bank's unique transaction ID (daily pulls overlap).
- Handle consent / token expiry and reconnect flows.
- Reconcile feed transactions to statement balance.
- Confirm connection route (direct bank API vs aggregator) before build.

**Scheduling:** Later enhancement — after core build (Phase 6–8 + sign-off). Not in current slice order.

## 2026-06-22 — Tips pass-through (Phase 6 Slice 5)

**Choice:** Tips are **pass-through**, not revenue or expense. Chart account **`2260` Tips Payable** (liability, credit normal balance) holds the "tips owed to staff" pot. **Card tip accrual** Dr `1400` Card Sales Clearing / Cr `2260`. **Cash tip accrual** (tips held in drawer) Dr cash GL / Cr `2260`. **Tip payout to staff** Dr `2260` / Cr cash GL — reject if pot balance insufficient. P&L unaffected.

**Why:** Decisions §9 — card tips are not sales; cash paid to staff is not expense; net zero on P&L.

**API:** `POST/GET /entities/{id}/tips/accruals`, `POST/GET /entities/{id}/tips/payouts`, `GET /entities/{id}/tips/balance`.

**Not in slice:** POS auto-extraction of tips, UI, locked-period enforcement.

## 2026-06-22 — User-managed delivery platforms (Phase 6 refactor)

**Choice:** Replace fixed `DeliveryPlatform` enum and hardcoded clearing codes (`1410`/`1420`/`1430`) with per-entity **`delivery_platforms`** table. Owner can **add**, **rename**, and **deactivate** platforms when `delivery_enabled`. Each platform row owns a **clearing GL sub-account** auto-created under parent **`1450` Delivery Platform Clearing** (same sub-account pattern as bank/card `money_accounts`). `delivery_reports`, `delivery_settlements`, bank classify `delivery_settlement`, commission posting, and clearing reconciliation all reference **`delivery_platform_id`** — iterate the entity's platform list, not a global enum. Remove comma-separated `delivery_platforms` entity setting (module toggle `delivery_enabled` only). Migration `032` seeds platforms from legacy clearing accounts and reparents them under `1450`.

**Why:** Decisions §9 — per-restaurant platform list varies; fixed enum does not scale; clearing sub-accounts mirror existing money-account pattern.

**API:** `POST/GET/PATCH /entities/{id}/delivery/platforms`; reports/settlements bodies use `delivery_platform_id`; statement classify uses `delivery_platform_id`.

**Prerequisite for:** commission e-Fatura clearing credit and Phase 7 delivery sales report (both keyed by managed platforms).

## 2026-06-22 — Delivery commission e-Faturas (Phase 6 Slice 3) — **superseded by 2026-06-25 monthly sales model**

**Was:** Report-linked commission via `delivery_report_id`; gross mismatch vs report `commission_kurus`; `commission_journal_entry_id` on report; `link-delivery-report` API; `in_transit_kurus` on reconciliation.

**Now:** Platform-linked commission via `delivery_platform_id`; auto-detect on upload; `balance_left_kurus` reconciliation. See **2026-06-25 — Delivery monthly gross sales** entry.

**Choice (historical):** Reuse existing e-Fatura intake (`invoice_drafts` / UBL-TR pipeline) for platform commission invoices. Platform remains a **vendor for document intake** (VKN, e-Fatura metadata) but commission posting does **not** use the supplier payables path. On post: **Dr** commission expense `5500` (net) + **Dr** Input VAT `1500` (per `vat_breakdown`) / **Cr** linked platform's clearing GL sub-account for commission **gross** (net + VAT). **Do not** credit `2000` Accounts Payable — commission was already deducted from the bank payout (`post_delivery_settlement()` credits clearing by net).

**Clearing lifecycle (per platform):** (1) report → Dr clearing / Cr `4000` gross; (2) settlement → Dr bank / Cr clearing net; (3) commission e-Fatura → Dr commission expense + Dr input VAT / Cr clearing commission gross → clearing balance **zero**.

**Why:** Decisions §9 — commission netted from payout, not a separate liability; AP would misstate payables and leave clearing unreconciled.

**Draft typing:** `invoice_kind` (`supplier` | `delivery_commission`), nullable `delivery_report_id` FK on `invoice_drafts` (Alembic `031`). Linking sets kind; gross mismatch vs report `commission_kurus` → `needs_review`; post blocked until aligned.

**Posting:** `post_delivery_commission_draft()` in `core/delivery/commission_posting.py` — separate from `post_confirmed_draft()` (supplier AP path unchanged). On success, `commission_journal_entry_id` stored on `delivery_report`; partial unique index prevents double commission post per report.

**Reconciliation:** `GET .../delivery/clearing-reconciliation` extended with `total_commission_posted_kurus`, `commission_posted_count`; `in_transit_kurus` = gross − settled net − commission posted; clearing balance → 0 when all three legs done.

**API:** `POST .../invoices/drafts/{id}/link-delivery-report`; existing `POST .../post` routes by `invoice_kind`; `JournalEntrySource.DELIVERY_COMMISSION`.

**Migration:** Alembic `031` — draft columns, report `commission_journal_entry_id`, `5500` expense account seed.

**Not in slice:** New OCR beyond existing e-Fatura adapters, tips, general expenses, UI, locked-period enforcement.

## 2026-06-22 — Delivery sales report (Phase 7)

**Choice:** Read-only **Delivery sales report** per entity — gross delivery sales **per configured platform** (from `delivery_platforms`) plus a **combined total**, filterable by **`from` / `to` date range** (inclusive on `delivery_reports.report_date`). **Source of truth:** `delivery_reports` with `status = posted` only — aggregate `gross_kurus` grouped by `delivery_platform_id`. Exclude draft, `needs_review`, and rejected rows. All entity platforms listed (active + inactive); zero gross when no posted reports in range.

**API:** `GET /entities/{id}/reports/delivery-sales?from=YYYY-MM-DD&to=YYYY-MM-DD` — one row per entity platform plus `total_gross_kurus`; `delivery_enabled` guard; `from <= to` validation.

**Why:** Decisions §9 / §10 — period view of delivery channel sales for dashboard and owner review; portal report intake remains authoritative.

**Not in slice:** Commission/net breakdown, Excel export (separate Phase 7 slice), UI, multi-entity roll-up.

## 2026-06-22 — Entity dashboard (Phase 7)

**Choice:** Read-only **entity dashboard** per Decisions §23 — single endpoint aggregating period metrics (`from`/`to` inclusive on `journal_entries.entry_date`, posted only) and point-in-time balances. **Sales:** GL credits to `4000` split by `journal_entries.source` (`cash_movement`, `card_sales`, `delivery_report`, other e.g. `customer_credit_sale`). **Expenses:** sum debits on `account_type = expense` (optional `expense_account_id`). **Net result:** total sales − total expenses (snapshot, not full P&L). **Payables:** reuse `list_payables()` total; preview top 5 suppliers by balance (`supplier_id` filter limits preview row only). **Receivables:** reuse `list_receivables()` total. **Delivery:** platform gross via `get_delivery_sales_report()`; in-transit via `get_delivery_clearing_reconciliation()` clearing balances — only when `delivery_enabled`. **Money:** sum active TRY bank+cash GL balances (`money_account_id` → single account); FX wallets with `native_quantity` + `try_cost_kurus` listed separately (not converted into TRY total). **Needs review:** current queue counts (invoice drafts, duplicates, bank lines, POS summaries, delivery reports, expenses). **Deferred:** tax-department payments (`null`).

**API:** `GET /entities/{id}/dashboard?from=&to=` — tag `dashboard`; `from <= to` → 422; missing entity → 404.

**Why:** Owner-facing restaurant snapshot before P&L/Balance Sheet slices; reuses existing services, no duplicate ledger logic.

**Not in slice:** Period comparison, Excel export, P&L/Balance Sheet, UI, tax-department payments.

## 2026-06-22 — P&L & Balance Sheet (Phase 7)

**Choice:** Read-only **Profit & Loss** and **Balance Sheet** per entity from posted GL. Shared `core/ledger/balances.py` — `period_activity_kurus()` (inclusive date range, natural sign by normal balance) and `balance_as_of_kurus()` (cumulative through `as_of`). **Posted only** (`status=posted`); **void reversals excluded** (`reverses_entry_id IS NULL`) so voided originals net to zero without double-counting the reversal entry.

**P&L:** All active `revenue` + `expense` accounts (including zero activity), ordered by `code`. Totals: `total_revenue_kurus`, `total_expenses_kurus`, `net_income_kurus`.

**Balance Sheet:** Active `asset`, `liability`, `equity` accounts in sections with subtotals. **Unclosed net income:** no year-end closing entries yet — cumulative revenue minus expense through `as_of` exposed as `unclosed_net_income_kurus` in the equity section (synthetic line, not a GL account). `total_liabilities_and_equity_kurus` = liabilities + equity GL + unclosed net income; `accounting_equation_balanced` when assets equal that sum.

**API:** `GET /entities/{id}/reports/profit-and-loss?from=&to=`; `GET /entities/{id}/reports/balance-sheet?as_of=`; tag `reports`; `from > to` → 422; missing entity → 404.

**Why:** Decisions §10 — ledger rolls up into financial statements; owner needs formal P&L and balance sheet before cash flow and export slices.

**Not in slice:** Cash flow statement, trial balance report, period comparison, Excel export, UI, year-end closing entries.

## 2026-06-22 — Cash flow statement (Phase 7)

**Choice:** Read-only **cash flow statement** per entity from posted GL on **TRY liquid** accounts only — active `money_accounts` with `account_kind` in `bank`, `cash` (not `foreign_currency`, not `credit_card`). Shared `core/ledger/balances.py` extended with `net_cash_effect_on_accounts()`; opening/closing via `balance_as_of_kurus()` (opening = day before `from`, closing = `to` inclusive). **Posted only**; **void reversals excluded** (`reverses_entry_id IS NULL`).

**Direct method:** Period journals touching TRY liquid GL lines categorized by `journal_entries.source` — debit to cash/bank = inflow, credit = outflow. **Transfers** between own accounts excluded (net zero at entity level). **Opening balance** journals excluded from operating/financing lines; in-range `opening_balance` net cash is **folded into `opening_cash_kurus`** so the first period that includes go-live still reconciles (`reconciled_to_categories`). Operating sources: POS/delivery settlements, supplier payments, expenses, fees, staff/partner/tip cash movements, FX spend on TRY accounts, manual, etc. Financing: `credit_card_payment`. Investing: empty (v1). `by_source` detail rows; `reconciled_to_categories` flag (category nets vs `net_change_kurus`).

**API:** `GET /entities/{id}/reports/cash-flow?from=&to=`; tag `reports`; `from > to` → 422; missing entity → 404. Tag `v0.40.0-phase7-cash-flow`.

**Why:** Decisions §10 / §15 — formal cash flow from ledger; TRY liquid scope matches owner cash position; inter-account transfers are not operating cash flow.

**Not in slice:** FX wallet native-currency flows, indirect method, period comparison, Excel export, UI, owner draw (no source yet).

## 2026-06-22 — Per-rate KDV input report (Phase 7)

**Choice:** Read-only **purchase / input KDV report** per entity — per-rate breakdown (1%/10%/20%/0% etc.) from posted e-Fatura `vat_breakdown` on `invoice_drafts`. **Source of truth:** `invoice_drafts` with `status = posted` only; includes `invoice_kind` `supplier` and `delivery_commission` (both post input VAT to `1500`). Excludes draft, needs_review, confirmed (unposted), duplicate, rejected. Inclusive `from`/`to` on `invoice_date`. Aggregate each draft's `vat_breakdown` entries by `rate_percent` (float key, sorted ascending); per rate: `base_kurus`, `vat_kurus`, `invoice_count` (distinct posted drafts at that rate — one invoice with two lines at same rate counts once).

**API:** `GET /entities/{id}/reports/kdv-input?from=YYYY-MM-DD&to=YYYY-MM-DD`; tag `reports`; `from > to` → 422; missing entity → 404. Tag `v0.41.0-phase7-kdv-input-report`.

**Why:** Decisions §11 — capture and show per-rate purchase KDV; input VAT only (not tax-authority payments); ready for future VAT return module.

**Not in slice:** Output VAT, VAT declaration, Excel export, UI, period comparison.

## 2026-06-22 — Excel export (Phase 7)

**Choice:** `openpyxl>=3.1` for Phase 7 read-report exports only (v1). Shared helpers in `core/excel/workbook.py`; per-report builders in `features/reports/excel_export.py`. Integer kuruş in cells (no Turkish locale formatting v1). One sheet per export; row 1 metadata + bold headers; `StreamingResponse` with `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`.

**API:** `GET .../reports/profit-and-loss/export`, `balance-sheet/export`, `cash-flow/export`, `kdv-input/export`, `delivery-sales/export`, `period-comparison/export` — same params and error handling as JSON routes.

**Not in slice:** PDF, supplier ledger/payables/bank/backup exports, UI download buttons, multi-entity roll-up, Turkish number formatting in cells.

## 2026-06-23 — PDF export for financial statements (Phase 8.5)

**Choice:** `reportlab>=4.0` for **P&L, balance sheet, cash flow** PDF exports only (shareable statements; other reports stay Excel-only v1). Builders in `features/reports/pdf_export.py`; reuses `format_try()` from `core/money.py` for Turkish display (`1.234,56 ₺`) at the render edge only. Entity name fetched from `entities` table for header; period + UTC generated timestamp. Same report service calls as JSON/Excel — no recomputation. `StreamingResponse` with `application/pdf` and `Content-Disposition` attachment filenames via shared `export_filename(..., extension=".pdf")`.

**API:** `GET .../reports/profit-and-loss/export/pdf`, `balance-sheet/export/pdf`, `cash-flow/export/pdf` — same query params and error handling as JSON/Excel routes. `financial_reports_guard` (cashier blocked).

**Not in slice:** PDF for KDV/delivery/period comparison; frontend download UI (Phase 9 Slice 8); multi-entity roll-up.

## 2026-06-22 — Period comparison report (Phase 7)

**Choice:** Read-only **period-over-period comparison** per entity — current window vs prior window. **Metrics** reuse existing report services (no duplicated GL logic): dashboard sales/expenses/net result, P&L `net_income_kurus`, KDV input `total_vat_kurus`, cash flow `net_change_kurus`, delivery gross (only when `delivery_enabled`). **Prior window default:** same inclusive length immediately before current (`period_days = (to - from).days + 1`; `prior_to = from - 1`; `prior_from = prior_to - (period_days - 1)`). Optional `prior_from`/`prior_to` override (both required if either set). Per metric: `current_kurus`, `prior_kurus`, `change_kurus`, `change_percent` (null when prior zero).

**Omitted v1:** Payables, receivables, TRY cash position — live subledger balances at query time, not true period-over-period without as-of ledger history.

**API:** `GET /entities/{id}/reports/period-comparison?from=YYYY-MM-DD&to=YYYY-MM-DD`; optional `prior_from`/`prior_to`; `from > to` or partial prior params or `prior_from > prior_to` → 422; missing entity → 404. Tag `v0.42.0-phase7-period-comparison`.

**Why:** Decisions §24 — reports wrapper includes period comparison (this vs last).

**Not in slice:** Excel export, UI, payables/receivables/TRY position comparison, budgets vs actuals.

## 2026-06-22 — Delivery platform reports (Phase 6 Slice 2)

**Choice:** `delivery_reports` table (entity RLS, unique `entity_id` + `file_fingerprint`, partial unique on posted `entity_id` + `delivery_platform_id` + `report_date`). Manual JSON intake stores gross/commission/net kuruş; math check `gross - commission = net` — mismatch → `needs_review` (post blocked until corrected). `post_delivery_report()` posts **Dr** platform clearing GL / **Cr** `4000` Sales Revenue for **gross only** — commission stored on report row for reconciliation but **not** posted yet (deferred to commission e-Fatura slice). Platforms are **user-managed** (`delivery_platforms` + sub-accounts under `1450`); legacy fixed codes migrated in `032`. `delivery_settlements` + `post_delivery_settlement()` **Dr** bank / **Cr** platform clearing for net payout. Entity setting `delivery_enabled` guards intake. Bank statement classify `delivery_settlement` (inflow only, `delivery_platform_id` required).

**Why:** Decisions §9 — per-platform portal reports are authoritative; clearing pattern mirrors card sales; irregular payout schedules reconciled via clearing balance.

**Migration:** Alembic `030` — `delivery_reports`, `delivery_settlements`, `delivery_settlement_id` on `bank_statement_lines`, clearing account seed.

**API:** `POST/GET .../delivery/reports`; `GET .../{id}`; `POST .../{id}/post`; `POST .../{id}/reject`; `POST/GET .../delivery/settlements`; `GET .../delivery/clearing-reconciliation`.

**Not in slice:** Commission e-Fatura posting, OCR/portal import, UI, locked-period enforcement.

## 2026-06-22 — POS daily-summary photo intake (Phase 6 Slice 1)

**Choice:** `pos_daily_summaries` table (entity RLS, unique `entity_id` + `file_fingerprint`). OCR v1 in `adapters/ocr_ai/pos_summary.py` — fixture registry (SHA256) + UTF-8 text heuristics for Turkish POS Z-report labels (Nakit/Kart/Toplam). Upload creates `draft` when cash + card = total, else `needs_review` with reason. Confirm (draft or needs_review with corrected `cash_kurus`/`card_kurus`) calls `confirm_pos_daily_summary()` — single transaction: card portion → `post_card_sales_batch()` pattern (Dr `1400` / Cr `4000`); cash portion → `post_cash_movement()` IN (Dr cash GL / Cr `4000`). **Never** posts POS aggregate total as one GL line. Links `card_sales_batch_id` and `cash_movement_id` on summary row. Reject → `rejected`. Duplicate upload → 409.

**Why:** Decisions §9 — primary sales source from POS daily summary photo; math check before posting; cash and card posted separately to revenue.

**Migration:** Alembic `028` — `pos_daily_summaries` with entity RLS.

**API:** `POST/GET .../pos/daily-summaries`; `GET .../{id}`; `POST .../{id}/confirm`; `POST .../{id}/reject`.

**Not in slice:** Real vision OCR/ML, delivery platforms, tips, manual sales entry, UI, locked-period enforcement.

## 2026-06-21 — Card sales → bank deposit reconciliation (Phase 4)

**Choice:** Manual `card_sales_batches` intake posts **Dr** `1400` Card Sales Clearing / **Cr** `4000` Sales Revenue (`JournalEntrySource.CARD_SALES`). Extend `post_pos_settlement()` with optional `commission_kurus` and `card_sales_batch_id`. Net-only (commission 0/null, no inference): unchanged 2-line journal (backward compat). With commission: single 3-line entry — **Dr** bank (net), **Dr** `5300` Bank Charges (commission), **Cr** `1400` (gross = net + commission). Inferred commission when batch linked and `commission_kurus` omitted: `commission = batch.gross - net`, `commission_inferred=True`; reject if gross < net. Reconciliation read API: clearing GL balance, total sales, total settled gross, in-transit (sales − settled gross), batch/settlement counts.

**Why:** Decisions §13 — card sales debit clearing, settlements credit clearing, commission as shortfall; reconcile clearing balance against sales vs deposits.

**Migration:** Alembic `021` — `card_sales_batches` table with entity RLS; `card_sales_batch_id`, `commission_inferred` on `pos_settlements`.

**API:** `POST/GET .../pos/card-sales`; extended `POST .../pos/settlements` body; `GET .../pos/clearing-reconciliation`.

**Not in slice:** POS photo OCR (Phase 6), near-match for settlements, `bank_fee` GL classify, UI.

## 2026-06-22 — FX spend / conversion (Phase 5 Slice 2b)

**Choice:** Average-cost spend from FX wallets via `compute_spend_at_average_cost()` (`try_cost = spend_native × total_try_cost // total_native`; full balance when spending all). **FX → TRY conversion:** `post_fx_conversion()` — Dr bank/cash (owner-entered `try_received_kurus`) / Cr FX GL (average cost) / Cr `4200` FX Gain or Dr `5600` FX Loss for realized difference; `fx_ledger` `SPEND` row (negative quantity + cost). **Direct FX expense:** `post_fx_expense_spend()` — Dr expense / Cr FX GL at average cost; no gain/loss line. Chart: split `4200` FX Gain (revenue) and `5600` FX Loss (expense); removed combined `5500`.

**Why:** Decisions §15 — spending/conversion at average book cost; realized gain/loss only when converting to TRY (owner enters TRY received); holdings never revalued (deferred).

**API:** `POST .../fx/conversions`; `POST .../fx/expense-spends`.

**Control accounts:** unchanged — `SUM(try_cost_kurus)` and `SUM(native_quantity)` still tie GL and wallet after spend.

**Not in slice:** FX holding revaluation, live rates, UI.

## 2026-06-21 — Forex purchase (Phase 5 Slice 2)

**Choice:** `MoneyAccountKind.FOREIGN_CURRENCY` with nullable `currency` column (`USD`/`EUR`/`GBP`) on `money_accounts`. FX wallets are GL sub-accounts under chart buckets `1010`/`1020`/`1030`; GL holds **TRY book cost in kuruş** (DEBIT normal balance). Native quantity tracked separately in append-only `fx_ledger_entries` subledger (`native_quantity` in foreign minor units, `try_cost_kurus` per movement). `post_fx_purchase()` atomically posts **Dr Cash&lt;CUR&gt; GL / Cr TRY cash GL** plus one subledger row. Tree API adds `foreign_currency` branch (`usd`/`eur`/`gbp`) with `native_quantity` on leaves — never live-converted.

**Why:** Decisions §15 — track FX by quantity in native currency; owner-entered TRY cost only; no online rates; average-cost foundation via per-purchase `try_cost_kurus`.

**Migration:** Alembic `024` — extend `money_account_kind`, `currency` column, `fx_ledger_entries` with entity RLS + immutability triggers.

**API:** `POST .../fx/purchases`; `GET .../fx/accounts/{id}/ledger`; `GET .../fx/accounts/{id}/balance`; FX wallet creation via existing `POST .../banking/accounts` with `account_kind=foreign_currency` + `currency`.

**Control accounts:** `SUM(fx_ledger_entries.try_cost_kurus)` = FX GL balance; `SUM(native_quantity)` = wallet quantity balance.

**Not in slice:** ~~Spending FX, conversion back to TRY~~ (see FX spend slice), salaries, ~~gain/loss~~ (realized on conversion only), live rates, FX opening balances (quantity model), UI.

## 2026-06-25 — FX purchase: cash drawer only (owner revision, Phase 10.8)

**Choice:** `post_fx_purchase()` TRY source is **TRY cash drawer** (`MoneyAccountKind.CASH`) **only**. **Bank** (`BANK`) is **not** accepted — bank movements enter via statement import/classify, not manual FX buy. Keep `_validate_try_cash_money_account` and `test_rejects_bank_as_try_payment_account`. UI (`fx-purchase-form`) must list **cash accounts only** (remove erroneous bank merge). Phase 10.8 adds `CashMovement` OUT on purchase (same `journal_entry_id`) so `/banking/cash` shows FX buys.

**Why:** Owner 2026-06-24 — bank is statement-driven; owner buys FX with physical TRY from the drawer. Aligns with Decisions §15.

**Unchanged:** `post_fx_conversion()` may credit bank **or** cash when FX→TRY (owner-entered TRY received) — separate money movement from FX purchase.

## 2026-06-27 — Tips are a normal expense (de-special-case 5700; owner revision)

**Reaffirms the 2026-06-23 intent ("a tip is recorded on the expense list like any other line") — the build had drifted.** The implementation special-cased tips: a dedicated "Cash tip" New-menu shortcut, auto-forcing account `5700`, and a manual-expense category picker limited to `5200`/`5700`. Owner: treat a tip as **any other expense**.

**Choice:** No "Cash tip" menu shortcut; **account `5700 Tips Expense` removed entirely** from the default chart and the picker (owner: "I don't need that"). The manual-expense category picker offers the **full expense chart**; a cash tip is recorded under a general expense category (e.g. `5200`), owner's choice — no dedicated tips account. Ledger mechanics unchanged — `Dr <chosen expense> / Cr cash`, no liability, gross sales unchanged. (Trade-off accepted: no separate "total tips paid" line on the P&L — tips sit within general expenses.) Also removes the standalone "Card sales batch" New-menu item (Daily sales already records the card portion into clearing `1400`; standalone = redundant + double-count confusion). Build: Phase 12 Slice 0a. **Pre-launch — no real data posted to `5700`, safe to drop.**

---

## 2026-06-26 — Cash drawer: optional session + owner-reopen (Phase 11.13 revision)

**Revises the 2026-06-21 Cash drawer decision below.** Owner workflow review found the session model forces a drawer open on every cash entry and **hard-blocks once a day is closed** ("drawer day is closed — no further movements allowed", `daily_summary_posting.py:91`, `cash/posting.py:196`) with **no reopen** — inconsistent with period locks, and a one-way trap.

**Choice:** (1) Daily sales + cash movements **post without requiring or force-opening a session**; the session becomes an **optional** EOD count/reconcile. (2) A **closed** drawer day is **owner-reopenable**, reusing the **exact period-lock owner-unlock + audit pattern** (`period_unlock_reason`, owner-only, audited) — the dead-end "no further movements" block is removed. One lock model across the app.

**Why:** Decisions §14 (revised) — entry must never be gated by a session; closing is optional and reversible by the owner. Money-critical (posting + lock model) → reviewer + owner sign-off.

---

## 2026-06-21 — Cash drawer (Phase 5) *(session-gating + hard day-lock SUPERSEDED 2026-06-26, see above)*

**Choice:** `post_cash_movement()` in `core/cash/posting.py` — cash in Dr cash GL / Cr offset; cash out Dr offset / Cr cash GL. Auto-open `cash_drawer_sessions` per `(money_account_id, session_date)` on first movement. `close_cash_drawer_session()` reads GL expected balance, compares owner counted balance; over posts Dr cash / Cr `5400`, short posts Dr `5400` / Cr cash; zero variance = no close journal; session status → closed (~~no further movements~~ → **owner-reopenable as of 2026-06-26**). Reuses Phase 3 `MoneyAccountKind.CASH` under bucket `1000`.

**Why:** Decisions §14 — running drawer balance via GL; EOD Z-close with over/short and day lock.

**Migration:** Alembic `023` — `cash_drawer_sessions`, `cash_movements` with entity RLS.

**API:** `POST/GET .../cash/movements`; `GET .../cash/drawer-sessions`, `GET .../{id}`, `POST .../{id}/close`.

**Not in slice:** Typed movement categories (cash sales, tips, owner draw), FX purchases, UI, locked-period enforcement beyond session close.

## 2026-06-21 — Credit card clearing accounts (Phase 4)

**Choice:** Extend `MoneyAccountKind` with `CREDIT_CARD`; reuse `create_money_account()` to create GL sub-accounts `2101+` under parent `2100` Credit Card Payable (LIABILITY, CREDIT normal balance, `accepts_opening_balance=True`). Tree API returns `credit_cards` branch alongside `banks`/`cash`. Opening balance lines via `money_account_id` post on the GL account's `normal_balance` side (not hardcoded DEBIT) — CREDIT for credit cards, DEBIT for bank/cash. Reject aggregate `2100` when active credit card money accounts exist (mirrors `1100`/`1000` rule). Metadata: `bank_name` as card issuer label, `last_four` for card digits.

**Why:** Decisions §12 — credit cards branch in banking hub; OPENING_BALANCES.md — per-card sub-accounts under liability bucket `2100`.

**Migration:** Alembic `020` — extend `money_account_kind` enum length for `credit_card` value.

**Not in slice:** Credit card statement import, `credit_card_payment` GL classify, card sales reconciliation, UI.

## 2026-06-21 — POS settlement intake (Phase 4)

**Choice:** `post_pos_settlement()` in `core/pos/posting.py` — single atomic transaction through `prepare_journal_entry(..., source=pos_settlement)`. GL pattern: **Dr** bank GL sub-account (from `money_account_id`), **Cr** `1400` Card Sales Clearing. Persist `pos_settlements` row with unique `journal_entry_id`. Statement classify `pos_settlement` requires inflow (`amount_kurus > 0`) and `actor_id`; posts GL (not classify-only). Optional `commission_kurus` column on model for future slice 3 — net deposit only in this slice.

**Why:** Decisions §13 — card settlement deposits reduce the clearing receivable; money movement must flow through the single posting boundary to financial statements.

**Migration:** Alembic `019` — `pos_settlements` table with entity RLS; `pos_settlement_id` FK on `bank_statement_lines`; `StatementLineClassification.POS_SETTLEMENT`.

**API:** `POST/GET /entities/{id}/pos/settlements`, `GET .../pos/settlements/{id}`.

**Not in slice:** Credit card clearing sub-accounts, commission GL split, card sales debit to 1400 (Phase 6), near-match linking for settlements.

## 2026-06-21 — Near-match payment/transfer detection (Banking)

**Choice:** Supplier payment and transfer auto-match uses **exact date first**, then **near-match** within ±`NEAR_MATCH_DATE_WINDOW_DAYS` (3). Exact match → auto-link (no GL post). Near-match (same supplier/amount or same transfer accounts/amount, date within window but not exact) → `status=needs_review` with `review_reason` and optional `candidate_*_id` — **never posts a second entry**. Owner confirms link via classify PATCH with `confirm_supplier_ledger_entry_id` or `confirm_account_transfer_id`. Multiple near candidates → needs_review without single candidate; owner picks on confirm.

**Why:** Decisions §12 / CURSOR_RULES §1 — manually recorded payments often clear on a different bank date; exact-only matching caused double-count risk.

**Migration:** Alembic `018` — `review_reason`, candidate FK columns on `bank_statement_lines`; `StatementLineStatus.NEEDS_REVIEW`.

## 2026-06-21 — Statement classification GL posting policy (Banking)

**Choice:** Every statement-line classification that represents a real GL event must **post or link** to an existing journal in its delivery slice — none left classify-only indefinitely. See ROADMAP Phase 3 “Banking classification GL posting policy” table. Current temporary exceptions: `bank_fee` and `unknown` (classify-only until their GL slices land). `supplier_payment`, `transfer`, and opening balances already dual-write or link.

**Why:** Decisions §1 / §12 — classify-only lines do not flow to financial statements; owner requirement as banking continues.

**Next GL slices:** `bank_fee` → Phase 4; delivery settlement → Phase 4/6; rent/utility → Phase 6; tax/owner/customer/partner → Phase 5+. `pos_settlement` done in Phase 4 Slice 1.

## 2026-06-21 — Opening balances posting (Phase 3)

**Choice:** `post_opening_balances()` in `core/onboarding/posting.py` — single atomic transaction through `prepare_journal_entry(..., source=opening_balance)` with `3900` Opening Balance Equity offset. Validate + post accept three mutually exclusive line targets: aggregate `account_code` (whitelist), `money_account_id` (debit bank/cash GL sub-account), `supplier_id` (credit aggregated AP `2000` control line). Per-supplier subledger rows via `persist_supplier_opening_entry()` with `journal_entry_id`. Reject aggregate `1100`/`1000` when active bank/cash money accounts exist; reject aggregate `2000` combined with supplier lines. One-time guard: 409 if entity already has posted `opening_balance` journal. Store `go_live_date` in `entity_settings` on post. No new tables — guard checks existing `journal_entries` by source.

**Why:** Decisions §19 — day-one go-live figures per entity through the single posting boundary; GL AP control account must match supplier subledger sum.

**API:** Extended `POST .../opening-balances/validate`; new `POST .../opening-balances/post`.

**Not in slice:** FX quantity model, partner `2150`, per-card sub-accounts, void opening balance, trial balance UI.

**Migration:** None (Alembic `018` not needed).

## 2026-06-21 — Own-account transfer linking (Phase 3)

**Choice:** `post_account_transfer()` in `core/banking/posting.py` — single GL journal (`JournalEntrySource.TRANSFER`): debit destination money account GL sub-account, credit source (asset-to-asset only; no revenue/expense). `account_transfers` table links from/to money accounts, journal entry, and optional statement line FKs (`from_statement_line_id`, `to_statement_line_id`); `bank_statement_lines.account_transfer_id` for line lookup. Classify `transfer` on outflows: post transfer from statement account to `counterpart_money_account_id`. Inflows: match existing transfer (`to_money_account` = current, same amount/date, `to_statement_line_id` NULL, outflow already posted) → `status=linked`, no new GL; else post with counterpart as source. Manual transfers via dedicated API. Posted/linked lines cannot be re-classified.

**Why:** Decisions §12 — transfers between own accounts are one movement, not income/expense.

**API:** `POST/GET .../banking/transfers`; classify PATCH accepts `counterpart_money_account_id` when `classification=transfer`.

**Not in slice:** opening balances, multi-entity transfers, FX conversion, UI, auto-detect from description.

**Migration:** Alembic `017`.

## 2026-06-21 — Bank statement import & classify (Phase 3)

**Choice:** `bank_statements` + `bank_statement_lines` (entity RLS). CSV/Excel format: `transaction_date` (YYYY-MM-DD), signed `amount` in lira TRY (Turkish format, parsed to integer kuruş), `description`, optional `reference`. Parsers in `adapters/bank_parsers/csv_simple.py` and `xlsx_simple.py` with shared lira→kuruş helper. Import rejects duplicate `(entity_id, file_fingerprint)` and overlapping periods for the same bank money account. Classify `supplier_payment` on outflows: first match existing `SupplierLedgerEntry` (`movement_type=payment`, same supplier, `abs(amount)`, exact date); if found → `status=linked` with FKs, no GL post; else → `post_supplier_payment()` with `payment_account_id` = money account GL sub-account and `reference_type=bank_statement_line`. `bank_fee` / `unknown` set `status=classified` only (no GL this slice). Posted/linked lines cannot be re-classified.

**Why:** Decisions §12 statement-first banking; Phase 3 constraint — never double-post supplier payments.

**API:** `POST/GET .../banking/accounts/{money_account_id}/statements`, `GET .../banking/statements/{statement_id}`, `PATCH .../statements/{id}/lines/{line_id}/classify`.

**Not in slice:** transfers, opening balances, credit card statements, PDF/OFX, auto-classify, UI.

**Migration:** Alembic `016`.

## 2026-06-21 — Bank/cash account tree (Phase 3)

**Choice:** `features/banking/` — `money_accounts` table (entity RLS) links named bank/cash accounts to auto-created GL sub-accounts under bucket `1100` (bank TRY) / `1000` (cash TRY). `accounts.parent_account_id` FK to bucket; codes auto-assigned `1101+` / `1001+`; inherit type/normal balance; `accepts_opening_balance=true`. Parent bucket balance in tree API = sum of active child GL balances (rollup helper). Aggregate `1100`/`1000` remain valid `payment_account_id` targets for backward compat.

**Why:** Decisions §12 — banking hub tree per entity; `docs/OPENING_BALANCES.md` wizard step 4 (named sub-accounts).

**API:** `POST/GET/PATCH /entities/{id}/banking/accounts`, `GET .../tree`. Create requires seeded chart (409 if not).

**Not in slice:** credit cards (`2100`), FX cash, statement import, transfers, opening balance posting, UI.

**Migration:** Alembic `015`.

## 2026-06-21 — Entity isolation via PostgreSQL RLS

**Choice:** Enforce multi-restaurant isolation at the **database** with PostgreSQL row-level security (`FORCE ROW LEVEL SECURITY`) on every entity-scoped table, plus application `entity_context()` setting `app.current_entity_id`.

**Why:** CURSOR_RULES §1 requires DB-level enforcement so no code path can leak across entities. RLS applies to ORM and raw SQL.

**Pattern for new tables:** inherit `EntityScopedMixin`, add table name to `app/db/rls.py` `RLS_TABLES`, include in Alembic migration.

## 2026-06-21 — Opening balances offset via Opening Balance Equity

**Choice:** User enters natural-side opening figures per balance-sheet account; system generates **Opening Balance Equity (`3900`)** offset so the day-one journal balances.

**Why:** Decisions §19 — running business go-live; standard accounting practice.

**Plan:** `docs/OPENING_BALANCES.md`. Posting lands in Phase 1 `core/ledger`.

## 2026-06-21 — Single posting boundary in core/ledger

**Choice:** All ledger writes go through `post_journal_entry()` in `core/ledger/posting.py`. Journal tables inherit `EntityScopedMixin`; amounts are integer kuruş; validation rejects unbalanced entries, zero lines, inactive/unknown accounts, and cross-entity account references.

**Why:** Decisions §1 / CURSOR_RULES §1 #10 — one boundary prevents bypass paths. Feature APIs delegate to core; no direct journal inserts elsewhere.

**Cross-entity account check:** RLS normally hides other entities' accounts. Posting uses transaction-local `app.posting_lookup` + `accounts_posting_lookup` SELECT policy so the boundary can detect entity mismatch without exposing accounts to normal queries.

## 2026-06-21 — Posted journal immutability + void/reverse + audit

**Choice:** Posted `journal_entries` and lines are immutable at ORM (event listeners) and PostgreSQL (BEFORE UPDATE/DELETE triggers). Corrections only via `void_journal_entry()`, which posts a balanced reversing entry linked to the original. Every post and void writes a row to `ledger_audit_events` with `actor_id`, timestamp, and optional reason.

**Why:** Decisions §1 / CURSOR_RULES §1 #3 — void → reverse → audit; no in-place edits to posted amounts. `actor_id` is a plain UUID parameter until auth lands (no over-engineered ActorContext).

**Void metadata:** Original entry `status=voided`, `reversed_by_entry_id` set; reversal `reverses_entry_id` points at original. Both entries remain visible; net ledger effect is zero.

**API:** `POST .../ledger/entries` requires `actor_id`; `POST .../ledger/entries/{entry_id}/void` with optional `reason` and `void_date`. No PATCH/DELETE on entries.

## 2026-06-21 — Ledger DB immutability bootstrap + void gate

**Choice:** Centralize PostgreSQL immutability triggers in `apply_ledger_immutability()` (bootstrap + Alembic `006`). Void metadata (`status`, `reversed_by_entry_id`, `voided_at`) updates require transaction-local `set_config('app.journal_void_update', '1', true)` — set by `journal_void_update_allowed(session)` during `void_journal_entry()`. `ledger_audit_events` is append-only at DB (no UPDATE/DELETE).

**Why:** v0.7.0 triggers existed only via Alembic; test/dev bootstrap used `create_all` without triggers, so raw SQL could bypass ORM listeners. Hardening closes that gap without new product surface.

## 2026-06-21 — Manual journals via dedicated API + entry source typing

**Choice:** Add `JournalEntrySource` on `journal_entries` (`manual`, `opening_balance`, `invoice`, `system`). Accountant adjustments use `features/manual_journals/` with `POST/GET /entities/{id}/manual-journals` (list/get/void). All posts go through `post_journal_entry(..., source=...)`. Void reversals stamp `source=system`.

**Why:** Decisions §1 — manual journals are a distinct, audited flow; source typing lets list/filter exclude automated entries (invoices, opening balances, void reversals) without ad-hoc flags.

**API migration:** Removed generic `POST .../ledger/entries` (no source typing). Kept `POST .../ledger/entries/{id}/void` for ledger-wide void; manual-journals also exposes `POST .../manual-journals/{id}/void` with enriched response (account code/name on lines).

**Immutability:** `source` is immutable after post (ORM + DB trigger). No PATCH on entries.

## 2026-06-21 — e-Fatura read into draft (no posting)

**Choice:** `features/invoices/` with `invoice_drafts` table (entity-scoped RLS). Upload via `POST .../invoices/efatura/draft` (multipart). Prefer UBL-TR XML (`extract_efatura_xml`); PDF v1 uses fixture registry for tests and optional `pypdf` text + regex heuristics for common GİB layouts. Unknown/unreadable PDFs return 422 — full vision OCR deferred.

**Why:** Decisions §7 — supplier invoices from e-Fatura; prefer XML, fall back to PDF; per-rate KDV breakdown; net + VAT = gross check. Decisions §8 — SHA256 `file_fingerprint` for duplicate detection per entity. Slice is **read into draft only** — no ledger posting, payables, or supplier master.

**Duplicate handling:** Same fingerprint + entity → HTTP 409 with `existing_draft_id`. Cross-entity: same file allowed (fingerprint scoped per entity).

**Math:** `validate_invoice_totals()` — integer kuruş, zero tolerance.

**Storage:** `adapters/storage/local.py` writes to configurable `upload_dir` (default `data/uploads/`).

## 2026-06-21 — Opening balance validate API blocks unmodeled categories

**Choice:** Whitelist aggregate codes only; refuse FX (`1010`–`1030`), partner (`2150`), and future sub-account codes with explicit **not supported yet** errors.

**Why:** Block, don't guess — especially FX as plain kuruş (Decisions §15 quantity model).

## 2026-06-21 — Supplier master per entity (Phase 2)

**Choice:** `features/suppliers/` with `suppliers` table (entity-scoped RLS). One supplier record per VKN per entity; same real-world supplier across restaurants = separate rows. VKN is 10–11 digits, immutable after create. Deactivate via `is_active=false` only — no hard delete.

**Why:** Decisions §8 — suppliers tracked per restaurant/entity; VKN from e-Fatura for matching; no heavy name-matching. Slice is **master data only** — no payables ledger, posting, or payments yet.

**API:** `POST/GET/PATCH /entities/{id}/suppliers`; `GET .../suppliers/by-vkn/{vkn}` for future draft→supplier linking. Duplicate VKN within entity → HTTP 409.

**Unique constraint:** `(entity_id, vkn)`. Cross-entity: same VKN allowed (separate books per entity).

## 2026-06-21 — Payables ledger & balance (Phase 2)

**Choice:** `core/payables/` with `supplier_ledger_entries` table (entity-scoped RLS, append-only). Single write boundary: `record_supplier_movement()`. Signed integer kuruş: positive increases payable, negative decreases. Movement types include `opening_balance`, `adjustment`, `invoice`, `payment`, `credit_note`; only `opening_balance` and `adjustment` writable via API this slice.

**Why:** Decisions §8 — ledger/balance-based payables; running supplier ledger; payables page shows all supplier balances + total; no invoice-by-invoice payment allocation. No GL posting from payables movements this slice.

**Immutability:** ORM event listeners + PostgreSQL BEFORE UPDATE/DELETE triggers (`apply_payables_immutability()`). Corrections via reversing adjustment movement (future).

**API:** `GET /entities/{id}/payables` (total + per-supplier balances); `GET .../suppliers/{id}/ledger`; `POST .../suppliers/{id}/ledger/movements` with `actor_id`, `movement_date`, `movement_type`, `amount_kurus`, `description`.

**Balance:** `current_balance_kurus(supplier_id)` = SUM(`amount_kurus`); entity total = sum across active suppliers.

## 2026-06-30 — Entity company profile (VKN) + e-Fatura supplier auto-create

**Choice:** `entities.vkn` column (migration `058`) — **required on `POST /entities`**, nullable for legacy rows; optional `legal_name` unchanged. **`PATCH /entities/{id}`** updates display name, legal name, and VKN (owner write). Set up → Restaurant shows **Company profile** form; first-run onboarding requires VKN.

**e-Fatura buyer exclusion:** PDF extraction receives `entity.vkn` as `buyer_vkn` so supplier VKN heuristics skip the restaurant's own tax ID.

**Supplier auto-create on upload:** `find_or_create_supplier_for_efatura()` — when draft upload extracts a supplier VKN not in master, create supplier (name from PDF or `Supplier {vkn}`, note `Auto-created from e-Fatura upload`) and link draft immediately. **Never** create when extracted VKN equals entity buyer VKN. Bank statement `create-supplier-from-line` remains manual-only.

**Why:** Owner uploads invoices before building supplier list; VKN is the stable key (Decisions §8). Name abbreviations on PDFs do not block matching.

**Alternatives considered:** Fuzzy name matching for buyer vs supplier (rejected); auto-create supplier from every bank line (rejected — loans, groceries, reimbursements).

## 2026-06-30 — Turkish e-Fatura PDF heuristics (supplier + delivery commission layouts)

**Choice:** Extend `efatura.py` PDF regex — additional date/net/gross/VAT labels (`Malzeme/Hizmet`, `Vergiler Dahil`, `Hesaplanan KDV`, `SAYIN` / inverted GİB layouts for supplier VKN). Unknown layouts still 422 (`EfaturaPdfUnsupportedError`).

**Why:** Real Metro, utility, Yemeksepeti, Trendyol, Migros commission PDFs failed v1 heuristics; XML path unchanged.

## 2026-06-21 — Draft → supplier linking (Phase 2)

**Choice:** Nullable `supplier_id` FK on `invoice_drafts` → `suppliers`. On upload, auto-link when extracted VKN matches an existing supplier via `find_by_vkn`; **when VKN is new, auto-create supplier** from extracted name/VKN (`find_or_create_supplier_for_efatura`) — never create when extracted VKN equals entity buyer VKN. Manual link via `POST .../link-supplier` (explicit `supplier_id` or auto by draft VKN); unlink via `POST .../unlink-supplier`.

**Why:** Decisions §8 — match e-Fatura supplier VKN to supplier master before review/posting. No ledger posting this slice.

**API:** Draft responses include `supplier_id`, `linked_supplier_name`, `linked_supplier_vkn` when linked.

## 2026-06-21 — Draft review / confirm workflow (Phase 2)

**Choice:** Extend `InvoiceDraftStatus` with `confirmed`. Confirm requires linked `supplier_id`, status `draft` or `needs_review`, and `actor_id`; stamps `confirmed_at` / `confirmed_by`. Reject sets `needs_review` with optional `review_reason`. Confirmed drafts are immutable (no relink/unlink/reject).

**Why:** Decisions §7/§8 — review gate before posting; confirmed = ready for future draft-to-ledger slice.

**API:** `POST .../confirm`, `POST .../reject`; list drafts supports `?status=`.

## 2026-06-21 — Payment reduces payable (Phase 2)

**Choice (superseded):** Initial slice used payables-only subledger movement without GL. Replaced by supplier payment GL posting slice below.

**Why:** Interim step before banking phase; GL integration now complete.

## 2026-06-21 — Supplier payment GL posting (Phase 2)

**Choice:** `core/payables/posting.py` — `post_supplier_payment()` atomically: balanced GL journal via `prepare_journal_entry(..., source=payment)` (debit AP `2000`, credit caller-selected bank/cash asset) + negative payables movement via `persist_supplier_payment_entry()` with linked `journal_entry_id`. Removed `record_supplier_payment()` from ledger boundary.

**Why:** Decisions §8/§11 — supplier payments must post to double-entry ledger and reduce payable in one transaction; AP control account must reconcile to subledger total.

**GL pattern:** Debit AP for payment amount; credit active ASSET account (`payment_account_id`). Non-asset accounts rejected.

**Subledger:** Payment stored as negative kuruş with type `payment`; `journal_entry_id` FK links to GL entry. Invoice subledger rows also require `journal_entry_id`.

**API:** `POST /entities/{id}/suppliers/{supplier_id}/payments` with `payment_date`, `amount_kurus`, `description`, `actor_id`, **`payment_account_id`** (required), optional `reference`. Returns `journal_entry_id`, `supplier_ledger_entry`, `payable_balance_kurus`.

**Overpayment policy:** Reject if `current_balance - payment < 0` (unchanged).

**Not GL-posted:** `opening_balance` and `adjustment` subledger movements remain payables-only; control-account tests use invoice post + payment path.

**Phase 3 constraint:** Bank-statement supplier payment classification reuses `post_supplier_payment()` OR links to an existing payment (match supplier/amount/date) — never posts twice.

**Migration:** Alembic `014` adds nullable `journal_entry_id` FK on `supplier_ledger_entries`.

## 2026-06-21 — Invoice draft-to-ledger posting (Phase 2)

**Choice:** `core/invoices/posting.py` — `post_confirmed_draft()` atomically: balanced GL journal via `prepare_journal_entry(..., source=invoice)` + supplier payables via `persist_supplier_invoice_entry()` (type `invoice`, positive gross kuruş). Draft status becomes `posted` with `journal_entry_id` FK — prevents re-post.

**Why:** Decisions §7/§11 — confirmed supplier invoice posts to double-entry ledger and increases payable; one transaction, one posting boundary per subsystem.

**GL pattern:** Credit AP `2000` (gross); debit caller-selected expense account (net); debit Input VAT `1500` — one line per `vat_breakdown` entry (or aggregated if breakdown empty but gross − net > 0). Integer kuruş; debits = credits validated before post.

**Chart:** Added `1500` Input VAT to default chart (`accepts_opening_balance=false`). Alembic `013` idempotently inserts `1500` for entities that already have a chart.

**API:** `POST /entities/{id}/invoices/drafts/{draft_id}/post` with `actor_id`, `expense_account_id`. Returns posted draft, journal entry summary, supplier ledger entry id, payable balance.

**Guards:** Confirmed + linked supplier only; expense account must be active EXPENSE type; already-posted rejected.

**Not in scope:** void posted invoice; auto expense categorization; bank payment GL.

**Updated:** Supplier payment GL posting slice adds bank/cash GL credit via `post_supplier_payment()` — see DECISIONS payment GL entry.

## 2026-06-21 — Staff salary vs advance (Phase 5 Slice 3, Decisions §16)

**Choice:** Mirror supplier payables pattern — entity-wide control accounts (`2250` Salaries Payable, `1300` Employee Advances) reconciled to per-employee `staff_ledger_entries` subledger. Expense hits `5100` once: at accrual for TRY workers; at payment for FX workers (owner-entered `try_cost_kurus`).

**Why:** Decisions §16 — salary is the cost; advance and payment are settlement movements. AP-style liability (`2250`) avoids double-counting expense on payment. FX ledger stays in native minor units for stability; TRY wage reporting uses `try_cost_kurus` captured at payment (and advance) time.

**GL patterns (TRY):**
1. Accrual: Dr `5100` / Cr `2250`; subledger `+amount_minor` (kuruş)
2. Advance: Dr `1300` / Cr bank/cash GL; subledger `-amount_minor`
3. Payment: Dr `2250` (payable cleared = cash + advance applied) / Cr `1300` (advance portion) / Cr cash (remainder); subledger `-amount_minor`; **no `5100` line**

**GL patterns (FX):**
1. Accrual: subledger `+amount_minor` (native cents) only — no GL
2. Advance: Dr `1300` (try_cost) / Cr FX GL; `fx_ledger` spend (negative quantity/cost); subledger `-amount_minor`
3. Payment: Dr `5100` (try_cost + advance try recognized) / Cr `1300` if advance / Cr FX GL; `fx_ledger` spend; subledger `-amount_minor`

**Chart:** Added `2250` Salaries Payable (`accepts_opening_balance=true`). Alembic `025` backfills for existing entities.

**API:** `/entities/{id}/staff/employees` CRUD; `POST .../accruals`, `.../advances`, `.../payments`; `GET .../ledger`.

**Deferred:** Staff opening balances wizard; payroll/SGK; tips; reports UI; per-employee GL sub-accounts.

## 2026-06-22 — Partner reimbursements (Phase 5 Slice 4, Decisions §17)

**Choice:** Mirror supplier payables / staff pattern — entity-wide control account `2150` Partner Reimbursements Payable reconciled to per-partner `partner_ledger_entries` subledger. **Not capital tracking** — light master (`partners`: name, `is_active`) only.

**Why:** Decisions §17 — partner pays business expense out of pocket → business owes partner → repaid → cleared. Expense hits the chosen expense account **once** at fronting; reimbursement is settlement only (no second expense).

**GL patterns:**
1. Expense fronted: Dr expense (owner picks `5000` rent, `5200` utility, etc.) / Cr `2150`; subledger `+amount_kurus`
2. Reimbursement paid: Dr `2150` / Cr bank/cash GL; subledger `-amount_kurus`; **no expense line**

**Opening balances:** Per-partner via `partner_id` lines on onboarding post (aggregate `account_code=2150` still rejected — use subledger). `2150` `accepts_opening_balance=true` for chart consistency; OB wizard uses `partner_id` like `supplier_id`.

**API:** `/entities/{id}/partners` CRUD; `POST .../expenses-fronted`, `POST .../reimbursements`; `GET .../ledger`.

**JournalEntrySource:** `partner_expense_fronted`, `partner_reimbursement_paid`.

**Deferred:** Partner reimbursement bank-statement classify; reports UI; capital/equity tracking.

## 2026-06-22 — Customer receivables (Phase 5 Slice 5, Decisions §10)

**Choice:** Mirror supplier payables pattern — entity-wide control account `1200` Accounts Receivable reconciled to per-customer `customer_ledger_entries` subledger. Light master (`customers`: name, optional `identifier`, `is_active`) only — no invoicing module.

**Why:** Decisions §10 — credit sale increases what customer owes; later payment reduces it. Revenue hits `4000` **once** at credit sale; payment is settlement only (no second revenue).

**GL patterns:**
1. Credit sale: Dr `1200` / Cr `4000` Sales Revenue (or owner-selected revenue account); subledger `+amount_kurus`
2. Payment received: Dr bank/cash GL / Cr `1200`; subledger `-amount_kurus`; **no revenue line**

**Opening balances:** Per-customer via `customer_id` lines on onboarding post (aggregate `account_code=1200` still allowed when no per-customer lines; cannot combine aggregate `1200` with `customer_id` lines). Subledger `opening_balance` row linked to opening journal.

**Bank statement:** `customer_payment` classification on bank **inflow** — Dr bank / Cr AR via `post_customer_payment()`; links `customer_id` and `customer_ledger_entry_id` on statement line.

**API:** `/entities/{id}/customers` CRUD; `POST .../credit-sales`, `POST .../payments`; `GET .../ledger`; `GET .../receivables` summary.

**JournalEntrySource:** `customer_credit_sale`, `customer_payment_received`.

**Immutability:** ORM event listeners + PostgreSQL triggers (`apply_receivables_immutability()`). Alembic `027`.

**Deferred:** Invoicing module; e-Fatura for customers; receivables reports UI.

