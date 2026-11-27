# Local Offline Database Schema (SQLite)

## Overview
SHUIDI operates with zero cloud server dependencies. All test configurations, technical resumes, step measurements, and licensee profile records are persisted locally within an embedded SQLite database.

## Table Definitions

### 1. Table: projects_resume
Stores the field technical resume metadata for each test investigation.
* id: INTEGER PRIMARY KEY AUTOINCREMENT
* test_code: TEXT UNIQUE NOT NULL (e.g., MIPA 01)
* project_name: TEXT NOT NULL (Cantiere)
* client_name: TEXT NOT NULL (Committente)
* test_date: TEXT NOT NULL (YYYY-MM-DD)
* address: TEXT
* gps_latitude: REAL
* gps_longitude: REAL
* gps_accuracy: REAL
* test_depth_m: REAL NOT NULL (Quota di prova)
* soil_bottom_depth_m: REAL NOT NULL (Profondita fondo suolo)
* notes: TEXT
* created_at: TIMESTAMP DEFAULT CURRENT_TIMESTAMP

### 2. Table: test_configurations
Stores equipment parameters for the test run.
* id: INTEGER PRIMARY KEY AUTOINCREMENT
* resume_id: INTEGER REFERENCES projects_resume(id)
* tube_diameter_mm: REAL DEFAULT 295.0
* tube_radius_m: REAL DEFAULT 0.1475
* tube_area_sqm: REAL DEFAULT 0.06835
* water_temp_c: REAL NOT NULL
* viscosity_factor_rt: REAL NOT NULL
* step_count: INTEGER DEFAULT 10
* volume_per_step_l: REAL DEFAULT 1.0

### 3. Table: test_steps_data
Stores the granular cumulative time readings for each step.
* id: INTEGER PRIMARY KEY AUTOINCREMENT
* resume_id: INTEGER REFERENCES projects_resume(id)
* test_condition: TEXT NOT NULL (UNSATURATED or SATURATED)
* step_number: INTEGER NOT NULL
* volume_liters: REAL NOT NULL
* cumulative_time_seconds: REAL NOT NULL
* lap_time_seconds: REAL NOT NULL
* percolation_velocity_ms: REAL NOT NULL
* infiltration_rate_mmh: REAL NOT NULL
* is_minimum_governing: INTEGER DEFAULT 0

### 4. Table: license_profile
Stores local node-locked activation and licensee firm branding.
* id: INTEGER PRIMARY KEY AUTOINCREMENT
* hardware_device_id: TEXT NOT NULL
* activation_key: TEXT NOT NULL
* licensee_firm_name: TEXT NOT NULL
* license_type: TEXT NOT NULL (ANNUAL or PERPETUAL)
* expiration_date: TEXT
* firm_logo_blob: BLOB
* engineer_registration_details: TEXT
* is_active: INTEGER DEFAULT 1
