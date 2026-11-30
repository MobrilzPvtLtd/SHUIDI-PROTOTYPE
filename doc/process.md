# SHUIDI v6.3.0 - Verification Process

1. Input: inspect the README plan, current implementation, Antigravity session evidence, and original client assets.
2. Mission: preserve the two-surface prototype while closing the documented workflow, math, branding, licensing, and localization gaps.
3. Execute: implement source and documentation together; preserve existing client data and version history.
4. Test: run workbook parity and signing tests, lint, production build, then browser workflow checks.

## Commands

```sh
npm install
npm run test
npm run lint
npm run build
npm run dev -- --hostname 127.0.0.1
# In another terminal, with the dev server running:
npm run test:e2e
```

[Core tests](../tests/core.test.ts) cover source-cell parity, fixture metadata, recalculation, signatures, expiry, tampering, wrong devices, and translation-key parity. [Browser tests](../tests/browser/flows.spec.ts) cover activation, import idempotence, editing, cloning, undo, expiry restrictions, CSV/print, reload, Italian, and viewport sizes. Generated PDF/screenshots live in ignored `test-results/`.

Client sign-off remains necessary for specialist Italian wording, field audio ergonomics, and commercial Android handover. Do not report a deployment based solely on a successful local build.
