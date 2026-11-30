# SHUIDI v6.3.0 - Responsive Wireframes

The supplied BMC logo is integrated. Colors remain navy #0A4D94, sky #0284C7, green #16A34A, and light gray #F1F5F9.

## Surface 1: technician and buyer app

```text
Desktop presentation bar (outside app, hidden in print)
[SHUIDI App] [Owner Utility] [Mobile / Desktop] [EN / IT] [Demo state]

Mobile (400px frame on desktop; full width on phone)
+------------------------------------+
| Back | SHUIDI            | License  |
+------------------------------------+
| Home / Setup / Live / Report        |
| Stacked cards and primary actions  |
| Scrollable content                 |
+------------------------------------+
| Home | Archive | Help | Settings   |
| License                            |
+------------------------------------+

Desktop / tablet
+---------------------------------------------------------+
| SHUIDI                                       | License  |
+---------------------------------------------------------+
| Setup: two-column field groups                          |
| Live: timer and controls beside readings/minima          |
| Archive and reports use the available width             |
+---------------------------------------------------------+
| Home | Archive | Help | Settings | License               |
+---------------------------------------------------------+
```

The layout changes at 768px. Switching viewport does not remount the page. Verify 360px, 400px, 768px, and 1280px without page-wide horizontal overflow.

## Core flows

```text
Activation -> Home -> Setup -> Dry Run -> Wet Run -> Analytics
                       |         |          |           |
                       |         +-- Undo / Reset ------+
                       +-- Save Draft -> Home
Archive -> Detail -> Edit / Live / Analytics / Clone
Clone -> Confirm date, GPS, depths -> New independent draft
```

## Surface 2: owner utility

Standalone centered card outside the phone frame: buyer firm, full target Device ID, annual/perpetual duration, expiry, private signing key, generate, copy, and test activation. No private key is included in the field app source.

## Print

A4 with 12mm margins: BMC logo and letterhead (or buyer branding), metadata, minima, both measurement tables, two SVG charts, and contact footer. Presentation controls and phone chrome are hidden. Tables may span pages; rows and charts avoid internal page breaks.
