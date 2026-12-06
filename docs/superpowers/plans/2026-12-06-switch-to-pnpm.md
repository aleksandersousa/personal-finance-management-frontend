# Switch frontend from Yarn to pnpm

**Goal:** Install and run the frontend with pnpm so Node 26 Alpine images no longer depend on Yarn.

**Fix:** `packageManager` pnpm@12.26.0, `pnpm-lock.yaml`, Docker `npm install -g pnpm@12.26.0`, CI `pnpm/action-setup`.

**QA:** Config. Verify `pnpm test:ci`, `pnpm type-check`, `pnpm build`. No new e2e.
