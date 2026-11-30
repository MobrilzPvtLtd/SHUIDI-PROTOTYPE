# SHUIDI v6.3.0 - Technology

## Implemented browser prototype

- Next.js 15 App Router, React 19, TypeScript strict mode.
- Tailwind CSS 4, local UI components, Lucide icons.
- Recharts interactive graphs; fixed SVG print graphs.
- Browser localStorage, Geolocation, Web Audio, Clipboard/Share, and Web Crypto APIs.
- ECDSA P-256 signatures; public-key-only verification in the field application.
- ESLint 9 with Next configuration; Node tests via tsx; Playwright Chromium browser checks.
- Vercel configuration in [vercel.json](../vercel.json); no hosting migration.

Exact resolved versions are in [package-lock.json](../package-lock.json). The project does not currently use GSAP, shadcn/Radix, Chart.js, or a server database.

## Future Android product

Flutter, SQLite, native GPS/device identity, offline PDF/XLSX generation, and a separately distributed owner signing tool remain the intended mobile architecture. Browser local storage and a demonstration device identifier do not establish a physical Android hardware binding. No service worker or guaranteed offline navigation is included in this prototype.
