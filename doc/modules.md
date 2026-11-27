# Deep-Dive Module Specifications

## Module 1: Geotechnical Calculation Engine
Implements the verified closed-form equations from BHC:
* Rt Formula: Rt = (2.2902 * (0.9842 ^ T)) / (T ^ 0.1702)
* Area: A = pi * r^2
* Percolation Velocity: I_i = ((V_i / 1000) / (t_i * pi * r^2)) * Rt
* Rate: Infiltrabilita (mm/h) = MIN(I_1 ... I_N) * 3,600,000

## Module 2: The Pit 'Woah' Stopwatch
* Operates with millisecond precision.
* Glove-friendly single-tap button (minimum 80px height).
* Records cumulative time and derives step interval lap time.
* Manual override modal for manual minutes and seconds correction.

## Module 3: Alert Flag System
* Monitors step count.
* Upon committing the final step (default 10), triggers an audible tone and persistent visual banner: 'Alert: All Steps Completed - Test Run Finalized'.
* Locks active timer to prevent corrupted data logging.

## Module 4: Reporting and Export Engine
* PDF Generator: Creates formal A4 vector certificates with BHC branding, client details, GPS map pin, tables, and embedded graphs.
* Excel Generator: Generates native .xlsx workbooks with live formulas matching BHC's original Chiuduno template.

## Module 5: Commercial Node-Locked Licensing
* BHC License Generator uses HMAC-SHA256 with a secret salt to sign the target device Hardware ID and expiration timestamp.
* The application verifies the signature offline without contacting any external licensing server.
