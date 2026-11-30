# SHUIDI v6.3.0 - Persistence and Models

The prototype uses browser localStorage, managed by [ShuidiContext](../src/context/ShuidiContext.tsx). It does not use SQLite.

| Key | Contents |
| --- | --- |
| `shuidi_records_v4` | Array of FieldTestRecord objects; an empty array stays empty after reload. |
| `shuidi_license_v4` | License token, profile, and device identifier. Stored status is reverified on hydration. |
| `shuidi_lang` | EN or IT. |
| `shuidi_default_diam` | Default internal diameter in mm. |

[geotech.ts](../src/lib/geotech.ts) defines metadata, configuration, dry/wet readings, minima, status, and update time. Signed depths are allowed. Soil-bottom depth is nullable for source records where no value was supplied. Unknown GPS coordinates remain empty strings.

A clone receives a new ID, a distinct suggested test code, today's date, no readings, no minima, and DRAFT status. Site metadata and configuration are copied; the operator confirms date/GPS/depth before saving. Source records remain unchanged. Geometry/temperature edits recalculate both runs. Step count and volume cannot change after readings exist without resetting both runs or cloning.

Benchmark import uses stable IDs and skips existing records, preserving edits and avoiding duplicates. All test mutation functions enforce ACTIVE status. EXPIRED permits reading and export. UNLICENSED is limited to activation and help.

The proposed Android SQLite model should separate metadata, configuration, readings, and licensing tables with record IDs as foreign keys. That migration is not implemented in this web prototype.
