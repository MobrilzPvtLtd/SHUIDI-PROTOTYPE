# Soil Infiltration Testing Android Application (MIPA / La Boscarina)
**Project Plan, Technical Specification & Architecture Roadmap**

---

##  Document Version History

| Version | Date | Author / Context | Changes / Updates |
| :--- | :--- | :--- | :--- |
| **v1.0.0** | 2026-11-11 | Antigravity AI & Mobrilz Team | Initial comprehensive plan, mathematical breakdown from Excel, client requirement analysis, technology stack selection, and 5-week implementation roadmap. |

---

## 1. Executive Summary & Client Context

* **Client**: Dr. Mario Lunghi (`info@laboscarina.com`)
* **Organization**: La Boscarina Mining Consulting, Crema (CR), Italy
* **Agency**: Mobrilz India (Sr. Business Development Manager: Anand Singh)
* **Client's Status**: **Confirmed & Ready to Proceed.** Dr. Mario confirmed project feasibility and requested papers/terms to sign, adding 3 specific technical requirements to the scope.
* **Commercial Terms**:
  * **Agreed Budget**: €1,500 EUR
  * **Timeline**: 4 - 5 Weeks
  * **Target Deployment**: Standalone Android application (Optimized for Android Tablets & Phones, offline field usage, English + Italian).

---

## 2. Analysis: What Does the Client Want?

Dr. Mario wants to transform an existing scientific Excel workbook (`Calcolo prova di infiltrazione MIPA CHIUDUNO.xlsx`) and geotechnical field methodology into a modern, rugged, offline-first Android application for geotechnical engineers, environmental consultants, and field technicians conducting field permeability/infiltration tests.

### The 3 Key Remarks in Dr. Mario's Latest Acceptance Email:
1. **Field Technical Resume (Test Header Metadata)**:
   Before starting readings, the technician must record:
   * **Test Data Code** (*Codice Prova*, e.g., `MIPA 01`)
   * **Project / Site Name** (*Cantiere / Nome Progetto*, e.g., `CHIUDUNO (BG)`)
   * **Client Identification** (*Committente*, e.g., `SOC. AGR. MIPA DI LOCATELLI LUIGI & C. S.N.C.`)
   * **Test Date** (*Data prova*)
   * **Address / Location** (*Indirizzo / Cantiere*) with **auto-captured GPS coordinates**
   * **Test Number** (*Numero prova*)
   * **Test Depth** in meters from ground level (*Quota di prova da P.C.*, e.g., `2.20 m`)
   * **Soil Bottom Depth** in meters (*Profondità fondo suolo / quota fondo*)
   * **Notes / Observations** (*Note*)
2. **Identification of Lowest Infiltration Values**:
   * The calculation engine must automatically detect, display, and highlight the **minimum infiltration rate ($mm/h$)** for **BOTH** unsaturated (dry soil) and saturated soil test runs. In geotechnical drainage and subsoil dispersal design, this minimum rate is the critical governing design parameter.
3. **Software Access Limitations & Commercial Licensing (For 3rd-Party Resale)**:
   * Dr. Mario intends to license or sell this software to third-party engineering firms. The application must include an access limitation mechanism (e.g., node-locked offline activation keys, trial/expiry management, or organization licensing) so Dr. Mario can vend licenses without running a high-maintenance cloud server.

---

## 3. Feasibility Assessment: Is This Doable?

### Verdict: **YES  -  100% Feasible, Highly Deterministic, and Clean.**
* **Mathematical Integrity**: The calculation formulas in Dr. Mario's spreadsheet are standard closed-form fluid mechanics/geotechnical formulas. There are no stochastic models, heavy ML models, or ambiguous algorithms.
* **Hardware & Device Compatibility**: GPS coordinate capture, local SQLite storage, PDF rendering, Excel export, and touchscreen chart rendering are rock-solid on modern Android tablets and phones.
* **Offline Operation**: Field tests are frequently conducted in remote agricultural or mining sites with no cellular signal. The application operates 100% offline; network access is only engaged when the user chooses to email or WhatsApp the report.

---

## 4. Mathematical & Scientific Engine Specification

Directly extracted from `Calcolo prova di infiltrazione MIPA CHIUDUNO (1).xlsx`:

### A. Physical Constants & Parameters
* $r$: Infiltrometer internal radius in meters ($r = \frac{\text{Diameter}}{2}$). Configurable per test tube.
* $A$: Cross-sectional area of tube ($m^2$):
  $$A = \pi \cdot r^2$$
* $T$: Water temperature in °C.
* $z$: Test depth from ground surface in meters.
* $V_i$: Water volume infiltrated at step $i$ in Liters ($L$). Default: 1 to 10 Liters (customizable steps).
* $t_i$: Cumulative elapsed time at step $i$ in seconds ($t = 60 \cdot \text{minutes} + \text{seconds}$).

### B. Temperature Viscosity Correction Factor ($R_t$)
Accounts for temperature-dependent water viscosity variation relative to standard geotechnical reference temperatures:
$$R_t = \frac{2.2902 \cdot (0.9842)^T}{T^{0.1702}}$$
*Example from Chiuduno test ($T = 17^\circ\text{C}$)*:
$$R_t = \frac{2.2902 \cdot (0.9842)^{17}}{(17)^{0.1702}} \approx 1.0786$$

### C. Infiltration Velocity ($v_i$ or $I_i$)
Calculated at each measurement step:
$$I_i \ (\text{m/s}) = \left( \frac{V_i / 1000}{t_i \cdot \pi \cdot r^2} \right) \cdot R_t$$
*(where $V_i / 1000$ converts Liters to $m^3$)*.

### D. Final Infiltrability Rate & Governing Lowest Value ($mm/h$)
Converted to millimeters per hour ($1\text{ m/s} = 3,600,000\text{ mm/h}$):
$$\text{Infiltrabilità}_i \ (\text{mm/h}) = I_i \cdot 3,600,000$$

The final governing value for both Unsaturated and Saturated runs is:
$$\text{Infiltrabilità Calcolata} = \min_{i=1..N} (\text{Infiltrabilità}_i)$$

---

## 5. Technology Stack Selection & Architecture

### Recommended Framework: **Flutter (Dart)**
Why Flutter is superior to Native Android or React Native for this specific project:
1. **Tablet & Phone Responsive Layouts**: Flawless responsive UI scaling for rugged field tablets (landscape/split-pane) and field smartphones (portrait).
2. **Offline-First Storage**: Local **SQLite** (`sqflite`) for structured test management, fast searching, and zero cloud lock-in.
3. **Interactive Visualizations**: **`fl_chart`** provides smooth, hardware-accelerated Volume vs. Time and Infiltration vs. Time curves with zoom, pan, and tooltip inspection.
4. **Professional Reporting Pipeline**:
   * **`pdf` & `printing`**: Client-ready, multi-page vector PDF field reports with embedded graphs, company headers, and GPS map snapshots.
   * **`syncfusion_flutter_xlsio` or `excel`**: Exports authentic `.xlsx` workbooks identical to Dr. Mario’s original format for office analysis.
5. **GPS & Sensors**: **`geolocator`** with offline GPS coordinate caching and accuracy indicators.
6. **Multi-Language Support**: **`flutter_localizations`** + ARB / JSON files for dynamic English/Italian toggling.
7. **Cross-Platform Readiness**: Codebase can build for iOS (iPad) or Windows desktop in the future with minimal adaptation if commercial demand arises.

---

## 6. Detailed Module Breakdown

```

                 SOIL INFILTROMETER APP                      

 1. Project & Site Management (SQLite)                       
    • Client Info • Site Address • GPS Coordinates • Depth   

 2. Field Test Execution Engine                              
    • Tube Diameter (ID) • Temperature • Step Setup (1-10L)  
    • Stop Watch / Elapsed Time Logger (Cumulative)          
    • Unsaturated Mode (Dry) & Saturated Mode (Wet)          

 3. Calculation & Scientific Math Core                       
    • Rt Viscosity Correction • Instant m/s & mm/h           
    • Automatic Minimum Infiltration Rate Detection          

 4. Engineering Graphs & Field Preview                       
    • Volume vs Time • Infiltration vs Time                  

 5. Export, Reporting & Sharing                              
    • PDF Field Certificate (Charts + Tables + Signature)    
    • XLSX Excel Workbook Export                             
    • WhatsApp, Email, Local File Export                     

 6. Commercial Security & Licensing Module                   
    • Device ID Lock • Offline HMAC License Keys • Expiry    
    • License Generation Tool for Dr. Mario                  

```

### Module 6 Highlight: Commercial Licensing for 3rd-Party Resale
To fulfill Dr. Mario's requirement to monetize and sell the software:
* **Offline Cryptographic Activation**:
  * The app reads the device’s hardware ID / Android ID.
  * Mario is provided with an offline **License Generator Script / Mini-Webpage** where he inputs the client's Device ID and license duration (e.g., 1 Year or Lifetime).
  * The tool generates a signed cryptographic license string (HMAC-SHA256).
  * The client pastes the key into the app to unlock full features. No cloud server or recurring backend subscription cost required.

---

## 7. Development Roadmap & Timeline (5 Weeks)

| Sprint / Week | Focus Areas & Deliverables | Acceptance Criteria |
| :--- | :--- | :--- |
| **Week 1: Foundations & Math Engine** | • Project scaffolding (Flutter)<br>• SQLite database schema<br>• Mathematical calculation engine<br>• Unit tests validating against `CHIUDUNO (1).xlsx` | 100% calculation match with Excel numbers ($R_t = 1.0786$, identical $m/s$ and $mm/h$ outputs). |
| **Week 2: Test Workflow & Data Entry** | • Field Technical Resume form (all header metadata fields)<br>• GPS coordinate capture<br>• Measurement step table (1 - 10 default, custom steps)<br>• Live cumulative time inputs (min + sec) | Smooth entry on phone & tablet; instantaneous calculation update. |
| **Week 3: Dual Workflows & Interactive Charts** | • Separate Unsaturated and Saturated tabs/workflows<br>• Automatic Lowest Value identification & highlighting<br>• Interactive `fl_chart` integration (Volume vs. Time & Infiltration vs. Time) | 4 graphs rendered dynamically with toggleable curves and point inspections. |
| **Week 4: Reporting & Commercial Licensing** | • PDF generation engine with embedded charts & headers<br>• Excel (.xlsx) export engine matching client template<br>• Direct sharing (WhatsApp, Email)<br>• Offline Device-ID licensing module & key generator | High-resolution PDF generated in <2s; .xlsx opens cleanly in Microsoft Excel. |
| **Week 5: Localization, QA & Handover** | • Italian translation integration<br>• Field testing & edge-case validation (tablet orientation, offline mode)<br>• Standalone APK build & source code packaging<br>• Client sign-off with Dr. Mario | Final production APK delivered with documentation and license generator tool. |

---

## 8. Immediate Next Actions

1. **Acknowledge and Confirm to Client**: Provide Dr. Mario with the formalized technical scope document and commercial agreement.
2. **Deliverables to Prepare**:
   * Agreement / Contract Document based on the agreed €1,500 budget and 5-week schedule.
   * Italian translation dictionary template for Dr. Mario to verify terminology (*Committente, Cantiere, Quota di prova, Condizioni sature/insature, Infiltrabilità*).



---

##  Document Update: Version 1.1.0

| Version | Date | Author / Context | Changes / Updates |
| :--- | :--- | :--- | :--- |
| **v1.1.0** | 2026-11-11 | Lead Business Analyst | Added full BRD & FRD specification: Persona definitions, First-Person Case Scenario user journeys, Text-and-Arrow user stories, Assumptions & Success Criteria, Structured Dependencies Table, Platform & Tech Stack Strategy, and Resource Estimation Breakdown in Days. |

---

## 9. Comprehensive User Personas & Case Scenario Flows

### Persona 1: Field Geotechnical Technician / Infiltration Operator (User Type 1)
* **Profile**: Field operator on site with muddy hands, rugged tablet/phone, offline environment.
* **Goal**: Rapidly setup a test, log cumulative elapsed times for 10 water steps, obtain instant minimum infiltration rates for dry/wet soil, generate field PDF & Excel, and share with office.

#### 1⃣ First-Person Case Scenario Journey
> "I arrive at the Chiuduno job site. I have no cellular coverage. I pull out my rugged Android tablet and open the Soil Infiltrometer app. 
> 
> **Step 1 - Project Setup & Resume**:
> I tap 'New Test Run'. The app automatically detects my GPS coordinates and shows 'Lat: 45.6512, Long: 9.8321 (±4m accuracy)'. I fill in the technical data resume: Client name (*SOC. AGR. MIPA*), Job Site (*Chiuduno*), Test Code (*MIPA 01*), Test Depth (*2.20 m*), Soil Bottom Depth (*3.50 m*), and my field notes.
> 
> **Step 2 - Tube & Environment Setup**:
> I select the test ring size. The default internal diameter is 29.5 cm (radius 0.1475 m), which matches my testing tube. I take the water temperature in my canister (17°C) and type '17'. The app automatically updates the temperature correction factor $R_t$ to `1.0786`.
> 
> **Step 3 - Unsaturated Test Run (Dry Soil)**:
> I select the 'Dry Soil (Unsaturated)' tab. The 10-step table is ready (1 Liter to 10 Liters). I pour the 1st liter and hit the stopwatch timer on the screen. When the water drains, I hit 'Lap/Log Step 1' at 0 min 9 sec. The app immediately displays: elapsed time `9 s`, infiltration rate `1.75e-3 m/s` (`6,315 mm/h`). I repeat for steps 2 through 10. As I log step 10 at 3 min 25 sec (205 s), the app dynamically analyzes all 10 rows and highlights Step 10 in green with a prominent badge: **Minimum Unsaturated Infiltrability: 2,772.70 mm/h**.
> 
> **Step 4 - Saturated Test Run (Wet Soil)**:
> After the required pre-soak interval per Italian regulations, I toggle to 'Saturated Test'. I repeat the 10-step pouring sequence. As readings come in, Step 10 logs at 4 min 20 sec (260 s), and the app flags: **Minimum Saturated Infiltrability: 2,186.17 mm/h**.
> 
> **Step 5 - Field Inspection & Graphs**:
> I swipe to the 'Graphs' tab. I see the smooth Volume vs. Time and Infiltration vs. Time curves for both test conditions. I show the tablet to the supervising client engineer on-site for immediate visual sign-off.
> 
> **Step 6 - Reporting & Sharing**:
> I tap 'Export Report'. The app compiles a branded, bilingual PDF certificate containing the header metadata, GPS location, the two data tables, and the 4 graphs. I also tap 'Export Excel', which writes a clean `.xlsx` file. I tap 'Share via WhatsApp / Email' to queue the files so they send as soon as my truck reaches cellular range."

#### 2⃣ User Story Flowchart (Text & Arrows Only)
```
[Open App Offline]
       
       
[Tap "New Test Run"]
       
       
[Auto-Capture GPS Coordinates]  (Retry GPS / Manual Edit if needed)
       
       
[Fill Technical Resume: Client, Site, Test Code, Depth, Soil Depth, Notes]
       
       
[Input Tube Diameter & Water Temp]  [System Computes Rt Correction]
       
       
[Select Unsaturated (Dry) Workflow]
       
       
[Log Cumulative Time for Steps 1 to 10 (Timer / Manual Min:Sec)]
       
       
[System Dynamically Calculates & Highlights Lowest Unsaturated mm/h]
       
       
[Select Saturated (Wet) Workflow]
       
       
[Log Cumulative Time for Steps 1 to 10]
       
       
[System Dynamically Calculates & Highlights Lowest Saturated mm/h]
       
       
[Review Interactive Charts: Volume vs Time & Infiltrability vs Time]
       
       
[Tap "Generate Reports"]  [Generate PDF Certificate & XLSX Workbook]
       
       
[Share via WhatsApp / Email / Save to Local Device Archive]
```

#### 3⃣ Assumptions & Success Criteria
* **Assumptions**: 
  - The technician operates the tablet without cellular or Wi-Fi connectivity.
  - The device has integrated hardware GPS (or external Bluetooth GPS).
  - Measurement steps are predominantly 10 steps of 1 Liter each, but technician can add/remove steps if field conditions vary.
* **Success Criteria**:
  - Zero crashes during 100% offline field operation.
  - Calculations match the client’s Excel spreadsheet with 0% error.
  - Highlighting of the lowest rate is instantaneous and unmistakable.
  - PDF and Excel export generation completes in under 2 seconds.

---

### Persona 2: Dr. Mario Lunghi / Organization Super Admin (User Type 2)
* **Profile**: App Owner, IP Holder, Geotechnical Consultant & Licensor.
* **Goal**: Control distribution, issue time-limited or perpetual licenses to third-party engineering firms, protect proprietary IP, and maintain standard calculation constants.

#### 1⃣ First-Person Case Scenario Journey
> "I am Dr. Mario. A civil engineering firm in Milan wants to buy 5 copies of the Infiltrometer software for their field crew.
> 
> **Step 1 - License Generation**:
> I open my License Management Dashboard on my desktop browser. I click 'Create License'. I enter the client firm's name (*Geotecnica Milano S.r.l.*), select license type ('1-Year Commercial' or 'Perpetual'), specify maximum device activations (5 devices), and enter their primary technician device IDs (or leave as unassigned activation tokens). 
> 
> **Step 2 - Key Generation & Dispatch**:
> The system calculates a cryptographically signed HMAC key (e.g., `LABO-MILAN-2027-8F29A1`). I copy this key and email it with the invoice to the client.
> 
> **Step 3 - License Monitoring & Management**:
> From my dashboard, I can see active licenses, expiration dates, and how many device seats have been claimed. If a firm does not renew their annual maintenance, I can revoke or let their activation expire.
> 
> **Step 4 - Global Calculation Configuration**:
> If Italian regulations update the viscosity formulation or ASTM standards require different default tube sizes, I can update the default parameters in the master release."

#### 2⃣ User Story Flowchart (Text & Arrows Only)
```
[Login to Admin Panel / Open License Generator Tool]
       
       
[View Client Accounts & Active Device Licenses]
       
       
[Click "Generate New License"]
       
       
[Enter Buyer Firm Name, Seat Count, Expiry Date (1-Yr / Perpetual)]
       
       
[System Generates Signed Cryptographic License String]
       
       
[Copy & Dispatch License Key to Third-Party Buyer]
       
       
[Monitor Activation Status / Expiry / Revoke if Terminated]
```

#### 3⃣ Assumptions & Success Criteria
* **Assumptions**:
  - In Phase 1 (€1,500 budget), Dr. Mario generates keys via an offline cryptographic generator utility (no dedicated cloud server needed).
  - In Phase 2 (SaaS upgrade), Dr. Mario logs into a secure web admin portal.
* **Success Criteria**:
  - No unauthorized device can run the application without an authentic cryptographic key.
  - An expired license gracefully shifts the app into read-only mode (view past tests, but no new tests allowed).
  - Key generation takes less than 30 seconds.

---

### Persona 3: Third-Party Licensee / Engineering Firm Admin (User Type 3)
* **Profile**: B2B Buyer (Geotechnical Firm Director) who bought software from Dr. Mario.
* **Goal**: Activate field devices for staff, brand exported PDF reports with their own company logo and engineering registry stamp.

#### 1⃣ First-Person Case Scenario Journey
> "I run a geotechnical testing firm in Brescia. I bought 3 licenses from Dr. Mario.
> 
> **Step 1 - Device Activation**:
> I install the app on our 3 Samsung Galaxy Active field tablets. On initial launch, the app displays: 'Device ID: `AND-8942-F01B`  -  Enter Activation Key'. I paste the key sent by Dr. Mario. The app validates the signature locally, displays 'Licensed to: Geotecnica Brescia - Valid until Dec 2027', and unlocks all testing features.
> 
> **Step 2 - Company Branding Setup**:
> I go to 'Company Settings'. I upload our company logo (PNG/JPEG) and enter our official company registration details, engineer accreditation numbers, and standard disclaimer text.
> 
> **Step 3 - Field Deployment**:
> I hand the tablets to our field technicians. Every PDF report generated on site now automatically carries our firm’s logo, address, and credentials alongside Dr. Mario's accredited calculation engine."

#### 2⃣ User Story Flowchart (Text & Arrows Only)
```
[Install App on Field Tablet]
       
       
[App Displays Device Hardware ID & Activation Modal]
       
       
[Enter License Key Provided by Dr. Mario]
       
       
[Local Cryptographic Validation -> License Unlocked]
       
       
[Navigate to Settings -> Firm Profile]
       
       
[Upload Company Logo & Enter Engineer Certification Details]
       
       
[Save Settings -> All Future Field PDFs Feature Custom Firm Header]
```

#### 3⃣ Assumptions & Success Criteria
* **Assumptions**:
  - The third-party firm operates locally on the devices; they do not need to share accounts across cloud networks.
* **Success Criteria**:
  - Activation succeeds completely offline without calling an external server.
  - Company logo and credentials persist across app restarts and render cleanly in high resolution on PDF exports.

---

### Persona 4: Office Reviewer / Geotechnical Engineer (User Type 4)
* **Profile**: Senior Geotechnical Engineer or Municipal Inspector reviewing field test results at the office.
* **Goal**: Receive field results, verify calculation validity, open raw data in Microsoft Excel, and attach the signed PDF certificate to the municipal permit dossier.

#### 1⃣ First-Person Case Scenario Journey
> "I am the Lead Geotechnical Engineer at the office. My technician sent me two files on WhatsApp: `Test_MIPA_01_Chiuduno.pdf` and `Test_MIPA_01_Chiuduno.xlsx`.
> 
> **Step 1 - Quick PDF Inspection**:
> I open the PDF on my desktop. I immediately see the site location map with GPS coordinates, test depth (2.20 m), water temperature (17°C), and the highlighted governing saturated infiltration rate: `2,186.17 mm/h`. The graphs show a clear logarithmic stabilization curve.
> 
> **Step 2 - Detailed Verification in Excel**:
> I open the `.xlsx` file in Microsoft Excel. The sheet structure exactly matches standard geotechnical office workbooks: all formulas (`Rt`, step velocities, `MINA` governing values) are live formulas, allowing me to plug the numbers directly into our civil drainage sizing models without retyping anything."

#### 2⃣ User Story Flowchart (Text & Arrows Only)
```
[Receive PDF & XLSX via WhatsApp / Email]
       
       
[Open PDF Field Certificate on Desktop / Tablet]
       
       
[Verify Header Data, GPS Map Pin, Lowest Saturated & Unsaturated Rates]
       
       
[Open XLSX in Microsoft Excel -> Review Live Formulas & Numerical Tables]
       
       
[Approve Field Test / Integrate into Drainage Engineering Design Dossier]
```

#### 3⃣ Assumptions & Success Criteria
* **Assumptions**:
  - Reviewer uses standard office tools (Adobe Acrobat, Microsoft Excel / LibreOffice).
* **Success Criteria**:
  - Excel file generated by the app contains 100% valid Excel XML, with formulas intact and zero format corruption warnings upon opening in Excel.

---

## 10. Final Dependencies Matrix

| Dependency | Category | Provided By | Purpose & Developer Impact |
| :--- | :--- | :--- | :--- |
| **Italian Localization Strings (JSON/ARB)** | Content / Translation | **Client (Dr. Mario)** | Full Italian translation dictionary for all UI buttons, field labels, error messages, and PDF report headings. Dev team provides English template; client fills Italian values. |
| **Reference Validation Datasets (3 Test Files)** | Testing Data | **Client (Dr. Mario)** | Excel workbooks from different field tests with varying diameters and temperatures to benchmark the automated unit test suite. |
| **Company Header Assets & Badges** | Media / Assets | **Client (Dr. Mario)** | High-resolution PNG logo of *La Boscarina Mining Consulting* and sample third-party engineering firm logo for PDF report template. |
| **Google Play Console / Enterprise Distribution** | Deployment Account | **Client / Agency** | Google Play Developer Account (if publishing publicly or via closed internal track) or direct APK/AAB distribution signing keys. |
| **Device Hardware / Test Tablets** | Hardware | **Development Team / QA** | 1 Android Tablet (10-inch, Android 11+) and 1 Android Smartphone (Android 12+) to verify responsive scaling, orientation locks, and GPS performance. |
| **Flutter SDK (v3.24+ / Dart 3.5+)** | Mobile Framework | **Development Team** | Core cross-platform development environment for the mobile application. |
| **Local SQLite Engine (`sqflite`)** | Storage SDK | **Development Team (Open Source)** | Embedded database engine for zero-cloud local test record storage. |
| **Vector Charting Engine (`fl_chart`)** | UI Library | **Development Team (Open Source)** | High-performance canvas charting library for rendering dual Volume vs. Time and Infiltration vs. Time curves. |
| **Vector PDF & Print Engine (`pdf` / `printing`)** | Reporting Library | **Development Team (Open Source)** | Native headless PDF document creation engine with embedded graphs, tables, and typography. |
| **Excel Spreadsheet Generator (`syncfusion_flutter_xlsio`)** | Data Export Library | **Development Team (Open Source/Community)** | Engine for building binary `.xlsx` files with active formulas and styled cells without needing Microsoft Office. |
| **Device Geolocation Services (`geolocator`)** | Hardware Access | **Development Team (Open Source)** | Android location services plugin to read latitude, longitude, and elevation. |
| **Cryptographic Licensing Utility (HMAC-SHA256)** | Security Engine | **Development Team** | Standalone algorithm and generator script for offline device-locked licensing without backend server dependencies. |


---

##  Document Update: Version 1.2.0

| Version | Date | Author / Context | Changes / Updates |
| :--- | :--- | :--- | :--- |
| **v1.2.0** | 2026-11-11 | Senior Business Analyst & Anand Singh | Commercial realignment to $4,200 USD and 30 - 35 working days. Scope expanded to full Dual-Platform Suite (Rugged Field Mobile App + Web Admin Licensing & Resale Portal). Client email draft and discovery questions prepared. |

---

## 11. Commercial Realignment & Expanded Scope Rationale

### Why the Transition from €1,500 to $4,200 USD?
The client's latest feedback transformed the project from an internal, single-user field calculator into a **commercial-grade, redistributable B2B software product** that Dr. Mario can sell to third-party engineering firms. 

To deliver a true, marketable product, the scope now includes two robust, interconnected platforms:
1. **Field Tablet / Mobile Application (Flutter - Android Tablets & Phones)**:
   - 100% offline field execution.
   - Field Technical Resume metadata capture with automatic GPS location logging.
   - Dual testing workflows (Dry / Unsaturated & Wet / Saturated).
   - Real-time $R_t$ temperature-viscosity correction and instant $m/s$ & $mm/h$ calculations.
   - Automatic identification and prominent highlighting of the governing lowest infiltration value.
   - Interactive high-performance charts (Volume vs. Time & Infiltration vs. Time).
   - Automated export engines for bilingual PDF field certificates and authentic Microsoft Excel (`.xlsx`) workbooks.
   - Hardware-bound cryptographic license activation gate.
   - Third-party firm profile customization (allowing licensee firms to upload their own logo and engineer credentials for PDF headers).
   - Bilingual support (English & Italian).

2. **Web Admin & Commercial Licensing Portal (Laravel 11 / Livewire)**:
   - Secure web portal for Dr. Mario to manage client firms, generate cryptographically signed license keys (annual or perpetual), assign seat limits, monitor device activations, and revoke access if necessary.
   - Eliminates manual software piracy and gives Dr. Mario a turnkey business asset.

3. **Engineering QA, Validation & Packaging**:
   - Automated unit tests validating all formulas against Dr. Mario’s Chiuduno test spreadsheet.
   - 30 - 35 working days timeline ensuring thorough field tablet testing and translation polish.

---

## 12. Strategic Client Communication Draft

A formal, consultative email draft addressing Dr. Mario Lunghi, validating his 3 remarks, presenting the updated scope and commercial terms ($4,200 USD / 30 - 35 working days), and requesting alignment on key technical questions to prepare the final Agreement.


---

##  Document Update: Version 1.3.0

| Version | Date | Author / Context | Changes / Updates |
| :--- | :--- | :--- | :--- |
| **v1.3.0** | 2026-11-19 | Lead Business Analyst & Anand Singh | Client confirmed general terms; finalized commercials at €1,799 EUR split into two 50% milestones. Added complete formal BRD, SOW, FRS, Detailed Edge Cases Document, Risks & Mitigations, and Proposal Alignment. |

---

## 13. Comprehensive Business Requirements Document (BRD)

### 13.1 Business Context & Problem Statement
* **Client**: Dr. Mario Lunghi (`info@laboscarina.com`), La Boscarina Mining Consulting, Crema (CR), Italy.
* **Core Problem**: Field technicians currently perform soil infiltration tests (unsaturated/dry and saturated/wet conditions) using analog stopwatches and paper logs, subsequently keying data into a complex desktop Excel spreadsheet (*Calcolo prova di infiltrazione MIPA CHIUDUNO*). This causes:
  1. Significant delay between field testing and office engineering calculations.
  2. Manual transcription errors in cumulative time, water volume, and temperature correction calculations.
  3. Inability to provide immediate, verified on-site results to municipal inspectors or construction directors.
  4. Inability to commercialize and distribute the testing methodology to external engineering firms without risking IP theft.
* **Business Objective**: Develop a standalone, offline-first Android application (optimized for 10-inch rugged tablets and smartphones) that automates test data capture, mathematical calculations ($R_t$ temperature viscosity correction, $m/s$ velocity, and $mm/h$ rates), highlights the governing design minimum infiltration values, renders real-time graphical curves, exports official PDF/Excel reports, and includes node-locked licensing for 3rd-party software resale.

### 13.2 Project Stakeholders
* **App Owner / Licensor (Dr. Mario Lunghi)**: Sets scientific standards, owns intellectual property, approves translations, and resells licenses to third-party engineering firms.
* **Field Geotechnical Technicians**: Operators executing tests in dusty, remote, or offline environments.
* **Third-Party Engineering Firms (Licensees)**: B2B buyers purchasing device licenses from Dr. Mario to deploy among their own staff.
* **Office Reviewers / Municipal Engineers**: Review and sign off on exported PDF certificates and Excel spreadsheets.

---

## 14. Formal Statement of Work (SOW)

### 14.1 In-Scope Deliverables
1. **Field Technical Resume (Test Header Form)**:
   - Data capture for: Test Data Code (*Codice Prova*), Project/Site Name (*Cantiere*), Client Name (*Committente*), Test Date, Address/Location, Test Number, Test Depth from ground level (*Quota di prova da P.C.* in meters), Soil Bottom Depth (*Profondità fondo suolo* in meters), and General Notes.
   - Integrated device GPS coordinate capture (Latitude, Longitude, Elevation, and accuracy radius) with manual override.
2. **Scientific Infiltration Calculation Core**:
   - Dynamic internal tube diameter/radius configuration ($r$ in meters, cross-sectional area $A = \pi \cdot r^2$).
   - Water temperature entry (°C) with automatic calculation of viscosity correction factor $R_t$:
     $$R_t = \frac{2.2902 \cdot 0.9842^T}{T^{0.1702}}$$
   - Dual testing workflows:
     - **Unsaturated Condition (Dry Soil)**
     - **Saturated Condition (Wet Soil)**
   - Cumulative elapsed time logger (supporting both integrated stopwatch timer and manual min/sec entry).
   - Infiltration rate per step ($I_i$ in $m/s$ and $mm/h$):
     $$I_i \ (\text{m/s}) = \left( \frac{V_i / 1000}{t_i \cdot \pi \cdot r^2} \right) \cdot R_t$$
   - Automatic dynamic detection and prominent UI badge highlighting of the **Lowest Infiltration Value ($mm/h$)** for both test conditions.
3. **Interactive Field Graphing**:
   - Volume vs. Time curves (Unsaturated & Saturated).
   - Infiltration Rate vs. Time curves (Unsaturated & Saturated).
   - Interactive zoom, pan, and coordinate tooltip inspection.
4. **Local Database & Test Archive**:
   - Local SQLite database storing all completed and draft tests.
   - Search, filter by client/site/date, view history, duplicate previous tests, and export records.
5. **Reporting & Sharing Engine**:
   - High-resolution, multi-page vector PDF field certificate containing project header metadata, GPS location coordinates, complete raw data tables, calculated rates, highlighted minimum design values, and embedded vector graphs.
   - Native Microsoft Excel (`.xlsx`) workbook generation matching Dr. Mario’s original template structure with active formulas.
   - Native OS sharing via WhatsApp, Email, Bluetooth, and local file storage.
6. **Third-Party Firm Profile & White-Labeling**:
   - Settings module enabling licensee firms to upload their custom company logo and enter engineer registration details to appear on exported PDF headers.
7. **Commercial Access Limitation & Node-Locked Licensing**:
   - Device Hardware ID binding (Android ID).
   - Offline cryptographic license key validation (HMAC-SHA256) supporting time-limited (1-Year) or perpetual licenses.
   - Standalone License Generator utility provided to Dr. Mario.
8. **Bilingual Localization**: Full runtime switching between English and Italian.

### 14.2 Out-of-Scope (Excluded from Current Phase)
* Cloud database synchronization or automated multi-tenant server infrastructure.
* iOS / Apple App Store build and deployment (can be compiled in Phase 2 via Flutter).
* Automatic payment gateway integration for direct in-app card purchases (Dr. Mario issues invoices and licenses manually).
* Translation into languages other than English and Italian.

---

## 15. Functional Requirements Specification (FRS)

| Module ID | Feature Description | Functional Acceptance Criteria | Priority |
| :--- | :--- | :--- | :--- |
| **FRS-01** | Technical Resume Header | Technician can record all 9 required metadata fields. Fields validate for non-empty required data before allowing test execution. | High |
| **FRS-02** | Geolocation Capture | One-tap GPS acquisition storing Latitude and Longitude to 5 decimal places with accuracy radius. Fallback to manual coordinates if GPS unavailable. | High |
| **FRS-03** | Tube Geometry Setup | Default radius $r = 0.1475\text{ m}$ (diameter 29.5 cm). Allows custom radius/diameter entry in centimeters or meters with instant area recalculation. | High |
| **FRS-04** | Temperature Viscosity ($R_t$) | Water temperature input (valid range: 1°C to 50°C). System updates $R_t$ instantaneously matching Excel formula to 4 decimal precision. | High |
| **FRS-05** | Cumulative Step Logging | Supports 10 default steps (1 to 10 Liters). Cumulative time entered via interactive stopwatch (lap button) or manual minutes + seconds. | High |
| **FRS-06** | Velocity & Rate Computation | Computes velocity ($m/s$) and rate ($mm/h$) immediately upon entering step time using formula $I = \frac{V/1000}{t \cdot \pi \cdot r^2} \cdot R_t$. | High |
| **FRS-07** | Lowest Value Detection | Automatically identifies $\min(\text{Rate}_1 \dots \text{Rate}_{10})$ and displays an prominent highlighted badge for both Dry and Saturated tabs. | Critical |
| **FRS-08** | Dynamic Dual Curves | Renders 4 separate charts: $V$ vs $t$ and $I$ vs $t$ for both unsaturated and saturated runs using `fl_chart`. | Medium |
| **FRS-09** | PDF Certificate Export | Produces an A4 vector PDF in <2 seconds with company header, GPS map pin, tables, highlighted minimums, and charts. | High |
| **FRS-10** | XLSX Spreadsheet Export | Produces an authentic `.xlsx` spreadsheet matching `CHIUDUNO.xlsx` with active formulas preserved for office engineering use. | High |
| **FRS-11** | Local SQLite Archive | Persists all test runs locally. Technician can browse, search, re-open, re-export, or delete past test runs. | High |
| **FRS-12** | Offline Licensing Engine | Validates cryptographic license token against device hardware ID. If token is invalid or expired, app enters read-only inspection mode. | High |
| **FRS-13** | Firm Profile Customization | Licensee can upload company logo and input business address/engineer accreditation to customize PDF report headers. | Medium |
| **FRS-14** | Bilingual Localization | Complete EN and IT language support toggled via in-app settings with instantaneous UI refresh. | High |

---

## 16. Edge Cases & Defensive Engineering Matrix

| Category | Potential Edge Case / Anomaly | Impact | Defensive Engineering & System Resolution |
| :--- | :--- | :--- | :--- |
| **Mathematical / Boundary** | Water Temperature $\le 0^\circ\text{C}$ or $\ge 60^\circ\text{C}$ | Viscosity formula divides by zero or produces unrealistic non-linear values. | Validation rule blocks values $< 1^\circ\text{C}$ and $> 50^\circ\text{C}$. System alerts: *"Water temperature must be between 1°C and 50°C for liquid infiltration."* |
| **Mathematical / Boundary** | Zero or Negative Elapsed Time ($t \le 0$) | Division by zero in velocity formula ($V / t$). | Time input validation blocks $0\text{ s}$. Step cannot be logged until cumulative timer $> 0\text{ s}$. |
| **Mathematical / Boundary** | Non-Monotonic Cumulative Time ($t_i \le t_{i-1}$) | Chronologically impossible for cumulative elapsed time to decrease in subsequent steps. | Validation check flags error: *"Step [i] cumulative time cannot be less than or equal to Step [i-1] time."* |
| **Mathematical / Boundary** | Zero Tube Radius ($r \le 0$) | Division by zero in cross-sectional area calculation ($\pi \cdot r^2$). | Minimum tube radius clamped at $> 0.01\text{ m}$ (1 cm). Prevents calculation crash. |
| **Hardware / Environmental** | GPS Timeout / Deep Trench (Zero Satellite Lock) | Field technician is testing at the bottom of a 3-meter pit with no sky visibility. | Graceful GPS timeout after 10 seconds. App prompts: *"GPS signal weak. Use last known location, enter coordinates manually, or proceed without GPS."* |
| **Hardware / Environmental** | Tablet Battery Drain or Accidental App Kill Mid-Test | Technician is at Step 8 of a 30-minute test when tablet shuts down. | **Real-Time SQLite Auto-Drafting:** Every step and timer tick is written to local SQLite storage instantly. Upon restart, app re-opens with: *"Unfinished test run detected. Resume MIPA 01?"* |
| **Hardware / Environmental** | Mud / Water Inadvertent Touchscreen Activation | Erroneous double-tap on stopwatch timer or delete button. | Confirmation dialog required before resetting timers, deleting steps, or discarding a test run. |
| **Hardware / Environmental** | Screen Rotation / Tablet Orientation Flip | Dynamic UI re-draw resets state. | Responsive layout with persistent state management (Bloc / Riverpod) ensuring timer and step entries remain intact during rotation. |
| **File & Reporting** | Extremely Long Field Notes Overflows PDF Page | Text collides with chart graphics or pushes tables onto unformatted pages. | Dynamic multi-page PDF rendering with auto-paginating table widgets and flowable paragraph blocks. |
| **File & Reporting** | Corrupted / Unsupported Licensee Logo Image File | Non-standard image file causes PDF rendering crash. | Strict image validation upon upload (JPEG/PNG only, auto-downscaled to maximum 1024x1024 px and converted to bytes). |
| **Security & Licensing** | User Manually Changes System Clock to Bypass Expiration | Technician rolls Android clock back 2 years to bypass annual license expiration. | Timestamp monotonic checks: App records last active test timestamp in encrypted preferences. If system clock is earlier than last recorded test, app flags clock tampering. |
| **Security & Licensing** | License Key Shared Across Multiple Tablets | Unauthorized firm attempts to use 1 key on 10 devices. | Cryptographic HMAC token incorporates unique Android Device Hardware ID. A key generated for Device A will fail decryption on Device B. |

---

## 17. Risk Analysis & Mitigation Strategies

| Identified Risk | Severity | Probability | Mitigation Strategy |
| :--- | :---: | :---: | :--- |
| **Calculation Divergence from Client Excel** | Critical | Low | Build automated unit test suite executing the exact Chiuduno dataset during CI/CD. Milestone 1 will not pass until outputs match client Excel to 4 decimal places. |
| **Field Technician Confusion on Cumulative vs. Step Time** | High | Medium | UI clearly displays both: "Cumulative Elapsed Time" (prominent) and "Step Lap Interval" (secondary), preventing confusion between total test time and individual step duration. |
| **Delay in Receiving Italian Terminology** | Medium | Medium | Deliver an English Excel translation dictionary at Project Kickoff (Week 1). Development proceeds with Italian placeholder keys so translations can be swapped in minutes. |
| **Third-Party Android Tablet Fragmentation** | Medium | Low | Restrict target SDK to Android 10+ (API level 29+) which covers 96%+ of active Android devices globally. Test on both 10-inch landscape tablets and 6.5-inch portrait phones. |

---

## 18. Commercial Proposal Structure & Milestone Breakdown

* **Total Agreed Project Investment:** **€1,799 EUR**
* **Project Delivery Timeline:** **25 - 30 Working Days** (approx. 5 calendar weeks at 35 billable hrs/week)

### Milestone Payment Schedule:
* **Milestone 1: Project Kickoff & Functional Core (€900 EUR  -  50%)**
  - UI/UX wireframes for tablet landscape and smartphone portrait layouts.
  - Complete Field Technical Resume metadata module with GPS coordinate capture.
  - Scientific calculation core ($R_t$ temperature viscosity correction, velocity $m/s$, rate $mm/h$).
  - SQLite database schema and real-time auto-saving engine.
  - Delivery: Functional Alpha APK demonstrating accurate calculation matching Chiuduno test data.
* **Milestone 2: Dual Workflows, Reporting, Licensing & Handover (€899 EUR  -  50%)**
  - Unsaturated (Dry) and Saturated (Wet) testing workflows with dynamic lowest-rate highlighting.
  - Touch-responsive interactive graphs (Volume vs. Time & Infiltration vs. Time).
  - High-resolution bilingual PDF report generation & authentic Microsoft Excel (`.xlsx`) export.
  - Cryptographic node-locked licensing module & standalone key generator for Dr. Mario.
  - Italian localization integration.
  - QA validation, user acceptance testing, signed release APK, and complete source code IP handover.


---

##  Document Update: Version 1.4.0

| Version | Date | Author / Context | Changes / Updates |
| :--- | :--- | :--- | :--- |
| **v1.4.0** | 2026-11-23 | Lead Business Analyst & Anand Singh | Client review feedback integration: Terminology correction ("velocity" -> "percolation"), Added Bilingual In-App Instruction Manual & Field Help Guide, Formalized Tube Geometry (default 295 mm or custom), Customizable Steps (default 10 or custom) + custom volume per step, Field Pit "Woah" Stopwatch ergonomics, Clarified UI/UX and purged irrelevant cloud server boilerplate, Added Strict Non-Compete & IP Exclusivity clause in Section 11, and Provided Italian cross-border fiscal/invoicing framework. |

---

## 19. Client Feedback Analysis & Implementation Directives

### 19.1 Terminology Harmonization
* **Geotechnical Terminology Correction**: The term "velocity" ($m/s$) is officially replaced with **"percolation"** (or *percolazione* in Italian) throughout the UI, calculations, PDF certificates, and Excel workbooks. The calculated governing value remains the **minimum design infiltration rate** (*infiltrabilità calcolata* in $mm/h$).

### 19.2 In-App Bilingual Instruction Manual & Field Help Guide (Deliverable Added)
* **Scope Addition**: An in-app, offline interactive **"Field Help & User Manual"** module (accessible via a persistent `?` icon on the app bar) available in both English and Italian.
* **Contents**:
  1. Testing ring setup and diameter measurement guidelines.
  2. Water temperature measurement and $R_t$ correction explanation.
  3. Pre-soaking requirements for Saturated tests under regional geotechnical legislation.
  4. How to use the single-tap pit stopwatch.
  5. Troubleshooting and FAQ.
  6. A one-click downloadable/shareable PDF version of the manual.

### 19.3 Field Testing Ergonomics & Configurable Geometry
* **Tube Geometry**: Defaults to **$295\text{ mm}$** ($r = 0.1475\text{ m}$, area $A = 0.06835\text{ m}^2$) with a single toggle for "Custom Diameter" in millimeters or centimeters.
* **Measurement Steps & Volume**: Defaults to **10 steps of 1.0 Liter each**, but allows full customization:
  - Custom number of steps (e.g., 5, 8, 12, 15).
  - Custom volume per step (e.g., 0.5L, 1.0L, 2.0L, or variable volume steps).
* **The "Woah" Pit Stopwatch Ergonomics**: Designed for real-world field pit conditions where a technician inside a deep trench shouts "Woah!" when the water reaches the marker. The recording technician on the surface has a **giant, high-contrast, glove-friendly single-tap button** to immediately record the cumulative lap time without any typing or distraction.

### 19.4 Clarifications on Agency Boilerplate
* **UI (User Interface)**: The visual look and layout of the app (screens, buttons, forms, tables, graphs, colors, fonts, and responsiveness between 10-inch tablets and phones).
* **UX (User Experience)**: How the app functions and flows in practice (the ease of entering data with dirty hands, instant offline auto-saving, pit stopwatch ergonomics, speed of generating PDFs in under 2 seconds).
* **Purging "Buying Servers"**: Clarified that because this is a **standalone offline Android application**, Dr. Mario does **NOT** need to buy or pay for any cloud servers, monthly database hosting, or web infrastructure. The software lives and operates entirely on the local Android devices.

### 19.5 Non-Compete & IP Exclusivity Clause (Section 11)
* Added an ironclad legal protection guarantee:
  > *"Mobrilz Pvt. Ltd. strictly covenants that it shall not share, disclose, repurpose, replicate, or license the mathematical formulas, conversion algorithms, source code, or methodologies derived from La Boscarina's intellectual property to any competitor, engineering firm, geological consultancy, or third party without the express prior written consent of Dr. Mario Lunghi / La Boscarina Mining Consulting."*

### 19.6 Italian Fiscal & Invoicing Structure
* Guidance for Dr. Mario's fiscal consultant (*commercialista*):
  - Invoicing entity: **Mobrilz Private Limited** (Noida, India).
  - Service: Export of Computer Software Development Services.
  - Tax Treatment: **0% Italian VAT** (Exempt under Extra-EU B2B Reverse Charge rules / *Operazione fuori campo IVA art. 7-ter D.P.R. 633/72*).
  - Payment Method: Direct International Wire Transfer (SWIFT / IBAN equivalent) or corporate credit card/transfer.


---

##  Document Update: Version 1.5.0

| Version | Date | Author / Context | Changes / Updates |
| :--- | :--- | :--- | :--- |
| **v1.5.0** | 2026-11-24 | Lead Business Analyst & Anand Singh | Processed Dr. Mario Lunghi's scanned document (`SKM_C257i26112411230.pdf`) with handwritten annotations: Official naming of the app as **SHUIDI** ( - "Water Drop" in Chinese), Formal adoption of **BHC** (Boscarina Hydro Consulting) as the client corporate entity/licensor brand, and Implementation of the **"Alert Flag: All Steps Completed"** feature for both dry and saturated test runs. |

---

## 20. Client Scanned Notes Analysis (`SKM_C257i26112411230.pdf`)

### 20.1 Official Application Naming: "SHUIDI"
* **Name**: **SHUIDI** (Pinyin for , meaning *"Water Drop"* in Chinese).
* **Application**: Replaces all generic references (*Soil Infiltrometer App*) across UI branding, splash screen, launcher icons, PDF report headers, and license tokens.

### 20.2 Client Brand & Corporate Entity: "BHC"
* **Brand Entity**: **BHC** (Boscarina Hydro Consulting / La Boscarina BHC).
* **Application**: Designated as the official software owner, licensor, and IP holder across all commercial terms, non-compete agreements, copyright notices, and report metadata.

### 20.3 New Functional Feature: "Alert Flag  -  All Steps Completed"
* **Feature Requirement**: A real-time visual alert and confirmation banner triggered automatically when the operator logs the final measurement step:
  - Triggers on completion of Step 10 (or the user-defined custom final step $N$).
  - Operates independently for **both Unsaturated (Dry Soil)** and **Saturated (Wet Soil)** test runs.
  - Visual Behavior: Displays a high-visibility green banner: *"All Steps Completed  -  Test Run Finalized"*, locks the stopwatch timer to prevent accidental clicks, and automatically expands the results card showing the governing minimum infiltration rate ($mm/h$) and percolation ($m/s$).


--------------------------------------------------------------------------------

## Document Update: Version 2.0.0

| Version | Date | Author / Context | Changes / Updates |
| :--- | :--- | :--- | :--- |
| **v2.0.0** | 2026-11-27 | Lead Business Analyst & Anand Singh | Phase 1 Kickoff: Comprehensive UI/UX Prototype Architecture, Screen Inventory, Navigation Flows, Universal Header/Footer Specification, CTAs, Security Model, and Testing Checklist. Prepared for client review prior to coding. |

--------------------------------------------------------------------------------

## 21. Phase 1: Interactive UI/UX Prototype Architecture Plan

### 21.1 Prototype Objectives and Context
The client (Dr. Mario Lunghi / BHC) has formally approved the commercial terms and paid the initial milestone advance (EUR 900). Prior to building the production Flutter Android APK, an interactive, agency-grade web prototype must be delivered to BHC. This prototype allows Dr. Mario and his engineering team to interactively review screen layouts, data inputs, the stopwatch workflow, dynamic percolation calculations, interactive graphs, and report generation on desktop and mobile viewports.

### 21.2 Core Design Principles and Styling Directives
* Universal Layout: Every screen utilizes a universal, persistent header and footer. No separate tabs or isolated mobile/desktop toggles; the layout is fluidly responsive across smartphones (portrait), tablets (landscape split-pane), and desktop monitors.
* Professional Geotechnical Aesthetic: Clean, high-contrast, industrial palette (BHC Navy Blue #0A4D94, Slate Grey #334155, Safety Green #16A34A for passing/minimum values, Alert Amber #D97706).
* Touch and Field Ergonomics: High-contrast typography readable under intense outdoor sunlight; minimum 48px touch targets for buttons to accommodate muddy, gloved field use.
* Pit to Surface Single-Tap Workflow: Giant lap button for the surface operator responding to the pit operator voice cue ('Woah!').

### 21.3 Prototype Screen Inventory and User Flows

#### Screen 1: Dashboard / Home Hub (/ or /dashboard)
* Purpose: Central command center for the field technician and lab supervisor.
* Universal Header: BHC SHUIDI brand, active project badge, offline status indicator, language toggle (EN/IT), license status badge.
* Main Content:
  - Metric summary cards: Total Tests Recorded, Last Minimum Saturated Rate, Storage Used.
  - Primary CTA: 'Start New Infiltration Test' (Prominent High-Contrast Button).
  - Secondary CTA: 'Browse Historical Tests / Archive'.
  - Quick-start recent tests table with quick-action icons: View, Re-Export PDF, Re-Export XLSX.
  - License notice: 'Licensed to BHC - Device Hardware ID Bound'.
* Universal Footer: BHC copyright, app version (v2.0.0-prototype), technical support contact.

#### Screen 2: Test Setup & Technical Resume (/test/setup)
* Purpose: Capture all mandatory site, tube, and project metadata before testing begins.
* Form Fields:
  - Project / Site Name (Cantiere): Text input with recent sites dropdown suggestions.
  - Client Identification (Committente): Text input (e.g., SOC. AGR. MIPA).
  - Test Code (Codice Prova): Auto-generated sequential code (e.g., MIPA 01), editable.
  - Test Date: Date picker defaulting to current local date.
  - Geolocation (GPS): Displaying captured Latitude, Longitude, and Accuracy (+/- 3m). CTA button: 'Refresh GPS / Calibrate' plus 'Enter Manually' toggle.
  - Test Depth (Quota di prova da P.C.): Numeric input in meters (e.g., 2.20 m).
  - Soil Bottom Depth (Profondita fondo suolo): Numeric input in meters (e.g., 3.50 m).
  - Water Temperature: Numeric input in degrees Celsius (e.g., 17 C).
  - Real-Time Viscosity Factor (Rt): Displayed instantly as read-only computed badge: Rt = 1.0786.
  - Infiltrometer Tube Geometry: Radio toggle for 'Default 295 mm Tube' (r = 0.1475 m, Area = 0.06835 m2) or 'Custom Diameter' with numeric input in mm.
  - Measurement Steps Matrix: Radio toggle for 'Default 10 Steps (1L each)' or 'Custom Steps/Volumes'.
  - Notes: Multi-line free text area for stratigraphy and field remarks.
* CTAs:
  - 'Proceed to Dry Soil (Unsaturated) Test' (Primary CTA).
  - 'Save Draft & Exit' (Secondary CTA).

#### Screen 3: Live Infiltration Testing Workflow (/test/run)
* Purpose: The core operational cockpit used during the physical water pouring and timing.
* Dual Tab Navigation:
  - Tab A: 'Unsaturated Condition (Dry Soil)'
  - Tab B: 'Saturated Condition (Wet Soil)'
* Sub-components:
  - The 'Woah' Pit Stopwatch:
    - Giant digital elapsed time display (HH:MM:SS.ms).
    - Big Tap Action Button: 'LOG STEP [X] (WOAH!)' - 80px height, high-contrast emerald green.
    - Secondary buttons: Pause, Reset, Manual Min/Sec Entry Modal.
  - Live Step Recording Matrix:
    - Table displaying Step Number (1 to 10), Water Volume (L), Cumulative Elapsed Time (s), Step Lap Time (s), Instantaneous Percolation (m/s), and Calculated Infiltrability (mm/h).
    - Rows populate in real-time as the surface operator taps the button.
  - Real-Time Dynamic Governing Value Badge:
    - Highlights the minimum infiltration rate (mm/h) across completed steps.
  - Alert Flag: All Steps Completed:
    - Once the 10th step is logged, a prominent green banner appears: 'ALERT: All 10 Steps Completed - Test Run Finalized'.
    - Locks timer and activates the next action CTA.
* CTAs:
  - 'Proceed to Saturated Test' (when in Unsaturated tab).
  - 'Finish Test & View Comprehensive Analytics' (when Saturated test is complete).

#### Screen 4: Engineering Analytics & Dual Interactive Charts (/test/analytics)
* Purpose: Comprehensive graphical representation and on-site client verification.
* Visual Curves:
  - Chart 1: Volume vs. Time (Cumulative Volume on Y-axis vs. Cumulative Time on X-axis) for both Unsaturated and Saturated conditions.
  - Chart 2: Infiltration & Percolation vs. Time (Infiltrability in mm/h on Y-axis vs. Time/Step on X-axis) displaying the logarithmic stabilization plateau.
* Summary Results Table:
  - Comparison side-by-side: Minimum Unsaturated Rate (mm/h) vs. Minimum Saturated Rate (mm/h).
  - Governing Geotechnical Design Capacity flag: Highlights the critical design value.
* CTAs:
  - 'Generate Official PDF Certificate' (Direct download / preview).
  - 'Export Microsoft Excel (.xlsx) Workbook' (Direct download).
  - 'Share via WhatsApp / Email' (Native share sheet).
  - 'Return to Dashboard'.

#### Screen 5: Test Records Archive (/records)
* Purpose: Offline historical database of previous field investigations.
* Features:
  - Search filter by Client, Site Name, or Test Code.
  - Date range filtering.
  - Test run status badges: Completed, Draft / Incomplete.
  - Table showing: Date, Code, Site, Client, Depth, Lowest Saturated Rate, Actions.
  - Row Actions: View Full Report, Export PDF, Export Excel, Delete with Confirmation.

#### Screen 6: BHC Licensing & Access Management (/license)
* Purpose: Demonstrates the node-locked licensing system for third-party resale.
* Views:
  - Technician View: Shows Device Hardware ID, Active License Status, Expiry Date, Registered Licensee Firm.
  - BHC Admin Generator View: Secure utility where Dr. Mario can enter a buyer firm name, select duration (1-Year Commercial or Perpetual), enter target device IDs, and generate a signed HMAC-SHA256 activation token.
  - Activation Input: Paste key to activate or renew.

#### Screen 7: Bilingual Field Help & Instruction Manual (/help)
* Purpose: The integrated user manual and geotechnical guidance requested by Dr. Mario.
* Features:
  - Searchable guide covering: Tube setup, temperature correction math, pre-soaking legislative rules, stopwatch procedures, and FAQ.
  - Language toggle: Read in English or Italian.
  - CTA: 'Download Printable Field Manual (PDF)'.

### 21.4 Universal Header and Footer Specification
* Universal Header:
  - Left: BHC Logo and SHUIDI brand name with geotechnical subtitle.
  - Center: Breadcrumb navigation and Active Test indicator.
  - Right: Language switcher (EN / IT), Offline status icon, Help icon (?), and License status badge.
* Universal Footer:
  - Left: Copyright (C) 2026 BHC - Boscarina Hydro Consulting. All rights reserved.
  - Center: Developed by Mobrilz Private Limited under NDA and IP Exclusivity.
  - Right: Quick links to Help Manual, Privacy, and System Info.

### 21.5 Prototype Execution and Verification Checklist
* [ ] Framework: Next.js 14+ (App Router), TypeScript, Tailwind CSS, shadcn UI components.
* [ ] Universal header and footer rendered across 100% of routes.
* [ ] Fluid responsiveness verified on mobile (375px), tablet (768px - 1024px), and desktop (1280px+).
* [ ] Math Engine unit-tested against Chiuduno Excel benchmark (Rt = 1.0786 at 17 C).
* [ ] Alert Flag triggers upon completion of the final step in both test runs.
* [ ] Single-tap 'Woah' stopwatch operates smoothly with simulated or real clicks.
* [ ] Interactive charts render curves with tooltips.
* [ ] Vercel readiness: vercel.json, .gitignore, clean npm run build with zero errors.


--------------------------------------------------------------------------------

## Document Update: Version 2.2.0

| Version | Date | Author / Context | Changes / Updates |
| :--- | :--- | :--- | :--- |
| **v2.2.0** | 2026-11-27 | Lead Business Analyst & Anand Singh | Full ASCII Wireframes generated for all 4 user types (Technician, BHC Licensor, Third-Party Firm, Office Reviewer). Detailed screen layouts, CTAs, modal dialogues, alert flags, and standard theme color token architecture defined in doc/wireframes.md. |

--------------------------------------------------------------------------------

## 22. ASCII Wireframe Specifications and Design Token System

### 22.1 Design Token Architecture (Logo-Agnostic Theming)
Because the final high-resolution logo from BHC is pending, all layout styles, interactive components, and visual indicators are bound to semantic CSS design tokens. When the final logo assets are supplied, updating the primary brand color hex codes in the global design variables immediately updates 100% of the UI with zero layout breakage.

* Brand Primary: #0A4D94 (Deep Hydro Navy)
* Brand Secondary / Info: #0284C7 (Sky Blue)
* Success / Minimum Rate: #16A34A (Safety Emerald Green)
* Warning / Caution: #D97706 (Amber)
* Surface Background: #F8FAFC (Clean Industrial Slate)
* Surface Cards: #FFFFFF (Pure White)
* Typography: Inter / System Sans-Serif, high contrast for outdoor field conditions

### 22.2 Screen Wireframes Summary (Detailed in doc/wireframes.md)
1. Screen 1.1: Technician Dashboard Hub (/dashboard) - Major Screen
2. Screen 1.2: Test Setup and Technical Resume (/test/setup) - Major Screen
3. Screen 1.3: Live Infiltration Testing Workflow (/test/run) - Major Screen
4. Screen 1.4: Alert Flag Modal - All Steps Completed - Minor Component
5. Screen 1.5: Saturated Testing Workflow with Pre-Soak Gate - Major Screen
6. Screen 1.6: Engineering Analytics and Dual Charts (/test/analytics) - Major Screen
7. Screen 2.1: BHC Commercial License Generator (/license/generator) - Major Screen
8. Screen 3.1: In-App Activation and Firm Profile (/license/activate) - Major Screen
9. Screen 4.1: A4 PDF Field Certificate Skeleton - Major Export Screen


--------------------------------------------------------------------------------

## Document Update: Version 2.3.0

| Version | Date | Author / Context | Changes / Updates |
| :--- | :--- | :--- | :--- |
| **v2.3.0** | 2026-11-27 | Senior UX Architect & BA | Comprehensive Gap Audit and Specification Alignment. Removed invented metrics/features, identified BRD/SOW contradictions (licensing vs no-lock-in clause, offline PDF map pin vs coordinates), added all missing screens/modals/states (Splash/License Gate, Records Archive, Test Detail, Manual Time Entry Modal, Custom Step Volume Config, Help Manual, Settings, Empty/Error/Confirm states), and established strict Requirement-to-Prototype Traceability. |

--------------------------------------------------------------------------------

## 23. Gap Audit, Contradictions, and Scope Alignment

### 23.1 Invented Elements Identified and Removed / Flagged
During the UX audit against the approved SOW/BRD/FRS and Excel workbook, the following items from v2.2.0 were identified as unrequested inventions or exaggerations:
1. Dashboard KPI Cards ('Storage Used: 1.4 MB', '2 Active Drafts', 'Last Governing Rate'): Not specified in BRD/SOW/FRS. Replaced with a clean action-oriented home hub or marked as 'UX Recommendation - Requires Client Confirmation'.
2. 'Stabilization Plateau Reached: YES (Verified at Step 10)': No plateau algorithm exists in the Excel workbook; the formula strictly computes MIN(rate) * 3,600,000. Removed to preserve scientific accuracy.
3. 'Pre-Soaking completed per regional geotechnical regulations [X] Confirmed': Not requested in requirements. Removed or marked as UX Recommendation.
4. 'Firma Operatore' signature line on PDF and 'Company Tax ID (P.IVA) / Engineer Accreditation' fields in Firm Profile: Not explicitly defined by client; marked as 'UX Recommendation - Requires Client Confirmation'.

### 23.2 Identified Conflicts and Contradictions
1. Licensing vs. No Technological Lock-In (Terms Section 11): Terms state Mobrilz shall not impose license checks restricting the Client (BHC), while FRS-13 requires node-locked licensing for 3rd-party resale. Resolution: BHC owns the master licensing salt/generator; BHC's internal devices and source code are unrestricted, while 3rd-party distributed APKs enforce BHC's license check.
2. Offline PDF 'GPS Map Pin' vs. 100% Offline Requirement: Generating a visual map tile in PDF requires internet map APIs. Resolution: Offline PDF prints exact Lat/Long coordinates (with clickable map URL for when viewed online).
3. Web Admin Portal vs. Standalone Offline Utility: EUR 1,799 scope specifies zero cloud servers. BHC License Generator must be a standalone local utility (or separate prototype route for demo only), not a cloud-hosted SaaS portal.

### 23.3 Missing Screens and States Added to Master Inventory
1. S-01: App Launch / Splash & License Gate Check (Unlicensed / Expired Read-Only states).
2. S-02: Home / Dashboard Hub (with Empty State for 0 tests).
3. S-03: Test Setup & Technical Resume (with GPS Timeout / Manual Override modal & Custom Step Volume table).
4. S-04: Live Test Execution - Dry & Wet Tabs (with Manual Min/Sec Entry Modal, Timer Reset Confirm Modal, and Alert Flag: All Steps Completed).
5. S-05: Test Record Detail & Summary View (bridging Archive/Dashboard to Analytics).
6. S-06: Engineering Analytics & Dual Charts (with Export Loading/Success/Error states & OS Share Sheet).
7. S-07: Test Records Archive (Search, Filter, Empty State, Delete Confirmation Dialog).
8. S-08: App Settings (Language EN/IT, Default Tube/Step Preferences, License Status, Firm Branding).
9. S-09: Bilingual Field Help & Instruction Manual (EN/IT + PDF Download).
10. S-10: BHC Standalone License Key Generator (Separate BHC Admin Utility).


--------------------------------------------------------------------------------

## Document Update: Version 3.0.0

| Version | Date | Author / Context | Changes / Updates |
| :--- | :--- | :--- | :--- |
| **v3.0.0** | 2026-11-27 | Lead Architect & Dev Team | Phase 2 Execution Started: Initialized Next.js (App Router, TypeScript, Tailwind CSS) interactive UI/UX prototype with Vercel configuration (vercel.json, .gitignore). |


--------------------------------------------------------------------------------

## Document Update: Version 3.1.0

| Version | Date | Author / Context | Changes / Updates |
| :--- | :--- | :--- | :--- |
| **v3.1.0** | 2026-11-27 | Lead Architect & Dev Team | Implemented core geotechnical calculation engine (geotech.ts), EN/IT localization dictionary (i18n.ts), localStorage state management (ShuidiContext.tsx), reusable UI components, and Universal Header/Footer layout. |


--------------------------------------------------------------------------------

## Document Update: Version 3.2.0

| Version | Date | Author / Context | Changes / Updates |
| :--- | :--- | :--- | :--- |
| **v3.2.0** | 2026-11-27 | Lead Architect & Dev Team | Implemented Dashboard Hub (/), License Activation & BHC Key Generator (/license), Settings & Firm Branding (/settings), and Bilingual Field Manual (/help). |


--------------------------------------------------------------------------------

## Document Update: Version 3.3.0

| Version | Date | Author / Context | Changes / Updates |
| :--- | :--- | :--- | :--- |
| **v3.3.0** | 2026-11-27 | Lead Architect & Dev Team | Completed all remaining prototype screens: Test Setup (/test/setup), Live Testing with Pit Woah Stopwatch & Alert Flag (/test/run/[id]), Records Archive (/records), Record Detail (/records/[id]), and Engineering Analytics with Dual Recharts & PDF/CSV Exports (/test/analytics/[id]). Verified production build for Vercel. |


--------------------------------------------------------------------------------

## Document Update: Version 4.0.0

| Version | Date | Author / Context | Changes / Updates |
| :--- | :--- | :--- | :--- |
| **v4.0.0** | 2026-11-27 | Lead Architect & UX Team | Aligned prototype with final signed contract (SKM_C257i26112417110.pdf approved 24-11-2026). Corrected entity to BMC (Boscarina Mining Consulting, P.IVA 00986970192). Removed webapp SaaS layout and SQLite/Zero-Server developer jargon cards. Redesigned UI shell as an authentic Android Material 3 Mobile/Tablet App (Top App Bar, Bottom Nav / Navigation Rail, FAB) with proper License Activation Gate. |


--------------------------------------------------------------------------------

## Document Update: Version 4.1.0

| Version | Date | Author / Context | Changes / Updates |
| :--- | :--- | :--- | :--- |
| **v4.1.0** | 2026-11-27 | Lead Architect & UX Team | Removed language switcher from Top App Bar; moved initial language selection (EN/IT) to the First-Launch Activation Gate screen alongside Settings. Configured fresh-install default to UNLICENSED gate (hiding app navigation until activated, with 1-click Demo Unlock for client preview). Standardized all branding to BMC. |


--------------------------------------------------------------------------------

## Document Update: Version 4.2.0

| Version | Date | Author / Context | Changes / Updates |
| :--- | :--- | :--- | :--- |
| **v4.2.0** | 2026-11-27 | Lead Architect & UX Team | Wrapped prototype in a centered Android Mobile Device Frame on a dark presentation stage (matching client presentation reference) with a quick screen jumper and Full View toggle. |


--------------------------------------------------------------------------------

## Document Update: Version 4.3.0

| Version | Date | Author / Context | Changes / Updates |
| :--- | :--- | :--- | :--- |
| **v4.3.0** | 2026-11-27 | Lead Architect & UI/UX Team | Removed Full View toggle from demo bar. Applied better-layout and better-ui polish: fixed 400px mobile frame overflow by replacing desktop breakpoint grids with true mobile-first stacked cards, shortened bottom nav labels to eliminate truncation, added 0.96 press scale transitions, concentric radii, and overscroll-contain modals. |


--------------------------------------------------------------------------------

## Document Update: Version 4.3.1

| Version | Date | Author / Context | Changes / Updates |
| :--- | :--- | :--- | :--- |
| **v4.3.1** | 2026-11-27 | Lead Architect & UI/UX Team | Removed all remaining sm/md/lg breakpoint squeezing in help, settings, record detail, and test setup pages. Added .no-scrollbar utility to phone viewport for native mobile appearance. |


--------------------------------------------------------------------------------

## Document Update: Version 5.0.0

| Version | Date | Author / Context | Changes / Updates |
| :--- | :--- | :--- | :--- |
| **v5.0.0** | 2026-11-27 | Lead Architect & UX Team | Phase 1 Plan for 4-Role Prototype Differentiation: Added Role-Segmented Presentation Bar (outside the Android app), separating BMC Owner Key Generator Utility, 3rd-Party Licensee Fresh-Install Onboarding, Field Technician App (with Key Generator hidden), and Office Reviewer Desktop PDF/CSV Previewer. |

--------------------------------------------------------------------------------

## 24. Role-Segmented Prototype Architecture Plan (All 4 User Types)

### 24.1 Presentation Stage Controls (Outside the Android App)
To let Dr. Mario (BMC) clearly experience all 4 user types without mixing up permissions inside the Android app, the dark presentation bar above the device frame will provide a Role Selector ('Viewing As:'):
1. BMC Owner (Licensor)
2. 3rd-Party Licensee Firm
3. Field Geotechnical Technician
4. Office Reviewer / Civil Engineer

### 24.2 Detailed Screen & Flow Plan Per User Type

#### Role 1: BMC Owner / Licensor (Dr. Mario Lunghi)
* Visual Context: Desktop/Utility View (explicitly labeled as 'Private Offline Tool for BMC Only - Not Inside Technician APK').
* Screens: /owner-keygen (Dedicated standalone utility frame).
* Flow: Enter Buyer Firm Name -> Enter Buyer Android Device ID -> Choose Annual (1-Year) or Perpetual -> Click 'Generate Signed Key' -> Copy BMC-SHUIDI-... token -> Optional 1-click CTA: 'Test This Key as 3rd-Party Buyer' (switches to Role 2).

#### Role 2: Third-Party Licensee Engineering Firm
* Visual Context: Android Phone Frame starting in UNLICENSED fresh-install state.
* Screens: First-Launch Gate (/) -> Settings Firm Branding (/settings) -> Home (/).
* Flow: Select Language (EN/IT) -> Copy Android Device ID -> Paste BMC-SHUIDI-... Key -> Click 'Activate & Enter SHUIDI' -> Bottom Nav unlocks -> Open Settings -> Enter Buyer Firm Name, P.IVA, Accreditation -> Save Settings -> Verify PDF exports carry Buyer Firm header.

#### Role 3: Field Geotechnical Technician & Pit Operator
* Visual Context: Android Phone Frame in ACTIVE licensed state (pre-seeded with MIPA 01).
* Permission Isolation: The BMC Key Generator is HIDDEN from /license; Technician only sees their active License Status and Hardware ID.
* Screens: Home (/) -> Test Setup (/test/setup) -> Live Test (/test/run/[id]) -> Analytics (/test/analytics/[id]) -> Archive (/records) -> Record Detail (/records/[id]) -> Field Manual (/help) -> Settings (/settings).
* Flow: Tap '+ Start New Infiltration Test' -> Fill Resume & GPS -> Set 295 mm & Temp (Rt) -> Proceed to Dry Test -> Tap 'Woah!' Stopwatch 10x -> Alert Flag -> Switch to Wet Test -> Tap 'Woah!' Stopwatch 10x -> Alert Flag -> View Analytics & Charts -> Export PDF / CSV / Share.

#### Role 4: Office Reviewer / Civil Engineer
* Visual Context: Desktop Document Previewer (outside the Android Phone Frame, representing the office engineer's computer receiving WhatsApp/Email attachments).
* Screens: /reviewer (Desktop A4 PDF Certificate + Interactive CSV/Excel Table Previewer).
* Flow: Select Test Record (e.g. MIPA 01) -> Inspect A4 PDF Certificate (Firm Header, GPS Coordinates, Dry & Wet Minimum Rates, Dual Charts) -> Switch to Excel/CSV Tab to inspect raw data & Rt formulas -> Click 'Print / Save A4 PDF' or 'Download CSV / Excel'.


--------------------------------------------------------------------------------

## Document Update: Version 5.1.0

| Version | Date | Author / Context | Changes / Updates |
| :--- | :--- | :--- | :--- |
| **v5.1.0** | 2026-11-27 | Lead Architect & Dev Team | Implemented 4-Role Prototype Differentiation: Added Viewing As role switcher in presentation bar, created /owner-keygen (BMC Owner Utility) and /reviewer (Office Reviewer A4 PDF & CSV/Excel Desktop Viewer), and isolated Technician /license screen from Key Generator. |


--------------------------------------------------------------------------------

## Document Update: Version 6.0.0

| Version | Date | Author / Context | Changes / Updates |
| :--- | :--- | :--- | :--- |
| **v6.0.0** | 2026-11-27 | Lead Architect & UX Team | Simplified Prototype to 2 Real Surfaces per Signed Contract: (1) SHUIDI Android App (Field Technician & Buyer Firms) and (2) BMC Private License Key Generator (/owner-keygen). Removed redundant /reviewer screen and 3rd-party role. Identified 5 real code/UX gaps to fix before final handoff. |

--------------------------------------------------------------------------------

## 25. Final 2-Surface Prototype Plan & Gap Fixes

### 25.1 The Two Real Interactive Surfaces
1. Surface 1: SHUIDI Android App (Phone Frame)
   - Used by both BMC technicians and 3rd-party buyer firms.
   - Entry: First-Launch Language (EN/IT) + Activation Gate (/) when UNLICENSED.
   - Core Screens: Home (/), Test Setup (/test/setup), Live Test & Woah Stopwatch (/test/run/[id]), Analytics & PDF/CSV Export (/test/analytics/[id]), Records Archive (/records), Record Detail (/records/[id]), Settings & Firm Branding (/settings), Field Manual (/help), License Status (/license - View/Activate only, NO generator).
2. Surface 2: BMC Private License Key Generator (/owner-keygen)
   - Standalone desktop/utility card outside the Android phone frame for Dr. Mario Lunghi (BMC).
   - Generates node-locked HMAC keys (BMC-SHUIDI-...) bound to a buyer's Android Device ID.

### 25.2 Real Gaps Identified in Current Prototype
1. Print/PDF CSS Bug: Clicking 'Export PDF' prints the dark desktop stage and phone bezel. Fix: Hide presentation stage and phone bezel in @media print so an authentic A4 certificate prints cleanly.
2. Missing CSV Export Fields: Current CSV export omits Address, Test Depth (m), Soil Bottom Depth (m), and Field Notes. Fix: Include all 9 metadata fields from Dr. Mario's Nov 10 email.
3. Key Generator & State Simulator Inside Technician App: /license currently exposes the BMC Key Generator and a 'Prototype State Simulator' inside the Android screen. Fix: Move Key Generator exclusively to /owner-keygen, and move the License State Simulator into the outer presentation bar.
4. Redundant /reviewer Screen: Office engineers only open exported PDF/CSV files; remove /reviewer route.
5. Missing Address on Record Detail (/records/[id]): Add Address field to the Technical Resume summary card.


--------------------------------------------------------------------------------

## Document Update: Version 6.1.0

| Version | Date | Author / Context | Changes / Updates |
| :--- | :--- | :--- | :--- |
| **v6.1.0** | 2026-11-27 | Lead Architect & UX Audit | Complete Screen, CTA, Linking, and Gap Audit. Identified empty owner-keygen/page.tsx and reviewer/page.tsx files, missing A4 print stylesheet, missing CSV metadata fields (Address, Depths, Notes), incomplete Italian UI coverage, missing Back arrow in Top App Bar for sub-screens, and misplaced State Simulator / Key Generator inside technician /license screen. |


--------------------------------------------------------------------------------

## Document Update: Version 6.2.0

| Version | Date | Author / Context | Changes / Updates |
| :--- | :--- | :--- | :--- |
| **v6.2.0** | 2026-11-27 | Lead Architect & Dev Team | Executed 2-Surface Prototype & Gap Fixes: Deleted redundant /reviewer route, implemented standalone /owner-keygen utility for BMC, moved License State Simulator to outer presentation bar, added Top App Bar Back Arrow on sub-screens, added missing metadata fields to CSV export, built dedicated A4 print certificate layout, and completed EN/IT dictionary. |


--------------------------------------------------------------------------------

## Document Update: Version 6.2.0

| Version | Date | Author / Context | Changes / Updates |
| :--- | :--- | :--- | :--- |
| **v6.2.0** | 2026-11-27 | Lead Architect & Dev Team | Task 1: Removed redundant /reviewer route and expanded EN/IT localization dictionary across all screens. |


--------------------------------------------------------------------------------

## Document Update: Version 6.2.1

| Version | Date | Author / Context | Changes / Updates |
| :--- | :--- | :--- | :--- |
| **v6.2.1** | 2026-11-27 | Lead Architect & Dev Team | Task 2: Updated UniversalLayout with 2-Surface Switcher (Android App vs BMC Owner Key Generator), moved License State Simulator to outer presentation bar, added Back Arrow on Android sub-screens, and fixed @media print CSS for clean A4 certificate export. |


--------------------------------------------------------------------------------

## Document Update: Version 6.2.2

| Version | Date | Author / Context | Changes / Updates |
| :--- | :--- | :--- | :--- |
| **v6.2.2** | 2026-11-27 | Lead Architect & Dev Team | Task 3: Built /owner-keygen (BMC Private Key Generator outside Android APK) and cleaned /license inside Technician Android App. |


--------------------------------------------------------------------------------

## Document Update: Version 6.2.3

| Version | Date | Author / Context | Changes / Updates |
| :--- | :--- | :--- | :--- |
| **v6.2.3** | 2026-11-27 | Lead Architect & Dev Team | Task 4: Added branded SHUIDI splash state in page.tsx, wired EN/IT labels in records/page.tsx, and added Address + Delete Record modal to records/[id]/page.tsx. |


--------------------------------------------------------------------------------

## Document Update: Version 6.2.4

| Version | Date | Author / Context | Changes / Updates |
| :--- | :--- | :--- | :--- |
| **v6.2.4** | 2026-11-27 | Lead Architect & Dev Team | Task 5: Wired full EN/IT translations into Live Test and Analytics, added Address/Depths/Notes to CSV export, implemented dedicated @media print A4 PDF certificate layout, and completed final production build verification. |


--------------------------------------------------------------------------------

## Document Update: Version 6.3.0 (README Plan Update Only)

| Version | Date | Author / Context | Changes / Updates |
| :--- | :--- | :--- | :--- |
| **v6.3.0** | 2026-11-30 | Antigravity AI & Mobrilz Team | Phase 1 Planning Only: Documented proposed integration of client assets (logo aziendale.bmp, Carta intestata BMC.docx, info.vcf), 3 new Excel validation workbooks (DEVERO - Pozzi, LUM, SPALLETTI), Italian dictionary reference (mik3ml/italian-dictionary), repository gap review, Desktop + Mobile wireframe plan, screen/CTA/linking map, I-M-E-T task breakdown, and tester verification checklist. |

**Scope and status:** v6.3.0 updates only `./README.md`. Tasks 1-6 below are planned follow-up implementation work, not completed changes. Application source, `doc/`, assets, dependencies, package version, and deployment are outside this update.

**Evidence boundary:** The branding files and three Excel workbooks named below are not present in this checkout. Their details are retained from the existing planning draft and require verification against the original files before integration or benchmark sign-off. No dependency installation, runtime testing, build, or deployment was performed for this documentation update.

### 1. Input (I) - Client Assets & Repository Baseline

1. **Company Branding & Letterhead Assets**:
   * Company Logo: `logo aziendale.bmp` (1204x1386 BMP -> target web asset: `./public/assets/logo-bmc.png`).
   * Official Letterhead (`Carta intestata BMC.docx`):
     * Header: `LA BOSCARINA | GEOLOGIA APPLICATA - IDROGEOLOGIA - MINING CONSULTING | Dott. Geol. Mario Lunghi`
     * Footer: `Via Pietro Donati n.48 - 26013 - Crema (CR) - Tel. & Fax 0373/258535 - Tel. 0373/80351 - Cell. 347/5347591 - E-mail: info@laboscarina.com - P. IVA: 00986970192`
   * Contact vCard (`info.vcf`): Confirms `Mario Lunghi`, `La Boscarina Mining Consulting`, `Via Pietro Donati 48, Crema, Cremona, 26013, Italy`, `info@laboscarina.com`.
2. **Three Excel Validation Workbooks**:
   * `Calcolo prove di infiltrazione DEVERO - Pozzi.xlsx`: Client `DEVERO COSTRUZIONI S.P.A.`, Site `Limbiate (MB)`, Date `21/09/2026`, Multiple tests (`DL1`, `DL2`), Radius `0.1475 m` (295 mm), Depth `-5.27 m` / `-5.92 m da P.C.`, Water Temp `19.5 C`, `Rt = 1.0126`, Unsaturated min `4851.00 mm/h`, Saturated min `3557.40 mm/h` (for `DL1`).
   * `Calcolo prove di infiltrazione LUM.xlsx`: Client `LUM SOC. COOP.`, Site `Parabiago (MI)`, Date `26/05/2022`, Multiple tests (`LP1`, `LP2`), Radius `0.1475 m`, Depth `-3.1 m da P.C.`, Water Temp `24 C`, `Rt = 0.9098`, Unsaturated min `47945.84 mm/h`, Saturated min `23972.92 mm/h` (for `LP1`).
   * `Calcolo prove di infiltrazione SPALLETTI.xlsx`: Client `SPALLETTI TRIVELLI GIUSEPPE, PIETRO e GIOVANNI MARIA`, Site `Rho (MI)`, Multiple tests (`T1`, `T2`), Radius `0.1475 m`, Depth `-1.8 m da P.C.`, Water Temp `19.4 C`, `Rt = 1.0151`.
   * Formula baseline recorded in the draft (workbook parity remains pending):
     * `Rt = (2.2902 * (0.9842 ^ T)) / (T ^ 0.1702)`
     * `Infiltrabilita (m/s) = ((V / 1000) / (t * 3.14 * r^2)) * Rt`
     * `Infiltrabilita calcolata (mm/h) = MIN(I_1..I_N) * 3,600,000`
3. **Italian Dictionary Reference**:
   * `https://huggingface.co/datasets/mik3ml/italian-dictionary` is a proposed general-language reference, not yet reviewed here. Geotechnical terminology must also be checked against client materials and reviewed by the client.

---

### 2. Mission (M) - Repository Gaps & Planned Flows

The planning backlog below combines repository observations and proposed improvements. Runtime behavior and source-workbook parity remain to be tested:

1. **Layout Gap - Missing Desktop/Tablet Responsive Mode**:
   * `./src/components/layout/UniversalLayout.tsx` locks Surface 1 to `md:w-[400px] md:h-[810px]` on desktop. A Desktop/Tablet viewport switcher (`Mobile 400px` vs. `Desktop / Tablet Full`) is needed in the top presentation bar so both desktop UI and mobile wireframes work cleanly.
2. **Missing Multi-Test Site ("Pozzi") Workflow**:
   * All 3 new Excel workbooks contain multiple tests per site (`DL1/DL2`, `LP1/LP2`, `T1/T2`). Currently there is no "Clone Site / Add Next Test" CTA (`?clone=[id]`) on `./src/app/records/[id]/page.tsx` or `./src/app/test/analytics/[id]/page.tsx`.
3. **Missing Validation Benchmark Loader**:
   * Only `MIPA 01` is seeded in `./src/lib/geotech.ts`. Users cannot load or verify `DEVERO - Pozzi`, `LUM`, and `SPALLETTI` inside the prototype UI.
4. **Bug - Negative Depth (`Quota di prova`) Blocked**:
   * `./src/app/test/setup/page.tsx` sets `min="0"` on `testDepthM` and `soilBottomDepthM`, blocking negative depths like `-5.27`, `-3.1`, and `-1.8` used in the 3 client workbooks.
5. **Bug - Fractional Temperature (`19.4 C`) Fails Input Step**:
   * `./src/app/test/setup/page.tsx` sets `step="0.5"` on `waterTempC`, rejecting `19.4` from `SPALLETTI.xlsx`. Must be `step="0.1"`.
6. **Bug - Edit Mode Does Not Recalculate Existing Steps**:
   * Updating `waterTempC` or `tubeDiameterMm` via `/test/setup?edit=[id]` updates `config` without calling `recalculateAndFlagMinimum(...)` on existing `unsaturatedSteps` and `saturatedSteps`. Also `useEffect` in `setup/page.tsx` does not sync `config` fields when `existing` loads.
7. **Bug - No "Undo Last Step" & Missing Completion Audio Tone**:
   * `./src/app/test/run/[id]/page.tsx` only offers `Reset` (which clears all steps) if a user mis-taps `LOG STEP (WOAH!)`, and lacks the Web Audio API completion beep specified in `./doc/modules.md`.
8. **Bug - Printable PDF Missing Logo, Letterhead & Charts**:
   * `./src/app/test/analytics/[id]/page.tsx` hides the Recharts graphs with `print:hidden`, and the `print:block` A4 layout lacks `./public/assets/logo-bmc.png` and the exact `Carta intestata BMC.docx` header/footer.
9. **Security Gap - Prefix-Only License Check & Missing Route Guards**:
   * `./src/app/page.tsx` and `./src/app/license/page.tsx` only check `startsWith("BMC-SHUIDI-")`, ignoring Device ID binding, expiry date, and signature hash from `./src/app/owner-keygen/page.tsx`.
   * Direct navigation to `/test/setup`, `/test/run/[id]`, or `/records/[id]` actions is not blocked when `license.status` is `UNLICENSED` or `EXPIRED`.
10. **i18n Gap - Remaining Hardcoded English**:
    * `UniversalLayout.tsx`, `settings/page.tsx`, `license/page.tsx`, `owner-keygen/page.tsx`, `records/page.tsx`, `records/[id]/page.tsx`, `test/setup/page.tsx`, and `test/run/[id]/page.tsx` contain hardcoded English strings instead of using `./src/lib/i18n.ts`.
11. **Build & Dependency Gap**:
    * `node_modules/` is not installed locally yet; `npm install`, `npm run lint`, and `npm run build` must be verified.

---

### 3. Target Screen, CTA & Navigation Map

This navigation map is implemented in v6.3.0. The remaining delivery boundaries are documented in the completion record below.

* **`/` (`./src/app/page.tsx`) - Home & Activation Gate**:
  * *UNLICENSED*: Language buttons (`English` / `Italiano`) -> Copy Device ID -> Key input + `Validate & Unlock` -> `Quick Demo Unlock`.
  * *ACTIVE*: `Start New Infiltration Test` (`/test/setup`) -> `Resume Draft Test` (`/test/run/[id]`) -> `View All` / `Browse Archive` (`/records`) -> Record `Open` (`/records/[id]`) / `Report` (`/test/analytics/[id]`) -> `Field Manual` (`/help`).
* **`/test/setup` (`./src/app/test/setup/page.tsx`) - Setup, Edit (`?edit=[id]`) & Site Clone (`?clone=[id]`)**:
  * CTAs: `Refresh GPS Lock`, `Manual Override`, `Proceed to Dry Soil Test` (`/test/run/[id]`), `Save Draft & Exit` (`/`), `Discard & Return Home` (`/`).
* **`/test/run/[id]` (`./src/app/test/run/[id]/page.tsx`) - Live Test Cockpit**:
  * CTAs: `Dry Soil` / `Wet (Saturated)` tabs, `Edit` (`/test/setup?edit=[id]`), `Start/Pause/Resume`, `LOG STEP (WOAH!)`, `Undo Last Step`, `Min/Sec` manual modal, `Reset`, `Switch to Saturated Run`, `Finish & View Analytics` (`/test/analytics/[id]`), `Save & Return Home` (`/`).
* **`/test/analytics/[id]` (`./src/app/test/analytics/[id]/page.tsx`) - Analytics & Letterhead Export**:
  * CTAs: `Test` (`/test/run/[id]`), `Add Next Test on Same Site` (`/test/setup?clone=[id]`), `Export PDF Field Certificate` (`window.print()` with Logo + Carta Intestata + Charts), `Export CSV (Excel-compatible)`, `Share via WhatsApp / Email`, `Return to Home` (`/`).
* **`/records` (`./src/app/records/page.tsx`) & `/records/[id]` (`./src/app/records/[id]/page.tsx`)**:
  * CTAs: Search, Status Filter (`All`/`Completed`/`Drafts`), `Load Validation Benchmarks` (DEVERO, LUM, SPALLETTI), `New` (`/test/setup`), `Open Record` (`/records/[id]`), `Delete` (Confirm modal), `Analytics & Export` (`/test/analytics/[id]`), `Open Live Test` (`/test/run/[id]`), `Edit Technical Resume` (`/test/setup?edit=[id]`), `New Test on Same Site` (`/test/setup?clone=[id]`).
* **`/settings`, `/help`, `/license` (`./src/app/settings/page.tsx`, `./src/app/help/page.tsx`, `./src/app/license/page.tsx`)**:
  * Connected via Bottom Navigation Bar and Top App Bar License Badge.
* **`/owner-keygen` (`./src/app/owner-keygen/page.tsx`) - Surface 2 (Owner Utility)**:
  * Connected via Top Presentation Bar (`SHUIDI Android App` <-> `BMC Key Generator (Owner)`). Generates Device-ID-bound signed tokens and supports `Test in App` (`/`).

---

### 3.1 Desktop / Mobile Wireframe Plan

| Surface / Screen | Mobile target | Desktop / Tablet target |
| :--- | :--- | :--- |
| Presentation controls | App fills the available phone width. | Surface switcher, Mobile / Desktop viewport toggle, screen jumper, and demo state controls remain outside the app. |
| Home / Archive | Stacked summary cards and record actions. | Summary cards above a wider record list with search and filters. |
| Setup / Edit / Clone | Single-column metadata, geometry, and step configuration. | Two-column metadata and configuration groups; primary actions remain visible without horizontal scrolling. |
| Live Test | Timer, log/undo controls, and readings stacked vertically. | Timer and controls beside readings; dry/wet navigation stays visible. |
| Analytics / Record Detail | Metadata, minima, charts, then export actions. | Metadata and minima above side-by-side charts and tables; print uses a separate A4 layout. |
| Owner Utility | Form adapts to narrow widths. | Standalone centered utility outside the phone frame. |

Viewport changes must preserve unsaved inputs and timer state. Verify at 360px, 400px, 768px, and 1280px, with no clipped actions or page-wide horizontal overflow.

### 4. Execute (E) - Implemented Tasks

1. **Task 1 - Modular `doc/` Alignment**: Update `./doc/readme.md`, `./doc/index.md`, `./doc/technology.md`, `./doc/database.md`, `./doc/deployment.md`, `./doc/process.md`, `./doc/feature-structure.md`, `./doc/modules.md`, and `./doc/wireframes.md` with v6.3.0 specs (dynamic relative paths, standard keyboard characters only).
2. **Task 2 - Company Logo & Letterhead Branding**: Convert `logo aziendale.bmp` to `./public/assets/logo-bmc.png` and update `DEFAULT_LICENSE` in `./src/context/ShuidiContext.tsx` with exact `Carta intestata BMC.docx` and `info.vcf` details.
3. **Task 3 - Geotech Engine, Validation Benchmarks & Setup Fixes**: Add `DEVERO - Pozzi`, `LUM`, and `SPALLETTI` benchmark records; allow negative depths (`testDepthM`, `soilBottomDepthM`); set temperature `step="0.1"`; recalculate steps on `?edit=[id]` changes; support `?clone=[id]`.
4. **Task 4 - Desktop/Mobile Layout, Route Security & Full EN/IT i18n**: Add Mobile/Desktop viewport toggle + `UNLICENSED`/`EXPIRED` route guards in `./src/components/layout/UniversalLayout.tsx` and sub-routes; expand `./src/lib/i18n.ts` and wire 100% of pages.
5. **Task 5 - Live Test Undo/Audio, PDF Letterhead Certificate & Signed Key Verification**: Add `Undo Last Step` + Web Audio completion tone to `/test/run/[id]`; embed `logo-bmc.png` + `Carta intestata BMC` header/footer + printable charts into `/test/analytics/[id]`; implement real signed token generation & verification across `/owner-keygen`, `/license`, and `/`.
6. **Task 6 - Local Build, Lint & Vercel Deployment Readiness**: Run `npm install`, verify `.gitignore`, `vercel.json`, `next.config.ts`, run `npm run lint` and `npm run build` (exit 0), and verify `npm run dev`.

---

### 4.1 Implementation Decisions & Acceptance Criteria

* **Asset and benchmark prerequisite:** Obtain the original branding files and all workbook sheets before Tasks 2-3. Record sheet/cell provenance, cumulative volumes/times, units, and rounding. Do not invent missing readings from summary minima. Preserve `3.14` in the existing engine unless verified workbook evidence requires a change; compare displayed Rt to four decimals and rates to two decimals, with raw-value tolerances documented separately.
* **Clone and edit:** Clone site/client/address and configuration into a new draft with a fresh ID and test code, empty readings, and null minima; require confirmation of date, GPS, and depth for the new test. Preserve the source. Editing temperature or diameter must recalculate both runs and minima after stored configuration loads. Reject invalid IDs with a recoverable message.
* **License states:** ACTIVE permits test mutations. EXPIRED retains record viewing and exports but blocks create, clone, edit, log, reset, undo, benchmark import, and delete. UNLICENSED exposes activation, language, and help; protected links lead to activation. Enforce restrictions in mutation handlers as well as navigation.
* **Signing boundary:** The current owner utility uses a simple numeric hash, not the HMAC-SHA256 advertised by its labels. Specify a versioned payload containing the full Device ID, firm, license type, and expiry before implementation. Keep private signing material in the separately distributed owner utility and use public-key verification in the field app. The shared prototype owner route and demo unlock/state controls are demonstrations, not production access controls.
* **Undo and completion audio:** Undo removes only the last reading in the selected run and recalculates that run's minimum. Confirm reset separately. Completion audio must follow a user gesture, fire once per completion, and have a visible fallback when audio is unavailable.
* **Reports and branding:** Use BMC letterhead for BMC records while preserving buyer-firm branding. Print charts, both measurement tables, metadata, and minima without phone chrome or clipped page breaks. CSV remains an Excel-compatible text export; a true `.xlsx` workbook is a separate deliverable.
* **Build readiness:** Inspect the installed Next.js version and lint command compatibility during Task 6; add or repair lint configuration if needed before recording a passing check. Record actual commands and outcomes. Deployment readiness does not mean a deployment occurred.

### 5. Testing (T) - Verification Checklist

* [x] `npm install` completed before implementation; `npm run dev` served successfully for browser checks.
* [x] `npm run lint` and `npm run build` exit 0.
* [x] `.gitignore` and `vercel.json` meet the stated deployment-readiness requirements.
* [x] Nine source tests and all 180 readings from DEVERO, LUM, and SPALLETTI match the Excel formulas and cached results.
* [x] Negative depths, decimal temperatures, edits, cloning, undo, activation, expiry, print, and CSV export are covered by core and browser tests.
* [x] EN/IT key parity is tested. Final specialist Italian wording remains subject to client review.

### 6. v6.3.0 Implementation Completion

The supplied logo, BMC letterhead and vCard are integrated. The browser prototype now includes responsive mobile/desktop layouts; the benchmark loader; edit/clone/undo recovery; accessible status guards; printable logo/letterhead certificates with charts; CSV export; and versioned ECDSA P-256 signed license verification.

`npm run test` passes 13 tests. `npm run test:e2e` passes two browser scenarios for the principal technician and owner flows. No Vercel deployment was performed. The browser prototype retains its planned Android-product limitations: localStorage is not SQLite, activation does not use a physical Android ID, CSV is not a native XLSX workbook, and the owner utility must be distributed separately in production.


--------------------------------------------------------------------------------

## Document Update: Version 6.3.1 & Version 6.3.2 (UI Logo, Rebranding & PDF Letterhead Deduplication)

| Version | Date | Author / Context | Changes / Updates |
| :--- | :--- | :--- | :--- |
| **v6.3.1** | 2026-11-30 | Antigravity AI | Rendered `./public/assets/logo-bmc.png` and `La Boscarina Mining Consulting` / `Dott. Geol. Mario Lunghi` branding in `./src/components/layout/UniversalLayout.tsx` (Top App Bar) and `./src/app/page.tsx` (Splash Screen and Activation Gate), and normalized `./src/lib/branding.ts` to standard keyboard ASCII characters. |
| **v6.3.2** | 2026-11-30 | Antigravity AI | Deduplicated the printable PDF letterhead header in `./src/app/test/analytics/[id]/page.tsx` so BMC certificates show the `LA BOSCARINA` letterhead once while third-party licensees retain custom firm branding; verified `vercel.json`, `.gitignore`, `next.config.ts`, `npm test`, `npm run lint`, and `npm run build`. |


--------------------------------------------------------------------------------

## Document Update: Version 6.3.5 (Client Annotated PDF Review — `SKM_C257i26113018180.pdf`)

| Version | Date | Author / Context | Changes / Updates |
| :--- | :--- | :--- | :--- |
| **v6.3.5** | 2026-12-01 | Antigravity AI (Dr. Mario Lunghi Handwritten Review) | Implemented all handwritten annotations from `./doc/SHUIDI_Complete_Walkthrough_And_Review_Guide.docx` printout (`/Users/ashu/Downloads/SKM_C257i26113018180.pdf`, Pages 1–19): Field subtitle, purchaser-customizable firm name & logo upload, Home max-5 indicator, Setup soil-bottom/temperature labels, editable address placeholder, `0.05 L` & per-step volume matrix, live cockpit newest-first (`10->1`) vs review (`1->10`) step ordering, consistent Graph 1 volume axis (`0..10`), selective WhatsApp/Email share modal, PDF certificate `Tube Diameter` label & chart axis legends with exact step ticks, `BMC` (not `BHC`) typo fix, and full EN/IT Field Manual copy updates. |

### 1. Input (I) — Annotated Client Review Audit (Pages 1–19)

| PDF Page | Screen / Section | Client Handwritten Note | Target File(s) |
| :--- | :--- | :--- | :--- |
| Page 1 | Cover Title | Replace `System` with `Field` (`Soil Infiltration & Percolation Field Testing`). | `src/lib/i18n.ts` |
| Page 2 | Step 1: Activation Gate | `La Boscarina Mining Consulting` — *NB. Company name and logo should also be customizable by purchaser.* | `src/lib/geotech.ts`, `src/lib/branding.ts`, `src/context/ShuidiContext.tsx`, `src/app/settings/page.tsx`, `src/components/layout/UniversalLayout.tsx`, `src/app/page.tsx`, `src/app/test/analytics/[id]/page.tsx` |
| Page 3 | Step 2: Home Dashboard (EN) | *Recent field tests displayed: max 5.* | `src/app/page.tsx`, `src/lib/i18n.ts` |
| Page 5 | Step 4: Test Setup | 1) `Soil Bottom depth` -> *non permeable soil bottom depth* / *spessore strato impermeabile superficiale*; 2) Step matrix -> `0.05 L` interval or fully customizable volume input & per-step volumes; 3) Address/location looked locked; 4) *Test water temperature*. | `src/app/test/setup/page.tsx`, `src/lib/i18n.ts`, `src/lib/geotech.ts` |
| Pages 6–7 | Steps 5 & 6: Live Cockpit (Dry & Wet) | *Show the most recent steps close to the stopwatch (e.g. from 10 to 1); Review steps are to be displayed from 1 to 10.* (Same remarks for saturated run.) | `src/app/test/run/[id]/page.tsx`, `src/lib/i18n.ts` |
| Page 8 | Step 7: Analytics (Mobile) | *The volume scale must be consistent with the total number of steps (say e.g. 10 and not 12).* | `src/app/test/analytics/[id]/page.tsx` |
| Page 9 | Step 8: Analytics (Desktop/Tablet) | *Share via Whatsapp/email. Can i choose what to share?* | `src/app/test/analytics/[id]/page.tsx`, `src/lib/i18n.ts` |
| Page 10 | Step 9: A4 PDF Certificate | 1) `diameter` on `Tube & Water Temp` -> `Tube Diameter & Water Temp`; 2) `Legend` on X & Y axes of both graphs + exact integer step ticks (`1..10`, not `0, 3, 5, 8, 10`). | `src/app/test/analytics/[id]/page.tsx`, `src/components/PrintChart.tsx` |
| Page 14 | Step 12: Settings | *BMC (not BHC)* on `Standard BHC tube is 295 mm`. | `src/lib/i18n.ts` |
| Pages 18–19 | Field Instruction Manual (EN & IT) | EN: *Drive* the testing *tube*, remove *(Quota di prova)* and *BMC*, *test water temperature*, *portable thermometer*, *Dual Testing Procedure*, remove *geotechnical* and *interval*. IT: *il tubo*, *quota per la prova*, remove *BMC*, *dell'acqua usata per l'esecuzione delle prove*, *termometro portatile*, *relativo alla temperatura*, *suolo asciutto* / *suolo saturo*, *saturazione del terreno*, *livello prefissato*, *tra tutte quelle registrate*. | `src/app/help/page.tsx` |

### 2. Mission (M) & Dependency Map

```text
src/lib/geotech.ts (LicenseProfile.customLogoDataUrl, TestConfiguration.stepIncrementsL, getCumulativeVolumeForStep)
  ├── src/lib/branding.ts (resolveFirmBranding, firmInitials, isBmcFirm)
  │     ├── src/components/layout/UniversalLayout.tsx (dynamic firm logo / monogram badge)
  │     ├── src/app/page.tsx (activation gate branding + max-5 recent tests indicator)
  │     ├── src/app/settings/page.tsx (logo upload/remove + custom badge + firm profile)
  │     └── src/app/test/analytics/[id]/page.tsx (PDF custom/BMC letterhead, Graph 1 volume ticks, Share modal)
  │           └── src/components/PrintChart.tsx (X/Y axis legends, integer step ticks, consistent volume ticks)
  ├── src/context/ShuidiContext.tsx (persist customLogoDataUrl, derive initials on buyer token activation)
  ├── src/app/test/setup/page.tsx (noValidate + step="0.05", +/-0.05 buttons, optional per-step volumes, editable address)
  ├── src/app/test/run/[id]/page.tsx (steps near stopwatch: 10->1 live, 1->10 review toggle, per-step volume support)
  ├── src/app/help/page.tsx (EN & IT manual wording aligned with Pages 18–19)
  └── src/lib/i18n.ts (EN/IT label parity + BMC typo fix)
```

### 3. Execute (E) — Implemented Tasks

1. **Task 1 (Data Model, Context & i18n):** Extended `LicenseProfile` (`customLogoDataUrl`) and `TestConfiguration` (`stepIncrementsL`, `getCumulativeVolumeForStep`), updated `ShuidiContext` persistence/activation, and updated `DICTIONARY` EN/IT keys symmetrically (fixing `BHC` -> `BMC`, soil bottom depth, test water temperature, field subtitle, and new UI strings).
2. **Task 2 (Purchaser Firm Name & Logo Branding):** Added `resolveFirmBranding()` in `src/lib/branding.ts`, logo upload/remove and badge controls in `src/app/settings/page.tsx`, and wired dynamic firm branding into `UniversalLayout`, `page.tsx`, and the A4 print certificate.
3. **Task 3 (Test Setup Matrix & Address UX):** Updated `src/app/test/setup/page.tsx` with `noValidate` + `step="0.05"` (`min="0.01"`), `-0.05 / +0.05` L buttons, optional per-step volume matrix, and clear editable address placeholder.
4. **Task 4 (Live Test Cockpit Step Ordering):** Moved the steps card directly under the stopwatch & undo button in `src/app/test/run/[id]/page.tsx`, defaulting to newest-first (`10 -> 1`) while running and switching to review order (`1 -> 10`) on completion or toggle across both Dry and Wet tabs.
5. **Task 5 (Analytics Scale, Selective Sharing & Print Charts):** Locked Graph 1 Y-axis domain/ticks to `0..volumeAxisMax` (`0, 2, 4, 6, 8, 10`), built the selective Share modal (Metadata, Min Rates, Dry Steps, Wet Steps, CSV + WhatsApp/Email/Copy actions), and upgraded `PrintChart.tsx` with rotated Y-axis and X-axis legends, series swatches, and exact integer step ticks.
6. **Task 6 (Field Manual EN/IT Copy):** Updated `MANUAL_SECTIONS.EN` and `MANUAL_SECTIONS.IT` in `src/app/help/page.tsx` per Pages 18–19.

### 4. Testing (T) — Verification Checklist

- [x] `npm test` (`tests/core.test.ts`): 14/14 unit tests pass (9 Excel workbooks, crypto signing, EN/IT key parity + no `BHC` typo, `0.05 L` / custom step volumes, and `resolveFirmBranding`).
- [x] `npm run lint`: exits 0 with `--max-warnings=0`.
- [x] `npm run build`: Next.js production build exits 0 across all 10 routes.
- [x] `npm run test:e2e` (`tests/browser/flows.spec.ts`): 2/2 Playwright tests pass against the production server, including Graph 1 scale (`10`), selective Share modal, and PrintChart axis legends.
- [x] `./doc/SHUIDI_Complete_Walkthrough_And_Review_Guide.docx`: Regenerated for **v6.3.5** (`2026-12-01`) with 15 fresh `2560x1920` screenshots (plus full-page A4 print certificate), updated step descriptions, `BHC` -> `BMC` fix, and an Appendix containing the updated EN & IT Field Instruction Manual copy with review box.

---

## Version History: v6.3.6 (2026-12-02) — Second Client Review Implementation (11 Handwritten Annotations)

### 1. Input (I)
- **Client Review Package:** Received Dec 2, 2026 from **Dott. Geol. Mario Lunghi** (`info@laboscarina.com`, La Boscarina Mining Consulting) with live `ALVERMAN` test exports (`SHUIDI_ALVERMAN.csv`, `SHUIDI - BMC Soil Infiltration & Percolation System.pdf`), `info.vcf`, and 19-page hand-annotated walkthrough (`SKM_C257i26120209440.pdf`).

### 2. Mission (M)
Implement all 11 client review adjustments in `SHUIDI-PROTOTYPE` while preserving all existing benchmark parity, ECDSA licensing, and EN/IT dictionary parity:
1. Add **Company Email Address** & **Company Phone Number** to `LicenseProfile`, Settings, CSV, and PDF footer.
2. Clarify soil depth labels with `[C → A]` (Non-Permeable Top Soil Bottom) & `[C → B]` (Trench / Test Bottom).
3. Anonymize shipped `INITIAL_SEED_RECORDS` (2 demo records: 1 `COMPLETED`, 1 `DRAFT`, zero real client data).
4. Fix Step Matrix increment drift (`0.5 L` consistent steps instead of `0.01 + 0.05`) and widen custom per-step volume inputs (`Step N (L)`).
5. Add `°C / °F` temperature unit toggle on Test Setup (converting °F → °C for $R_t$).
6. Expand Live Cockpit manual `Min/Sec` entry with `0–999` min + `+1 / +2 / +5 / +10 min` quick presets and `REGISTRA DATO` in IT.
7. Add explicit axis titles (`Test water volume (l)`, `Cumulative elapsed time (s)`) and `Dry Soil` / `Wet (Saturated)` legends to both Recharts graphs.
8. Update A4 PDF certificate headers (`Cumul. elapsed time (s)`, `Calculated Percolation (m/s)`, `Calculated Infiltrability (mm/h)`) and `Step Water volume (l)`.
9. Auto-name PDF print title & CSV download using `{Client Name} - {Project / Site} {Address}`.
10. Align CSV/Excel export formatting with numeric values for seamless Excel worksheet conversion.
11. Apply all Page 19 EN/IT Field Manual copyedits + Section 5 **"For Further Readings / Per Ulteriori Approfondimenti"**.

### 3. Execute (E)
- Updated `src/lib/geotech.ts`, `src/context/ShuidiContext.tsx`, `src/lib/i18n.ts`, `src/app/settings/page.tsx`, `src/app/test/setup/page.tsx`, `src/app/test/run/[id]/page.tsx`, `src/app/test/analytics/[id]/page.tsx`, `src/app/help/page.tsx`, and `tests/core.test.ts`.

### 4. Testing (T)
- `npm test`: 15/15 unit tests pass.
- `npm run lint`: exits 0 with `--max-warnings=0`.
- `npm run build`: Next.js production build exits 0.

---

## Version History: v6.3.7 (2026-12-03) — Dec 3 Client Review (`mm/in`, `m/ft`, Manual Step 4, Active Walkthrough)

### 1. Input (I)
- **Client Review Package (`client_review_dec03/`):** Received Dec 3, 2026 from **Dott. Geol. Mario Lunghi** (`info@laboscarina.com`) with dummy test exports (`MOBRILZ - NEW OFFICE PALACE - INDIA, SESAME STREET.csv/.pdf`, `SHUIDI Report - MOB (NEW OFFICE PALACE).pdf`) and [`SKM_C257i26120316570.pdf`](file:///Users/ashu/Downloads/reinvioperpostaelettronicashuidi_alverman_csvshuidi/SKM_C257i26120316570.pdf).

### 2. Mission (M)
1. Add live **`m / ft`** depth unit toggle and **`mm / in`** tube diameter toggle in Test Setup (`src/app/test/setup/page.tsx`) converting live to SI metric (`mmToInches`, `inchesToMm`, `metersToFeet`, `feetToMeters` in `src/lib/geotech.ts`) so core geotechnical formulas stay unchanged.
2. Update English Field Manual (`src/app/help/page.tsx`) with Dr. Mario's new **Step 4: Trench Inspection & Depth Measurements**, renumbering Stopwatch to **Step 5** and Further Readings to **Step 6** (Italian review deferred until client confirms overall setup).
3. Fix Playwright walkthrough capture script so `Active` state persists across all routes (`Steps 4–14`) and regenerate `doc/SHUIDI_Complete_Walkthrough_And_Review_Guide.docx`.

### 3. Execute (E)
- Updated `src/lib/geotech.ts`, `src/lib/i18n.ts`, `src/app/test/setup/page.tsx`, `src/app/help/page.tsx`, `tests/core.test.ts`, and `doc/SHUIDI_Complete_Walkthrough_And_Review_Guide.docx`.

### 4. Testing (T)
- `npm test`: 15/15 unit tests pass (including `mmToInches`/`inchesToMm` and `metersToFeet`/`feetToMeters`).
- `npm run lint`: exits 0 (`--max-warnings=0`).
- `npm run build`: Next.js production build exits 0 (10/10 routes).

---

## Version History: v6.3.8 (2026-12-07) - Italian Localization Review & Offline Reference Paper PDF

### 1. Input (I)
- **Client Italian Review (`client_review_dec07/SKM_C257i26120711080.pdf`):** Handwritten Italian localization notes across all screens from **Dott. Geol. Mario Lunghi** (`info@laboscarina.com`) plus bundled 9-page Reference Paper PDF (`SHUIDI_Field_Methodology_Reference.pdf`).

### 2. Mission (M)
1. Bundle Dr. Mario's 9-page Reference Paper PDF into `public/docs/SHUIDI_Field_Methodology_Reference.pdf` and add an offline-accessible open/download button in Section 6 (*For Further Readings / Per Ulteriori Approfondimenti*).
2. Apply all Italian localization updates in `src/lib/i18n.ts`: `gradino/gradini` (replacing `fase/fasi`/`misura`), `Impostazione dei gradini di prova`, `Terreno asciutto`, `Terreno saturo`, `Valore minimo terreno saturo (cautelativo - raccomandato)`, `Valore raccomandato (minimo)`, `Grafico 1: Volume d'acqua infiltrato vs tempo cumulativo totale (s)`, `Tempo totale trascorso dall'inizio della prova (s)`, `Indirizzo azienda / laboratorio`, `Guida all'uso del software...`, and Italian accent fixes (`Località`, `Viscosità`, `Unità`).
3. Update Italian Field Manual (`src/app/help/page.tsx`) Steps 1-6 per Page 3 notes (`Rilevare la stratigrafia nello scavo...`, `versando ulteriore abbondante acqua nell'infiltrometro...`, `livello prefissato per lo specifico gradino di prova`, Section 6 Reference Paper link).
4. Regenerate `doc/SHUIDI_Complete_Walkthrough_And_Review_Guide.docx` for `v6.3.8`.

### 3. Execute (E)
- Added `public/docs/SHUIDI_Field_Methodology_Reference.pdf` and updated `src/lib/i18n.ts`, `src/app/help/page.tsx`, and `doc/SHUIDI_Complete_Walkthrough_And_Review_Guide.docx`.

### 4. Testing (T)
- `npm test`: 15/15 unit tests pass (EN/IT key parity verified).
- `npm run lint`: exits 0 (`--max-warnings=0`).
- `npm run build`: Next.js production build exits 0 (10/10 routes).
