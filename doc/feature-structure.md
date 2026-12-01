# SHUIDI v6.3.0 - Routes and Permissions

| Route | Actions and destination |
| --- | --- |
| `/` | Language/activation; create test; resume draft; archive; report; help. |
| `/test/setup` | Metadata/GPS/configuration (`0.05 L` or custom/per-step volume matrix); proceed to `/test/run/[id]`; save or discard to home. |
| `/test/setup?edit=[id]` | Load all configuration and metadata; recalculate both runs on save. |
| `/test/setup?clone=[id]` | Copy site/configuration into an independent draft; require location/date/depth confirmation. |
| `/test/run/[id]` | Dry/wet tabs; start/pause/resume; log/manual entry; undo; confirmed reset; newest-first (`10->1`) live steps & `1->10` review toggle; analytics. |
| `/test/analytics/[id]` | Minima/charts (`0..maxVolume` scale); PDF with axis legends/custom logo; CSV; selective WhatsApp/Email sharing modal; next test at site. |
| `/records` | Search code/site/client; All/Completed/Drafts filter; idempotent benchmark import; confirmed delete. |
| `/records/[id]` | Metadata, minima, edit, live test, clone, export, confirmed delete. |
| `/settings` | EN/IT; default diameter; buyer firm name, short header badge, custom logo upload, tax/accreditation. |
| `/help` | Searchable bilingual field guide and print. |
| `/license` | Device identifier; status; signed-token activation/renewal. No generator. |
| `/owner-keygen` | Separate presentation surface with owner signing form. |

UNLICENSED blocks technician routes other than home, license, and help. EXPIRED blocks setup/live routes and all record mutations, while retaining archive, details, analytics, and exports. Both links and context mutation methods enforce these rules. Activation remains available. Demo controls live outside the application frame.

Viewport switching changes CSS without remounting the current page, preserving unsaved form and timer state. Invalid edit/clone IDs show an archive recovery action. `/reviewer` and `/dashboard` are not application routes.
