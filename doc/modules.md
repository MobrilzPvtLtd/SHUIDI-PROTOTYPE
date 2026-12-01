# SHUIDI v6.3.0 - Module Specifications

## Calculation and benchmarks

[geotech.ts](../src/lib/geotech.ts) uses the workbook constant `3.14`, not Math.PI:

- `Rt = (2.2902 * 0.9842^T) / T^0.1702`
- `area = 3.14 * r^2`
- `m/s = ((V / 1000) / (t * area)) * Rt`
- `mm/h = m/s * 3600000`; the minimum is computed separately for each run.

Temperature input accepts 0.1 C increments in the range 1-50 C. Negative depths are valid. Tests compare Rt and every source m/s value within 1e-12, and minima within 1e-6 mm/h. Display rounding is four decimal places for Rt and two for rates. [benchmarks.ts](../src/lib/benchmarks.ts) loads all nine verified source tests.

## Timing and recovery

The timer derives elapsed time from a monotonic clock while running. Recorded cumulative times survive navigation; reopening a run starts paused at its last reading. Switching tabs pauses the clock. Undo removes the selected run's last reading, recomputes its minimum, and returns the record to DRAFT. Reset requires confirmation and affects only the selected run. Completion plays a short Web Audio tone from the recording gesture and always shows a visual banner/modal, including when audio is unavailable.

## Reports

Analytics offers interactive Recharts graphs (with volume Y-axis scaled consistently to total step volume) and CSV export. Browser print generates an A4 certificate with the BMC logo/letterhead for BMC profiles, or custom uploaded logo and buyer-firm branding otherwise. Two fixed SVG charts render independently of hidden Recharts container dimensions, with labeled X/Y axes, series legends, and integer step ticks. Tables retain all readings, with repeated headers and protected row breaks. CSV includes metadata, configuration, both runs, and minima; quotes and line breaks are escaped. CSV is not a native XLSX workbook. Sharing opens a modal where the user selects metadata, minima, dry/wet step tables, and/or CSV export for WhatsApp, Email, or system share.

## Licensing

[licensing.ts](../src/lib/licensing.ts) signs versioned payloads using ECDSA P-256/SHA-256. Payloads include full Device ID, firm, license type, and nullable expiry. Annual licenses remain valid through the expiry date in UTC. Invalid signatures, invalid dates, malformed tokens, and mismatched devices fail verification. Expiry is checked on hydration and while the app is open.

Private keys are supplied only to the owner utility in memory. The field application uses a configured public key. Development/demo signing can create a temporary key pair; its public key is scoped to the browser session. Demo state controls are disabled in production unless explicitly enabled. A shared browser prototype is not a tamper-proof Android licensing boundary; the owner utility must be distributed separately for production use.
