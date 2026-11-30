# SHUIDI v6.3.0 - Project and Client

Client: Dr. Mario Lunghi, La Boscarina Mining Consulting (BMC), Crema, Italy; info@laboscarina.com.

SHUIDI records field metadata, cumulative water infiltration readings, separate dry/wet runs, minimum rates, and printable reports. Two surfaces are demonstrated: the technician/buyer application and the owner license utility.

## Client source integration

The original files were located using the recent Antigravity session outputs and verified directly:

- `logo aziendale.bmp`: converted to [logo-bmc.png](../public/assets/logo-bmc.png), preserving 1204 x 1386 dimensions.
- `Carta intestata BMC.docx` and `info.vcf`: transcribed into [branding.ts](../src/lib/branding.ts).
- DEVERO - Pozzi: DL1 and DL2.
- LUM: LP1, LP2, and LP3.
- SPALLETTI: T1, T2, T3, and T4.

The [benchmark data](../src/lib/benchmark-data.json) records workbook hashes, cell provenance, and all 180 readings. SPALLETTI's Excel date resolves to 2026-10-07. LP3's positive depth of 3.2 m is preserved as supplied. Missing address, GPS, and soil-bottom depth are not invented.

## Delivery boundary

This is a browser prototype with local data. Android hardware identity, SQLite, packaged offline app delivery, genuine XLSX generation, and separate distribution of the owner utility remain mobile-product work. General Italian UI translations are included; final specialist terminology review remains with the client.
