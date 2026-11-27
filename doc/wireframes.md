# SHUIDI (Shui Di) - Complete ASCII Wireframes & Screen Skeletons

## Color Scheme & Token Architecture (Standard Palette)
Note: The official logo is pending final receipt. All visual styles are mapped to standard semantic CSS variables so the palette can be globally updated in seconds once the logo assets arrive.

### Standard Semantic Color Tokens
* Primary Brand: #0A4D94 (Deep Hydro Navy - Primary CTAs, active headers, brand text)
* Primary Brand Hover: #083B70 (Darker Navy - Hover states)
* Secondary / Accent: #0284C7 (Sky Blue - Secondary actions, active tab borders, info badges)
* Background Main: #F8FAFC (Clean Off-White - Screen canvas background)
* Surface Card: #FFFFFF (Pure White - Container cards, modal dialogs, data tables)
* Surface Muted: #F1F5F9 (Light Slate - Table headers, disabled inputs, card borders)
* Border Standard: #CBD5E1 (Slate Border - Input borders, card dividers)
* Text Primary: #0F172A (Deep Slate - Body typography, titles, data values)
* Text Secondary: #475569 (Muted Slate - Labels, captions, breadcrumbs)
* Success / Design Minimum: #16A34A (Safety Green - Governing lowest infiltration badge, completed steps)
* Warning / Caution: #D97706 (Amber - GPS weak lock, pending verification)
* Danger / Stop: #DC2626 (Red - Delete confirmations, out-of-range temperature alert)

================================================================================
PART 1: UNIVERSAL LAYOUT FRAMEWORK (UNIVERSAL HEADER & FOOTER)
================================================================================

+------------------------------------------------------------------------------+
| [BHC SHUIDI (Shui Di)]        [Dashboard > Test Setup > Live Test]           |
| Geotechnical Percolation App   [Offline Active: SQLite] [EN|IT] [Help] [BHC] |
+------------------------------------------------------------------------------+
|                                                                              |
|                              ACTIVE SCREEN VIEW                              |
|                         (Responsive Grid / Canvas)                           |
|                                                                              |
+------------------------------------------------------------------------------+
| Copyright (C) 2026 BHC - Boscarina Hydro Consulting. All rights reserved.    |
| Developed by Mobrilz Pvt. Ltd. | Version: v2.0.0-prototype | System: OK     |
+------------------------------------------------------------------------------+

================================================================================
PART 2: USER TYPE 1 - FIELD GEOTECHNICAL TECHNICIAN & PIT OPERATOR
================================================================================

--------------------------------------------------------------------------------
SCREEN 1.1: TECHNICIAN DASHBOARD HUB (/dashboard) - MAJOR SCREEN
--------------------------------------------------------------------------------

+------------------------------------------------------------------------------+
| BHC SHUIDI            Dashboard Overview             [Offline: OK] [EN] [?]  |
+------------------------------------------------------------------------------+
| METRIC CARDS OVERVIEW:                                                       |
| +--------------------+ +--------------------+ +--------------------+         |
| | TOTAL TESTS RUN    | | LAST GOVERNING RATE| | LOCAL STORAGE      |         |
| | 24 Completed Tests | | 2,186.17 mm/h      | | 1.4 MB (SQLite DB) |         |
| | 2 Active Drafts    | | Site: Chiuduno BG  | | Zero Cloud Lock-in |         |
| +--------------------+ +--------------------+ +--------------------+         |
|                                                                              |
| QUICK ACTION BAR:                                                            |
| [>>> START NEW INFILTRATION TEST <<<]    [ Browse Historical Archive ]       |
| (Primary CTA - High Contrast Green)       (Secondary CTA - Outline Blue)      |
|                                                                              |
| RECENT FIELD INVESTIGATIONS:                                                 |
| +----------+------------------+-------------------+------------+-----------+ |
| | Code     | Project Site     | Client            | Date       | Actions   | |
| +----------+------------------+-------------------+------------+-----------+ |
| | MIPA 01  | Chiuduno (BG)    | SOC. AGR. MIPA    | 2026-11-20 | [View][PDF| |
| | MIPA 02  | Chiuduno (BG)    | SOC. AGR. MIPA    | 2026-11-21 | [View][PDF| |
| | TRN 04   | Torino Ovest     | Studio Geo Torino | 2026-11-15 | [View][PDF| |
| +----------+------------------+-------------------+------------+-----------+ |
| [ View All Records in Archive -> ]                                           |
+------------------------------------------------------------------------------+
| Copyright (C) 2026 BHC. Developed by Mobrilz Pvt Ltd. v2.0.0-prototype       |
+------------------------------------------------------------------------------+

--------------------------------------------------------------------------------
SCREEN 1.2: TEST SETUP & TECHNICAL RESUME (/test/setup) - MAJOR SCREEN
--------------------------------------------------------------------------------

+------------------------------------------------------------------------------+
| BHC SHUIDI            New Test Investigation Setup   [Offline: OK] [EN] [?]  |
+------------------------------------------------------------------------------+
| [STEP 1: FIELD TECHNICAL RESUME]                                             |
| Project / Site Name (Cantiere):    [ Chiuduno (BG)                         ] |
| Client Identification (Committente):[ SOC. AGR. MIPA DI LOCATELLI LUIGI     ] |
| Test Data Code (Codice Prova):     [ MIPA 01         ] (Auto-generated)      |
| Test Date:                         [ 2026-11-27      ] [Calendar Icon]       |
| Address / Jobsite Location:        [ Via Donati 48, Chiuduno               ] |
| GPS Coordinates (Auto-Captured):   [ Lat: 45.65120  |  Long: 9.83210       ] |
| GPS Accuracy: +/- 3 meters         [ Refresh GPS Lock ] [ Manual Override ]  |
| Test Depth from Ground (Quota P.C):[ 2.20 ] meters                           |
| Soil Bottom Depth (Profondita):    [ 3.50 ] meters                           |
| Stratigraphy / Field Notes:        [ Silty sand with medium gravel layers  ] |
|                                                                              |
| [STEP 2: INFILTROMETER GEOMETRY & PARAMETERS]                                |
| Infiltrometer Tube Diameter:                                                 |
| (*) Default 295 mm Tube (Radius: 0.1475 m, Cross-Sectional Area: 0.06835 m2) |
| ( ) Custom Internal Diameter:      [       ] mm                              |
|                                                                              |
| Water Temperature (in canister):   [ 17.0 ] deg C  (Range: 1 to 50 C)        |
| Computed Viscosity Factor (Rt):    [ Rt = 1.0786 ] (Calculated in real-time) |
|                                                                              |
| [STEP 3: MEASUREMENT STEPS MATRIX]                                           |
| (*) Standard 10 Steps (1.0 Liter each - 10 Liters Total)                     |
| ( ) Custom Step Matrix Setup: Step Count [ 10 ]  Volume per step [ 1.0 ] L   |
|                                                                              |
| NAVIGATION CTAs:                                                             |
| [ <<< Cancel & Exit ]        [ Save Draft ]    [ PROCEED TO DRY TEST >>> ]   |
| (Secondary CTA - Outline)   (Tertiary CTA)    (Primary CTA - Bold Navy Blue) |
+------------------------------------------------------------------------------+
| Copyright (C) 2026 BHC. Developed by Mobrilz Pvt Ltd. v2.0.0-prototype       |
+------------------------------------------------------------------------------+

--------------------------------------------------------------------------------
SCREEN 1.3: LIVE INFILTRATION TESTING WORKFLOW (/test/run) - MAJOR SCREEN
--------------------------------------------------------------------------------

+------------------------------------------------------------------------------+
| BHC SHUIDI    Test: MIPA 01 | Chiuduno (BG) | Depth: 2.20m   [Offline: OK]   |
+------------------------------------------------------------------------------+
| ACTIVE TEST WORKFLOW TABS:                                                   |
| [ TAB 1: DRY SOIL (UNSATURATED) - ACTIVE ]   [ TAB 2: WET SOIL (SATURATED) ] |
|------------------------------------------------------------------------------+
| THE PIT 'WOAH' STOPWATCH:                                                    |
| +--------------------------------------------------------------------------+ |
| |                                                                          | |
| |                         00 : 03 : 25 . 40                                | |
| |                         Cumulative Elapsed Time                          | |
| |                                                                          | |
| |      +------------------------------------------------------------+      | |
| |      |              >>> LOG STEP 10 (WOAH!) <<<                   |      | |
| |      |            (Giant 80px High-Contrast Button)               |      | |
| |      +------------------------------------------------------------+      | |
| |      [ Pause Timer ]        [ Reset Timer ]      [ Manual Time Entry ]   | |
| +--------------------------------------------------------------------------+ |
|                                                                              |
| LIVE MEASUREMENT STEP TABLE:                                                 |
| +------+--------+------------+----------+------------------+---------------+ |
| | Step | Volume | Cumul.Time | Lap Time | Percolation(m/s) | Infiltr(mm/h) | |
| +------+--------+------------+----------+------------------+---------------+ |
| | 01   | 1.0 L  | 00:09 s    | 09 s     | 1.754 x 10^-3    | 6,315.60 mm/h | |
| | 02   | 2.0 L  | 00:30 s    | 21 s     | 1.053 x 10^-3    | 3,789.36 mm/h | |
| | ...  | ...    | ...        | ...      | ...              | ...           | |
| | 09   | 9.0 L  | 03:00 s    | 22 s     | 7.894 x 10^-4    | 2,842.02 mm/h | |
| | 10   | 10.0 L | 03:25 s    | 25 s     | 7.702 x 10^-4    | 2,772.70 mm/h*| |
| +------+--------+------------+----------+------------------+---------------+ |
| * HIGHLIGHTED MINIMUM GOVERNING RATE: 2,772.70 mm/h (Step 10) [GOVERNING]    |
|                                                                              |
| STEP NAVIGATION CTAs:                                                        |
| [ <<< Edit Setup ]                       [ PROCEED TO SATURATED TEST >>> ]   |
+------------------------------------------------------------------------------+
| Copyright (C) 2026 BHC. Developed by Mobrilz Pvt Ltd. v2.0.0-prototype       |
+------------------------------------------------------------------------------+

--------------------------------------------------------------------------------
SCREEN 1.4: ALERT FLAG MODAL - ALL STEPS COMPLETED - MINOR POPUP COMPONENT
--------------------------------------------------------------------------------

+------------------------------------------------------------------------------+
|                      ALERT: ALL 10 STEPS COMPLETED!                          |
|                  =====================================                       |
|                                                                              |
|  Status: UNSATURATED (DRY SOIL) RUN FINALIZED                                |
|  Cumulative Test Duration: 03 minutes 25 seconds                             |
|  Total Water Volume Infiltrated: 10.0 Liters                                 |
|  Lowest Governing Infiltration Rate: 2,772.70 mm/h (Step 10)                 |
|                                                                              |
|  Stopwatch has been safely locked to prevent accidental clicks.              |
|  Please proceed to the pre-soak interval before starting Saturated Run.      |
|                                                                              |
|  [ Review Table Data ]                 [ SWITCH TO SATURATED RUN NOW >>> ]   |
+------------------------------------------------------------------------------+

--------------------------------------------------------------------------------
SCREEN 1.5: SATURATED TESTING WORKFLOW (/test/run?condition=saturated)
--------------------------------------------------------------------------------

+------------------------------------------------------------------------------+
| BHC SHUIDI    Test: MIPA 01 | Chiuduno (BG) | Depth: 2.20m   [Offline: OK]   |
+------------------------------------------------------------------------------+
| ACTIVE TEST WORKFLOW TABS:                                                   |
| [ TAB 1: DRY SOIL (COMPLETED - 2,772.70 mm/h) ] [ TAB 2: WET SOIL - ACTIVE ] |
|------------------------------------------------------------------------------+
| PRE-SOAK VERIFICATION:                                                       |
| Pre-Soaking completed per regional geotechnical regulations: [X] Confirmed   |
|                                                                              |
| STOPWATCH READOUT:                                                           |
| 00 : 04 : 20 . 00  (Cumulative Time)                                         |
| [ >>> LOG STEP 10 (WOAH!) <<< ]                                              |
|                                                                              |
| SATURATED STEP TABLE:                                                        |
| +------+--------+------------+----------+------------------+---------------+ |
| | Step | Volume | Cumul.Time | Lap Time | Percolation(m/s) | Infiltr(mm/h) | |
| +------+--------+------------+----------+------------------+---------------+ |
| | 01   | 1.0 L  | 00:22 s    | 22 s     | 7.177 x 10^-4    | 2,583.65 mm/h | |
| | ...  | ...    | ...        | ...      | ...              | ...           | |
| | 10   | 10.0 L | 04:20 s    | 30 s     | 6.073 x 10^-4    | 2,186.17 mm/h*| |
| +------+--------+------------+----------+------------------+---------------+ |
| * HIGHLIGHTED MINIMUM SATURATED RATE: 2,186.17 mm/h (Step 10) [CRITICAL]     |
|                                                                              |
| [ ALERT FLAG BANNER: All 10 Saturated Steps Completed - Test Finalized ]     |
|                                                                              |
| FINAL REPORTING CTAs:                                                        |
| [ <<< Return to Dry Run ]              [ VIEW COMPREHENSIVE ANALYTICS >>> ]  |
+------------------------------------------------------------------------------+
| Copyright (C) 2026 BHC. Developed by Mobrilz Pvt Ltd. v2.0.0-prototype       |
+------------------------------------------------------------------------------+

--------------------------------------------------------------------------------
SCREEN 1.6: ENGINEERING ANALYTICS & DUAL CHARTS (/test/analytics) - MAJOR SCREEN
--------------------------------------------------------------------------------

+------------------------------------------------------------------------------+
| BHC SHUIDI        Field Test Analytics: MIPA 01              [Offline: OK]   |
+------------------------------------------------------------------------------+
| GOVERNING GEOTECHNICAL DESIGN CAPACITY SUMMARY:                              |
| +--------------------------------------------------------------------------+ |
| |  CRITICAL DESIGN VALUE (LOWEST SATURATED INFILTRATION RATE):             | |
| |  >>>  2,186.17 mm/h  <<<   (Percolation Velocity: 6.073 x 10^-4 m/s)     | |
| |  Unsaturated Reference Minimum: 2,772.70 mm/h                            | |
| |  Stabilization Plateau Reached: YES (Verified at Step 10)                | |
| +--------------------------------------------------------------------------+ |
|                                                                              |
| INTERACTIVE ENGINEERING GRAPH 1: VOLUMES VS TEMPO (Volume vs. Time)          |
| 10L |                                              * Unsaturated             |
|  8L |                                       *   o  o Saturated               |
|  6L |                                *   o                                   |
|  4L |                         *   o                                          |
|  2L |                  *   o                                                 |
|  0L +------------------*---o----------------------------------               |
|     0s                100s                 200s                300s          |
|                                                                              |
| INTERACTIVE ENGINEERING GRAPH 2: INFILTRABILITA VS TEMPO (Rate Plateau)      |
| 6k | *                                                                       |
| 4k |   *                                                                     |
| 3k |     *   *   *   *   *   *   *   * (Plateau Dry: 2,772.70 mm/h)          |
| 2k |       o   o   o   o   o   o   o   o (Plateau Wet: 2,186.17 mm/h)        |
|  0 +----------------------------------------------------------               |
|     Step 1                     Step 5                  Step 10               |
|                                                                              |
| REPORT EXPORT & SHARING CTAs:                                                |
| [ EXPORT PDF FIELD CERTIFICATE ]    [ EXPORT EXCEL (.XLSX) WORKBOOK ]        |
| (Primary Action - Direct Download)  (Secondary Action - Live Formulas)       |
| [ Share via WhatsApp / Email ]      [ Return to Dashboard Hub ]              |
+------------------------------------------------------------------------------+
| Copyright (C) 2026 BHC. Developed by Mobrilz Pvt Ltd. v2.0.0-prototype       |
+------------------------------------------------------------------------------+

================================================================================
PART 3: USER TYPE 2 - DR. MARIO LUNGHI / BHC SUPER ADMIN & LICENSOR
================================================================================

--------------------------------------------------------------------------------
SCREEN 2.1: BHC COMMERCIAL LICENSE GENERATOR (/license/generator) - MAJOR SCREEN
--------------------------------------------------------------------------------

+------------------------------------------------------------------------------+
| BHC SHUIDI            BHC Commercial License Administrator   [Admin Portal]  |
+------------------------------------------------------------------------------+
| GENERATE NEW THIRD-PARTY COMMERCIAL LICENSE KEY:                             |
| Licensee Firm Name:         [ Studio Geologico Subalpino S.r.l.            ] |
| Contact Email / Reference:  [ info@geologiasubalpina.it                    ] |
| Commercial Package:         (*) Annual Commercial (1-Year)  ( ) Perpetual    |
| Number of Device Seats:     [ 3 ] Tablets / Devices                          |
| Target Android Device IDs:  [ AND-7491-BC20, AND-8821-EF94, AND-9912-AA10  ] |
| Expiration Date:            [ 2027-11-30 ] (Auto-calculated: +365 days)      |
|                                                                              |
| [ >>> GENERATE SIGNED CRYPTOGRAPHIC LICENSE KEY <<< ]                        |
|                                                                              |
| GENERATED ACTIVATION TOKEN:                                                  |
| +--------------------------------------------------------------------------+ |
| | KEY: BHC-SHUIDI-SUBALPINA-3SEATS-20271130-94AF82C10E7B2                 | |
| | Cryptographic Signature: HMAC-SHA256 Node-Locked to Hardware IDs         | |
| +--------------------------------------------------------------------------+ |
| [ Copy License Token to Clipboard ]   [ Dispatch Email with Formal Invoice ] |
|                                                                              |
| ACTIVE THIRD-PARTY CLIENT LICENSES TABLE:                                    |
| +---------------------------+-------+------------+------------+------------+ |
| | Licensee Firm             | Seats | Expiry     | Status     | Actions    | |
| +---------------------------+-------+------------+------------+------------+ |
| | Studio Geologico Torino   | 3     | 2027-10-15 | Active     | [Manage]   | |
| | Geotecnica Milano S.r.l.  | 5     | 2027-08-01 | Active     | [Manage]   | |
| | Laboratorio Alpi Nord     | 1     | 2026-12-01 | Expiring   | [Renew]    | |
| +---------------------------+-------+------------+------------+------------+ |
+------------------------------------------------------------------------------+
| Copyright (C) 2026 BHC. Developed by Mobrilz Pvt Ltd. v2.0.0-prototype       |
+------------------------------------------------------------------------------+

================================================================================
PART 4: USER TYPE 3 - THIRD-PARTY LICENSEE ENGINEERING FIRM ADMIN
================================================================================

--------------------------------------------------------------------------------
SCREEN 3.1: IN-APP ACTIVATION MODAL & FIRM PROFILE (/license/activate)
--------------------------------------------------------------------------------

+------------------------------------------------------------------------------+
| BHC SHUIDI            Software License Activation & Profile                  |
+------------------------------------------------------------------------------+
| DEVICE HARDWARE IDENTIFICATION:                                              |
| Detected Android Hardware ID: [ AND-7491-BC20 ] (Unique to this Tablet)      |
|                                                                              |
| ENTER COMMERCIAL LICENSE KEY PROVIDED BY BHC:                                |
| Activation Token: [ BHC-SHUIDI-SUBALPINA-3SEATS-20271130-94AF82C10E7B2     ] |
| [ >>> VALIDATE & UNLOCK SHUIDI SOFTWARE <<< ]                                |
| Verification Status: [ ACTIVE - Licensed to Studio Geologico Subalpino ]     |
| Expiry Date: November 30, 2027 (368 Days Remaining)                          |
|                                                                              |
| CUSTOM ENGINEERING FIRM BRANDING (FOR PDF EXPORTS):                          |
| Licensee Company Name:   [ Studio Geologico Subalpino S.r.l.               ] |
| Company Tax ID (P.IVA):  [ IT 09482710154                                  ] |
| Registered Office:       [ Corso Francia 112, Torino (TO)                  ] |
| Engineer Accreditation:  [ Ordine dei Geologi del Piemonte n. 1482          ] |
| Upload Company Logo:     [ subalpino_logo.png ] [ Browse Image File... ]     |
| Logo Preview:            [ [ SUBALPINO LOGO ] ]                              |
|                                                                              |
| [ Save Firm Profile Settings ] --> All future PDF reports will bear this logo|
+------------------------------------------------------------------------------+
| Copyright (C) 2026 BHC. Developed by Mobrilz Pvt Ltd. v2.0.0-prototype       |
+------------------------------------------------------------------------------+

================================================================================
PART 5: USER TYPE 4 - OFFICE REVIEWER & CIVIL ENGINEER
================================================================================

--------------------------------------------------------------------------------
SCREEN 4.1: A4 PDF FIELD CERTIFICATE PREVIEW SKELETON
--------------------------------------------------------------------------------

+------------------------------------------------------------------------------+
| [ BHC / CLIENT LOGO ]             CERTIFICATO DI PROVA                       |
| Boscarina Hydro Consulting        Infiltrazione & Percolazione nel Suolo     |
+------------------------------------------------------------------------------+
| DATI GENERALI E CANTIERE (FIELD RESUME):                                     |
| Committente: SOC. AGR. MIPA DI LOCATELLI LUIGI    Data Prova: 2026-11-20     |
| Cantiere:    Chiuduno (BG)                        Codice:     MIPA 01        |
| Coordinate:  Lat 45.65120 N, Long 9.83210 E       Quota PC:   2.20 m         |
| Diametro:    295 mm (Area: 0.06835 m2)            Fondo:      3.50 m         |
| Temp.Acqua:  17.0 C                               Fattore Rt: 1.0786         |
+------------------------------------------------------------------------------+
| RISULTATI CALCOLATI (CALCULATED SUMMARY):                                    |
| Infiltrabilita Insatura (Secco): 2,772.70 mm/h                               |
| Infiltrabilita Satura (Umido):   2,186.17 mm/h  [ VALORE DI PROGETTO ]       |
+------------------------------------------------------------------------------+
| TABELLA MISURE (MEASUREMENT TABLE - COND. SATURA):                           |
| Step | Vol(L) | Tempo(s) | Intervallo(s) | Percolaz.(m/s) | Infiltr.(mm/h)   |
| 1    | 1.0    | 22       | 22            | 7.177 x 10^-4  | 2,583.65         |
| ...  | ...    | ...      | ...           | ...            | ...              |
| 10   | 10.0   | 260      | 30            | 6.073 x 10^-4  | 2,186.17 [MIN]   |
+------------------------------------------------------------------------------+
| GRAFICI SPERIMENTALI:                                                        |
| [ Chart 1: Volumi vs Tempo ]            [ Chart 2: Infiltrabilita vs Tempo ] |
| (Logarithmic Plateau Curve)             (Logarithmic Stabilization Curve)    |
+------------------------------------------------------------------------------+
| Note: Prova conforme alla legislazione vigente.  Firma Operatore: _________  |
+------------------------------------------------------------------------------+
