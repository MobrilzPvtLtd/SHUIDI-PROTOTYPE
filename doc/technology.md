# Technology Stack and Architectural Rationale

## 1. Prototype Phase Technology
* Framework: Next.js 14+ (App Router architecture)
* Language: TypeScript (strict mode enabled)
* Styling: Tailwind CSS with industrial geotechnical color palette
* Component Library: shadcn/ui (radix-ui primitives)
* Animations and Motion: GSAP (GreenSock Animation Platform) for smooth data visualization and micro-interactions
* Icons: Lucide React (standard clean vector iconography)
* Visual Charts: Recharts / Chart.js for responsive touch curves
* Hosting and CI/CD: Vercel (zero-configuration edge deployment)

## 2. Production Mobile Application Target
* Framework: Flutter (Dart 3.5+)
* Target Platform: Android 10+ (API Level 29+), optimized for 10-inch rugged tablets and smartphones
* Embedded Database: SQLite (via sqflite plugin) for 100% offline persistence
* Hardware Access: geolocator plugin for device GPS coordinates
* Vector Charting: fl_chart for canvas rendering
* Document Engines:
  - PDF Generation: pdf and printing plugins
  - Excel Generation: syncfusion_flutter_xlsio
* Licensing: Offline cryptographic HMAC-SHA256 tokens bound to Android Hardware ID
