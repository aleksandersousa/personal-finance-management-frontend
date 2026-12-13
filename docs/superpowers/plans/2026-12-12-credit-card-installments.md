# Credit Card Installments Frontend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let the user register a card purchase with a parcela count and see each parcela as paid or open from the invoice status.

**Architecture:** Progressive disclosure on the existing expense form. Preview uses the same cent split as the API. List and statement rows show `n/N` and Paga/Em aberto. No new nav item.

**Tech Stack:** Next.js App Router, Zod, Jest, Playwright, pt-BR copy.

**Spec:** Workspace plan “Parcelamento em cartão de crédito” (approved). Companion API PR required first.

## Global Constraints

- Product copy in pt-BR.
- Do not set `ENFORCE_COVERAGE=1`.
- Playwright specs in `tests/e2e/`. Dev server `http://localhost:3001`.
- TDD for production and test code.
- No new npm dependencies unless already present.

## Review Focus

- Parcelas field hidden until a credit card is selected; hidden for income.
- Preview remainder matches last-installment rule.
- No per-parcela pay toggle.
- Paid-group edit: amount/parcelas read-only with the specified helper text.
- Labels visible; control at least 44px tall.

## QA strategy

Observable: 3x purchase, invoice line `1/3`, pay invoice → Paga, later month `2/3` Em aberto, à vista has no Nx label.

Unit: `tests/domain/installment-amounts.spec.ts`, `format-installment-label`, Zod schema, component specs.

E2e: `tests/e2e/credit-card-installments.spec.ts` — empty/error/happy path as far as local API allows.

Commands: `pnpm test --coverage`, `pnpm type-check`, `pnpm test:e2e`.

Out: dedicated `/cartoes` page, CI e2e (not in GitHub Actions today).

---

### Task 1: Domain helpers

**Files:**
- Create: `src/domain/installment-amounts.ts`, `src/domain/format-installment-label.ts`
- Test: `tests/domain/installment-amounts.spec.ts`, `tests/domain/format-installment-label.spec.ts`

- [ ] Same split as API; `formatInstallmentLabel(2, 12)` → `2/12`; 1 or null → empty
- [ ] Commit `feat: format credit card installment labels`

### Task 2: Types, validation, remote

**Files:**
- Modify: entry/statement models, `entry-form-schema.ts`, `RemoteAddEntry`, add-entry action

- [ ] Optional `installmentCount` 1–36 with `accountId`
- [ ] POST body includes `installmentCount` only when > 1
- [ ] Commit `feat: send installment count with card purchases`

### Task 3: Form, list, statement UI

**Files:**
- Modify: `entry-form.tsx`, `entry-list-item.tsx`, `statement-detail.tsx`, edit page if needed

- [ ] Campo Parcelas after card select; helper `3x de R$ …`
- [ ] Badge `2/12`; fatura Paga/Em aberto from statement
- [ ] Read-only amount/parcelas when group has a paid statement
- [ ] Commit `feat: show credit card installment UI`

### Task 4: Playwright

**Files:**
- Create: `tests/e2e/credit-card-installments.spec.ts`

- [ ] Cover register 3x, invoice label, pay invoice if API available
- [ ] `pnpm exec playwright install chromium` if needed
- [ ] Commit `test: add credit card installment e2e`

### Task 5: Verify

- [ ] `pnpm test --coverage` and `pnpm type-check`
