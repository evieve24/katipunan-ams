# Katipunan Asset Management System (backend build)

QR Code-Based Asset Management System with Procurement Forecasting for the
Local Government Unit of Katipunan, Zamboanga del Norte.

This build keeps the v71 interface and feature set but adds a real backend:
records are stored in a MariaDB/MySQL database on the LGU server (XAMPP),
accounts are authenticated server-side, and every change is saved
automatically.

## Requirements

- Windows 10/11 (the launcher is a `.bat` file; the server itself runs anywhere)
- Python 3.10 or newer
- **XAMPP** with **MySQL/MariaDB started** in the XAMPP Control Panel
- PyMySQL (`python -m pip install -r requirements.txt`)

The app uses XAMPP only for its MariaDB server. The web app itself is served by
Python on port 8080, not by Apache.

## Running the Project

### Requirements

- Windows 10/11
- Python 3.10 or newer
- XAMPP with MySQL/MariaDB
- PyMySQL

### Development

1. Start XAMPP MySQL:

   ```powershell
   C:\xampp\mysql_start.bat
   ```

2. Open PowerShell in the project folder:

   ```powershell
   cd "C:\Users\offic\Documents\Default Project"
   ```

3. Install the Python dependency — first time only:

   ```powershell
   python -m pip install -r requirements.txt
   ```

4. Start the system:

   ```powershell
   python backend\server.py
   ```

5. Open the app:

   ```text
   http://localhost:8080/
   ```

The server prints the URL and MariaDB connection on startup. It creates the
`katipunan_ams` database and its tables automatically on first run.

Stop the server with **Ctrl + C**.

### VS Code

1. Open VS Code.
2. Choose **File → Open Folder** and select:

   ```text
   C:\Users\offic\Documents\Default Project
   ```

3. Open the integrated terminal with **Ctrl + `** (or **Terminal → New Terminal**).
4. Start MySQL:

   ```powershell
   C:\xampp\mysql_start.bat
   ```

5. Install dependencies and start the app:

   ```powershell
   cd "C:\Users\offic\Documents\Default Project"
   python -m pip install -r requirements.txt
   python backend\server.py
   ```

Optional virtual environment:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python backend\server.py
```

If PowerShell blocks activation, run this once in the same terminal:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

### Temporary Public Link

With the app running, open a second VS Code terminal:

```powershell
& "C:\Users\offic\AppData\Local\Temp\opencode\cloudflared\cloudflared.exe" tunnel --url http://localhost:8080 --no-autoupdate
```

Copy the `https://...trycloudflare.com` URL it prints. Keep both terminals open
while using the public link. If you use Google Drive through that URL, add the
exact HTTPS origin to the OAuth client's **Authorized JavaScript origins**.

### Forgotten GSO-OIC Password

A password reset must be allowed first. For the GSO-OIC account, run this on
the server when the account is locked out:

```powershell
python backend\allow_reset.py admin
```

Then use the **Forgot password?** flow on the login screen within 24 hours.
The permission is used once and cleared after the reset. No current password
is required. Staff accounts can be allowed from **User Administration** by the
GSO-OIC, or with the same command.

### View the Source Code

The app includes a browsable source viewer at:

```text
http://localhost:8080/static/code-viewer.html
```

It lists every first-party source file and displays its contents in the
browser. Regenerate it after changing source files:

```powershell
python backend\build_code_viewer.py
```

The generated viewer is intentionally not committed; the public repository at
https://github.com/evieve24/katipunan-ams already contains every source file.

### Page partials

The single-page UI is assembled from smaller HTML files:

```text
frontend/templates/index.layout.html   page order
frontend/templates/partials/*.html     one file per screen, view, or modal
frontend/templates/index.html          generated page served by the app
```

Edit the partials, not `index.html`. Rebuild the page with:

```powershell
python backend\build_templates.py
```

The server also rebuilds `index.html` at startup. To verify the generated page
is current without writing it:

```powershell
python backend\build_templates.py --check
```

### Stop the System

Press **Ctrl + C** in the terminal running `python backend\server.py`. Then stop
MySQL in XAMPP if you no longer need it.

To create or verify the database manually, import the complete installation
script (it is safe to re-run; all tables use `IF NOT EXISTS`):

```powershell
C:\xampp\mysql\bin\mysql.exe -u root < docs\katipunan_ams_install.sql
```

Or open **phpMyAdmin → Import → `docs/katipunan_ams_install.sql`**. The script
creates `katipunan_ams` with the `utf8mb4_unicode_ci` collation and all 17
tables. Default login accounts are seeded by the Python server on first start.

### Sign-in accounts (seeded on first run)

| Username | Password | Role | Access |
| --- | --- | --- | --- |
| `admin` | `Katipunan@2026` | GSO-OIC | Full system + user administration |
| `inspector` | `Inspector@2026` | Inspectorate Personnel | View-only assets/inventory, read-only QR scanning, life cycle, maintenance report, notifications, sync |
| `gsostaff` | `GSOStaff@2026` | GSO Office Personnel | Manage assets/inventory, QR scanning, borrow, lifecycle, forecasting, backup, notifications, sync, add/edit office sections, and add personnel |
| `officehead` | `OfficeHead@2026` | Municipal Office Head | Office-scoped assets, personnel, sections, repairs, QR scanning, life cycle, maintenance report, activity log, notifications, sync; can add and edit assets, personnel, photos, and sections within their own office, but cannot delete records, generate reports, forecast procurement, or manage backups |

> **Change these passwords before deployment.** The GSO-OIC can create,
> disable, delete, and reset accounts from **User administration**, or allow a
> user to reset their own password through **Forgot password?**.
>
> Users may also **sign up** from the login screen for the Inspectorate, GSO
> Office, and Municipal Office Head roles. The account is stored in MariaDB
> with `active = 0` and cannot sign in until a GSO-OIC enables it under
> **User administration**; the GSO-OIC also receives a notification for each
> sign-up. Attempting to sign in before approval shows *"Your account is
> waiting for GSO-OIC approval."*

## Files

```text
Default Project/
├── backend/
│   ├── server.py            # Entry point (starts the HTTP server)
│   ├── config.py            # Environment, paths, roles, seed accounts
│   ├── utils.py             # Time and JSON helpers
│   ├── auth.py              # Password hashing, login throttling, audit
│   ├── db.py                # MariaDB connection wrapper and schema
│   ├── state.py             # app_state JSON helpers
│   ├── erd.py               # ERD projection and forecasting logic
│   ├── api.py               # HTTP handler, REST routes, static serving
│   ├── migrate_sqlite_to_mysql.py  # One-off legacy SQLite import
│   ├── run.bat              # Backend launcher
│   └── data/
│       └── katipunan.db     # Legacy SQLite database (backup only)
├── frontend/
│   ├── templates/
│   │   ├── index.layout.html # Page assembly manifest
│   │   ├── partials/         # One HTML source file per page section/modal
│   │   ├── index.html        # Generated single-page UI (served by the app)
│   │   ├── login.html       # Optional standalone sign-in page
│   │   └── admin.html       # User administration
│   └── static/
│       ├── manifest.json    # PWA install metadata
│       ├── sw.js            # Service worker (API calls are never cached)
│       ├── css/
│       │   ├── app.css      # Main application styles
│       │   ├── login.css    # Standalone sign-in page styles
│       │   └── admin.css    # User administration page styles
│       ├── js/
│       │   ├── app.js       # v71 core UI/data logic
│       │   ├── bootstrap.js # Session bootstrap + autosave
│       │   ├── backend-integration.js
│       │   ├── sync.js
│       │   ├── google-drive.js  # Account, storage, and Drive sync panel
│       │   ├── scan-sync.js     # IndexedDB scan queue and scan-history sync
│       │   ├── notifications.js # Role-based live notification panel
│       │   ├── procurement-forecast.js
│       │   ├── lock-type.js / lock-pin.js / settings-columns.js
│       │   ├── landing.js / sw-register.js
│       │   ├── login.js / admin.js
│       │   ├── qrcode.min.js
│       │   └── html5-qrcode.min.js
│       └── images/
│           └── icons/       # App icons (192px, 512px, maskable 512px)
├── logs/                    # Reserved for server log files
├── media/
│   └── uploads/             # Reserved for uploaded files
├── docs/
│   ├── SYSTEM_DIAGRAMS.md  # Consolidated DFD, ERD, and class diagrams
│   ├── ERD.md               # Applied ERD, table map, and Mermaid diagram
│   ├── DFD_MAPPING.md       # Implemented DFD, D1-D14 stores, processes, and table mapping
│   ├── DFD_DIAGRAM.md       # Visual updated DFD (core + final-system extensions)
│   ├── SCANNER_GEOLOCATION.md  # Scanner, GPS, map, offline queue, and scan-history design
│   ├── PANEL_DEMO_SCRIPT.md  # Role-by-role panel demonstration script
│   ├── PANEL_DEMO_SCRIPT.pdf # Downloadable PDF version of the panel script
│   ├── dfd_views.sql        # DFD-named read-only views (D1-D14)
│   ├── katipunan_ams_install.sql  # Complete CREATE DATABASE + table + view installation script
│   └── katipunan_ams_schema.sql  # Generated MariaDB schema (no data)
├── .env.example             # Copy to .env to change HOST/PORT/database settings
├── .gitignore
├── package.json
├── pyproject.toml           # Black/Ruff Python tooling configuration
├── requirements.txt         # PyMySQL
├── start.bat                # Convenience launcher (calls backend\run.bat)
└── README.md
```

| File | Purpose |
| --- | --- |
| `backend/server.py` | Entry point: assembles the page partials, initializes the database, binds the server, prints connection details. |
| `backend/build_templates.py` | Assembles `frontend/templates/index.html` from `index.layout.html` and the partials. |
| `backend/config.py` | Environment variables, filesystem paths, roles, seed accounts. |
| `backend/utils.py` | Time formatting, JSON encoding, and shared helpers. |
| `backend/auth.py` | PBKDF2 passwords, login throttling, public user data, audit trail. |
| `backend/db.py` | PyMySQL connection wrapper, schema, database creation, initialization. |
| `backend/state.py` | Helpers for reading the JSON state snapshot. |
| `backend/erd.py` | Projects state into normalized tables; life-cycle and forecast calculations. |
| `backend/api.py` | HTTP handler, REST API routes, authentication checks, static serving. |
| `backend/migrate_sqlite_to_mysql.py` | Copies the old SQLite data into MariaDB (run once). |
| `backend/run.bat` | Backend launcher. |
| `backend/data/katipunan.db` | Legacy SQLite database, kept as a backup after the migration. |
| `frontend/templates/index.html` | Generated application markup assembled from `index.layout.html` and `partials/`. |
| `frontend/templates/login.html` | Optional standalone sign-in page; the main app signs in from its landing screen. |
| `frontend/templates/admin.html` | User administration and account management (GSO-OIC only). |
| `frontend/static/css/app.css` | All application styles, themes, print styles, and responsive rules. |
| `frontend/static/js/app.js` | v71 core: data model, dashboard, assets, personnel, reports, and UI logic. |
| `frontend/static/js/bootstrap.js` | Server session bootstrap, state hydration, and write-through autosave. |
| `frontend/static/js/backend-integration.js` | In-app login, report/backup recording, logout integration. |
| `frontend/static/js/sync.js` | Local persistence, sync queue, and device sync helpers. |
| `frontend/static/js/google-drive.js` | Account panel, server/Drive storage, Google OAuth connection, sync status. |
| `frontend/static/js/scan-sync.js` | IndexedDB queue for offline scans, automatic `/api/scans` synchronization, and online/offline/pending indicators. |
| `frontend/static/js/notifications.js` | Role-based notification bell, panel, details, read state, click-through navigation, and SSE feed. |
| `frontend/static/js/procurement-forecast.js` | Procurement forecasting module. |
| `frontend/static/js/lock-type.js`, `lock-pin.js` | Screen lock type and PIN/password screens. |
| `frontend/static/js/settings-columns.js` | Settings column manager. |
| `frontend/static/js/landing.js`, `sw-register.js` | Landing animation and service-worker registration. |
| `frontend/static/manifest.json` | PWA install metadata, naming, colors, icons. |
| `frontend/static/sw.js` | Service worker: offline shell; API calls are never cached. |
| `frontend/static/images/icons/` | App icons (192px, 512px, maskable 512px). |
| `docs/ERD.md` | Applied ERD: entities, physical tables, relationships, and diagram. |
| `docs/DFD_MAPPING.md` | Implemented DFD: actors, processes 1.0–14.0, data stores D1–D14, and physical-table mapping. |
| `docs/DFD_DIAGRAM.md` | Visual updated DFD: core D1–D11 plus the D12–D14 final-system extensions. |
| `docs/SCANNER_GEOLOCATION.md` | Scanner, camera selection, GPS, maps, PWA offline queue, database, and testing details. |
| `docs/PANEL_DEMO_SCRIPT.md` | Role-by-role panel demonstration script, comparison table, and Q&A guide. |
| `docs/PANEL_DEMO_SCRIPT.pdf` | Downloadable PDF version of the panel demonstration script. |
| `docs/dfd_views.sql` | Read-only views named after the DFD data stores (`D1 User Data` … `D14 Sync Data`). |
| `docs/katipunan_ams_install.sql` | Complete installation script: creates `katipunan_ams`, all 17 tables, and the DFD views; safe to re-run. |
| `docs/katipunan_ams_schema.sql` | Generated DDL for the live schema (tables, keys, foreign keys). |
| `pyproject.toml` | Black/Ruff configuration for the Python backend. |
| `start.bat` | One-click Windows launcher. |

## How data is stored

- The application state is stored in MariaDB (database `katipunan_ams`) in the
  `app_state` table as key/value rows. This snapshot is what the v71 client
  synchronizes for fast startup and offline use.
- The domain records are also stored in normalized ERD tables: `assets`,
  `asset_lifecycle`, `maintenance_asset_report`, `procurement_forecast`,
  `borrow`, `inventory`, `asset_transfer`, `activity_log`, `report`, and
  `backup`. They are rebuilt from the snapshot on every relevant save, in the
  same transaction.
- Accounts live in `users`, bearer sessions in `sessions`, the audit trail in
  `audit`, and device sync records in `sync_events`.
- The browser keeps a copy in `localStorage` for fast startup and offline use.
- The shipped system starts with an **empty personnel and asset roster** — no
  example staff or demo equipment. Office groups, offices, and their sections
  remain defined; add each person and their accountable equipment through the
  normal **Add Personnel** / **Add Equipment** screens.
- When adding equipment from a personnel profile, the **Location** field is
  set automatically from that person's office and is read-only.
- New equipment IDs are generated automatically from the equipment type using
  short codes: `LAP-0001`, `PRN-0001`, `DSK-0001`, `CHR-0001`, etc. The
  sequence is per type and unique across all offices. The ID field is
  read-only and duplicate IDs are rejected.
- On sign-in the browser **hydrates** from the server; after that every change
  is written through to the server (debounced auto-save).
- Equipment additions and updates are persisted immediately. Every signed-in
  browser checks a tiny state-version hash every few seconds and, when another
  user changes shared data, hydrates the latest snapshot and re-renders the
  current screen **in place** — no page reload, so filters, scroll position,
  and navigation are preserved. Open forms and modals defer the refresh until
  the user finishes the current entry.
- Device-only values (`mets_pin`, `mets_password`, `mets_username`,
  `mets_lock_type`, `mets_cred_overrides`, the sync queue, the signed-in
  display name/user/department, theme, camera choice, sidebar state, and local
  sync/backup history) never leave the device and are never stored on the
  server.
- Passwords are hashed with PBKDF2-SHA256 (260,000 iterations). Sessions use
  random bearer tokens valid for 12 hours.
- Self-service password recovery uses the login screen's **Forgot password?**
  flow. The GSO-OIC must first click **Allow reset** for that account in
  **User Administration**. Permission is one-time and expires after 24 hours;
  the reset invalidates all existing sessions for that user.

## QR tags and scanning

- Each asset's **QR** button opens a printable government-property tag. New tags
  encode a public verification URL (`/asset.html?id=...`) instead of exposing
  asset data directly. Scanning with any phone camera or Google scanner opens a
  read-only page showing the asset ID, equipment, brand, model, category,
  assigned location, acquisition date, and status.
- The public page deliberately hides custodian, serial number, acquisition cost,
  remarks, last scanned location, timestamps, coordinates, and scan history.
- The in-app scanner accepts the new URL, older JSON tags, and a plain asset ID.
  Reprint older tags if you want normal phone cameras to open the public page.
- Set `PUBLIC_BASE_URL` in `.env` to the public URL used in printed tags. The
  local `.env` points at the current temporary tunnel for demos; update it when
  the tunnel changes, or use a stable domain. If omitted, the current page
  origin is used.
- **Download QR** saves the tag as a 456×586 PNG with a banner and asset label.
  On phones it opens the Share/Save sheet when supported; otherwise it
  downloads `QR_<asset-id>.png`. The download button stays visible while the
  asset details scroll, and detail rows stack on narrow screens.
- Generation uses the bundled `frontend/static/js/qrcode.min.js` at 420 px with
  Q error correction, so tags remain readable when printed and work offline.
- Scanning uses `frontend/static/js/html5-qrcode.min.js`:
  - **Mobile Scanner** page → the camera starts automatically after an office is
    selected. The camera feed appears inside the viewfinder (no separate modal
    and no Start/Stop controls).
  - On a valid tag, the **Asset detected** banner shows the office and the
    location accuracy, and **View Asset Details** becomes active.
  - If the camera cannot start, the viewfinder shows **Scanner unavailable**.
  - A public verification URL, a full JSON payload, or just the asset ID works;
    the app extracts the asset ID and resolves the remaining details from its
    own records.
- Browsers only allow camera access on `localhost` or HTTPS. If the camera
  cannot start, the scanner shows **Scanner unavailable**; put the server
  behind HTTPS for LAN scanning.

### Geolocation during scans

- Every scan requests the device's location at that moment and stores latitude,
  longitude, accuracy, and timestamp on the asset, plus the last 20 entries in
  `scanHistory`.
- The app tries a high-accuracy fix first, then a network/cell fix. A fix less
  than 90 seconds old is reused so the scan result appears immediately.
- Scans never use fabricated coordinates. If the device location is unavailable,
  the scan is saved without coordinates.
- Allow **Location** for the site in the browser and turn on the device's
  location service. On Windows: Settings → Privacy & security → Location.
- Geolocation, like the camera, needs a secure origin. Use
  `http://localhost:8080` on the server machine or HTTPS. Opening the app from
  a phone at `http://192.168.x.x:8080` will not provide location; use HTTPS for
  LAN scanning.

### Camera controls, scan history, and offline queue

- The **Mobile Scanner** starts the camera automatically after an office is
  selected. The mobile scanner itself has no Start, Stop, Scan Again, camera
  selector, upload, demo, or Close-row controls; use the topbar **✕** to exit.
  After detection, tap **View Asset Details** to open the asset.
- Office Heads and Inspectorate Personnel can scan and view asset details, but
  the **Update Status** action is hidden for them. Only GSO roles can save
  status changes.
- After an update, the **Asset Updated Successfully** summary shows the new
  status, remarks, and the attached photo when one was captured.
- The **desktop QR modal** provides a camera selector, **Start**, **Stop**, and
  **Scan Again**.
- The scanner is tuned for speed: QR-only decoding, native
  `BarcodeDetector` when the browser supports it, 30 FPS on mobile, no
  mirrored-frame pass on rear cameras, and a tighter 68–72% decode window.
  Scan results use the location already captured when the scanner opened and
  wait at most 500 ms for a new GPS fix, so a slow location lock no longer
  delays the asset screen. The mobile viewfinder is taller for easier aiming.
- The layout is responsive from phone to desktop: an off-canvas sidebar with a
  hamburger button, stacked statistics/settings grids, horizontally scrollable
  tables, full-screen mobile scanner, and 94vw modals.
- Phones and tablets force the rear camera first (`facingMode: exact
  environment`), then fall back to an ideal rear camera, a rear-labelled device,
  and finally the front camera only when no rear camera is available. Laptops
  and desktops use the available webcam/USB camera.
- After a scan, the result screen shows the **registered location** and
  **registered coordinates**, the **actual scanned coordinates**, GPS accuracy,
  scan time, a distance check, a **map preview**, **View on Map** and
  **Registered Location** links, **Retry Location**, and the **scan/location
  history**.
- To add registered coordinates to an existing asset, open the asset's
  **Edit Equipment** dialog → **Registered Coordinates** → **Use current
  location** → **Save Changes**. This is the only way to set official
  coordinates after the asset was created; scanning never changes them.
  Scan time is shown even when GPS is unavailable.
- Scans are written to **IndexedDB** first (`katipunan_ams_scans`). When online
  they are posted to `POST /api/scans`; when offline they remain queued with an
  **Offline · N queued** indicator and synchronize automatically when the
  connection returns. The sync bar also shows the pending count.
- The backend is Python; `POST /api/scans` uses parameterized PyMySQL queries
  (there is no PHP in this project). Each scan has a client-generated
  `scan_id`, so retries and offline synchronization cannot create duplicates.
- The new `asset_scan` table stores asset, user, role snapshot, latitude,
  longitude, accuracy, scan time, activity, source, device, and IP. The asset's
  official `location`, `latitude`, and `longitude` are **never changed** by a
  scan; scan coordinates live only in the history/monitoring tables.

## Google Drive backup panel

Google Drive is **optional** and is used only as a backup destination. It is
**not** a login method for the system; LGU accounts still sign in through the
app.

Open the panel from the header Google button or the Mobile Scanner profile icon.
It shows:

- A clean Google account card. When disconnected it says **Sign in with Google**.
  When connected it shows the Google name, email, avatar, and a chevron menu.
- The chevron menu provides **Add another account**, previously used accounts,
  and **Sign out of all accounts**.
- **LGU Server Storage** from `/api/storage` (database size, application data,
  and backup count), or **Google Drive Storage** after connecting.
- Live sync status and the last sync time.
- **Data Synchronization**, **Back Up to Hard Drive**, and — while connected —
  **Back Up to Google Drive**.

The user clicks **Sign in with Google**. Google's account chooser opens on every
sign-in so the user can pick an account, add another account, or sign out there.
Previously used account names and emails are remembered on this device only;
clicking one reopens Google's chooser. Access tokens are kept in memory for the
current page session only and are never written to MariaDB, `localStorage`, or
`sessionStorage`.

**Sign out of all accounts** revokes the current Google token and clears the
saved account list. Existing backups stay in Drive and LGU server sync remains
active.

Each Drive backup creates two files in **My Drive**:

| File | Purpose |
| --- | --- |
| `LGU_Assets_Backup_YYYY-MM-DD.json` | Machine-readable snapshot used by **Restore from Backup**. Keep this file. |
| `LGU_Assets_List_YYYY-MM-DD` (Google Sheet) | Human-readable inventory: asset ID, equipment, brand, model, serial, condition, category, department/office, accountable person and position, location, acquisition date and cost, remarks, last scan. |

Open the Google Sheet directly in Drive to review or print the asset and
accountability list. The JSON file is what the app restores; the sheet is a
readable companion and does not replace the JSON.

### Configure Google Drive (deployment)

The client ID configures the app only; it does **not** sign a Google account in.
Each user still connects their own account with **Sign in with Google**.

1. Create an **OAuth 2.0 Web client** in Google Cloud Console.
2. Enable the **Google Drive API** for the project.
3. Add each origin used to open the app to **Authorized JavaScript origins**, for
   example `http://localhost:8080` and any stable HTTPS domain used in production.
4. Put the client ID in `.env`:

   ```text
   GOOGLE_CLIENT_ID=1234567890-xxxx.apps.googleusercontent.com
   ```

   Then restart the server. The panel loads the public client ID from
   `GET /api/config`; there is no client-ID setup form in the panel.
5. Each user then clicks **Sign in with Google** and chooses their account.

If the OAuth app is still in **Testing** mode, only accounts listed under
**OAuth consent screen → Audience → Test users** can connect. Sign in to Google
Cloud with the account that owns the OAuth client to add test users, or publish
the app to production. Other accounts see `Error 403: access_denied` until they
are added. This Google account is only for Drive backups; normal app sign-in is
separate.

Google OAuth only works on `localhost` or HTTPS. If you see `origin_mismatch`,
add the exact origin shown in the error message. Temporary `trycloudflare.com`
links change when the tunnel restarts, so each new origin must be added to the
OAuth client, or use a stable domain for Google Drive sign-in. If the popup is
blocked, allow popups for the site.

Signing out leaves existing backups in Drive and keeps LGU server sync active.

## Role-based notifications

Every asset and inventory transaction notifies the GSO-OIC (`admin`),
Inspectorate Personnel (`inspector`), GSO Office Personnel (`gsostaff`), and
every active Municipal Office Head account assigned to the affected office.
This covers adding, editing, removing, restoring, scanning, status changes,
inventory updates, repairs, transfers, and borrow/issuance slips. Office
scoping includes sections added through section management, so assets in newly
added sections still notify the correct Office Head. Other events, such as
reports and backups, use the role and office scoping described below.

Detected activities include:

- Adding, editing, or removing an asset.
- Changing condition, location, custody, or other asset fields.
- Submitting or updating a repair request.
- Issuing/borrowing equipment, approving or rejecting a borrow, returning it,
  and daily reminders for overdue borrows.
- Transferring an asset between departments or custodians.
- Inventory scans and location updates.
- New account sign-ups, account approvals, report generation, and backups.

Each record stores the actor's name and role, action, affected asset, date and
exact time, details, and a previous/updated field table.

- The notification bell is available on the main application pages for every
  signed-in role, with **All**, **Unread**, and **Alerts** tabs, **Mark all
  read**, and a details modal.
- The Alerts tab lists under-maintenance, damaged, unserviceable, lost, and
  missing assets visible to the current role.
- Clicking a notification opens the corresponding asset, report, settings, sync,
  or account record. The small **ℹ** button opens the full change details.
- New notifications arrive through **SSE** (`/api/notifications/stream`) without
  refreshing the page; polling is used as a fallback.
- Read/unread state is stored per user account in MySQL.
- Notifications are generated only by the backend from authenticated state
  changes, asset PATCH requests, reports, backups, scans, and account actions.
  There is no client endpoint that can create notification text.
- Each user can only list, read, or mark read their own notifications.
- The account that performed the action is included in the four-role delivery.
  If the actor uses a different account, that account also receives a copy.
- The table is `notifications` in `katipunan_ams`; the UI is
  `frontend/static/js/notifications.js`.

## Office Head sign-up and access

Municipal Office Head accounts must sign up from the login screen and select
the office they handle. Each office may have only one Office Head account.
Sign-up and account creation are blocked when that office already has an
Office Head account, whether active, pending, or disabled. The account stays
inactive until a GSO-OIC approves it under **User Administration**.

When a head retires or resigns, the GSO-OIC opens **User Administration** and
uses **Replace / edit** on the existing Office Head account to update its name,
username, password, and active status for the new head. Active sessions for the
previous head are revoked when the account is changed. This keeps the office
history and notifications with the correct office. The GSO-OIC is the only role
that can update an Office Head account. The API rejects a second Office Head for
an occupied office, and a database unique key enforces the same rule. Existing
duplicate accounts were consolidated into one account per office.

When the Office Head signs in:

- `/api/state` returns only that office's staff, assets, photos, repairs,
  borrows, transfers, recycle-bin items, updates, and activity log.
- The dashboard, equipment list, search, life cycle, maintenance asset
  report, activity log, and notification alerts are limited to that office.
- Asset API lookups for another office return `404 Not Found`.
- New notifications are created for every active Office Head assigned to the
  affected office. If an office has no active Office Head account, the GSO-OIC,
  Inspectorate, and GSO Staff representatives still receive the transaction.
- Inside their own office, an Office Head can add new assets for a custodian,
  edit existing asset information and status, add and edit personnel and
  photos, add office sections, record repairs, scan QR codes, and view the
  maintenance report and activity log. Deleting personnel, sections, or assets,
  reports, forecasting, borrow, and backup remain unavailable. Their scoped
  local copy is never uploaded over the full shared state.

On a newly created database, the seeded `officehead` account is a Mayor's Office
demo account and follows the same Mayor's Office restriction. On existing
databases, manage the current Office Head account in **User Administration**.

## Database schema (ERD)

The implemented ERD is documented in [`docs/ERD.md`](docs/ERD.md). The main
tables are:

| ERD entity | Table |
| --- | --- |
| USER | `users` |
| ASSET | `assets` |
| ASSET_LIFECYCLE | `asset_lifecycle` |
| MAINTENANCE_ASSET_REPORT | `maintenance_asset_report` |
| PROCUREMENT_FORECAST | `procurement_forecast` |
| BACKUP | `backup` |
| ACTIVITY_LOG | `activity_log` |
| REPORT | `report` |
| BORROW | `borrow` |
| INVENTORY | `inventory` |
| ASSET_TRANSFER | `asset_transfer` |

Operational tables: `sessions`, `audit`, `sync_events`, `notifications`, and
`asset_scan` (per-scan location history; see
[`docs/SCANNER_GEOLOCATION.md`](docs/SCANNER_GEOLOCATION.md)).

`assets.asset_id` is the app's equipment ID (for example `HR-EQ1`). Child
tables reference it with `ON DELETE CASCADE`; user references use
`ON DELETE SET NULL` so history survives account removal. The `users` table
implements USER with `id` as `user_id`, `name` as `full_name`, the PBKDF2 hash
as `password`, and `active` as `status`.

### DFD alignment (Option 1)

The implemented DFD is documented in
[`docs/DFD_MAPPING.md`](docs/DFD_MAPPING.md). It keeps the original data stores
D1–D11 and adds D12 Scan & Location, D13 Notifications, and D14 Sync, plus
Processes 4.1, 12.0, 13.0, and 14.0.

The physical tables keep their names. Fourteen read-only views expose the same
data under the DFD store names:

`D1 User Data`, `D2 Asset Data`, `D3 Borrow Data`,
`D4 Inventory Data`, `D5 Asset Transfer Data`, `D6 Asset Life Cycle Data`,
`D7 Forecasting Data`, `D8 Maintenance Data`, `D9 Report Data`,
`D10 Activity Logs Data`, `D11 Backup Data`, `D12 Scan and Location Data`,
`D13 Notification Data`, `D14 Sync Data`.

These are **views inside `katipunan_ams`**, not 14 separate databases. They
appear in phpMyAdmin under **Views**. Because MariaDB on Windows uses
`lower_case_table_names=1`, phpMyAdmin displays them lowercase, for example
`d1 user data`; the DFD labels remain uppercase in the documentation. Quote
the names when querying manually, e.g. ``SELECT * FROM `D1 User Data`;``.

`app_state` is **not a DFD data store** — it is the backend JSON snapshot that
projects into D2–D10, so there is no D0 view.

Apply them with:

```powershell
C:\xampp\mysql\bin\mysql.exe -u root < docs\dfd_views.sql
```

They are also included in `docs/katipunan_ams_install.sql`. The application
never depends on the views and continues to use the physical tables, so they
can be dropped or recreated without affecting the system.

## Database and backups

- Database: MariaDB database `katipunan_ams` (tables created automatically).
- The old SQLite file `backend\data\katipunan.db` is kept as a backup and is no
  longer used by the server. Do not delete it until you have verified the
  MariaDB copy.
- Inspect or back up the database with **phpMyAdmin**
  (<http://localhost/phpmyadmin>) or:

  ```powershell
  & 'C:\xampp\mysql\bin\mysqldump.exe' -u root katipunan_ams > katipunan_ams.sql
  ```

- Back up from the app too: sign in as GSO-OIC and use **Settings → Google Drive
  backup**, or request a full JSON server snapshot from `GET /api/export` with a
  bearer token.
- Restore a JSON snapshot with `POST /api/import` (`{"state": ..., "replace": true}`).
- Reset all server state (GSO-OIC only):
  `POST /api/state/reset` with body `{"confirm":"RESET"}` and a bearer token.

### Moving old SQLite data (already done)

If you need to re-run or repeat the import on another machine:

```powershell
python backend\migrate_sqlite_to_mysql.py           # upsert, safe to repeat
python backend\migrate_sqlite_to_mysql.py --replace # wipe target rows first
python backend\migrate_sqlite_to_mysql.py --dry-run # preview counts only
```

The SQLite file is only read, never modified.

## LAN access (multiple offices)

By default the server binds to `127.0.0.1` (this computer only). To allow other
workstations to connect:

```powershell
$env:HOST="0.0.0.0"
$env:PORT="8080"
python backend\server.py
```

Then open `http://<server-ip>:8080/` from the other machines, and
allow Python/port 8080 through Windows Firewall.

Configuration is read from environment variables. You can also copy
`.env.example` to `.env` in the project root; the backend loads it at startup.

| Variable | Default | Meaning |
| --- | --- | --- |
| `HOST` | `127.0.0.1` | Bind address (`0.0.0.0` for LAN) |
| `PORT` | `8080` | Listen port |
| `SESSION_HOURS` | `12` | Login session lifetime in hours |
| `MAX_BODY` | `26214400` | Maximum request body size in bytes |
| `DB_HOST` | `127.0.0.1` | MariaDB host |
| `DB_PORT` | `3306` | MariaDB port |
| `DB_USER` | `root` | MariaDB user |
| `DB_PASSWORD` | *(empty)* | MariaDB password (XAMPP default is empty) |
| `DB_NAME` | `katipunan_ams` | Application database name |
| `GOOGLE_CLIENT_ID` | *(empty)* | Optional Google OAuth Web client ID for Drive uploads |

## API summary

All routes except `/api/health`, `/api/auth/login`, and `/api/auth/register`
require `Authorization: Bearer <token>`.

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Server liveness |
| POST | `/api/auth/login` | Sign in, returns token + user |
| POST | `/api/auth/register` | Self sign-up (Inspectorate, GSO Office, Municipal Office Head); pending GSO-OIC approval |
| POST | `/api/auth/logout` | End the session |
| GET | `/api/auth/me` | Current user |
| GET | `/api/config` | Public configuration (Google client ID) |
| POST | `/api/config` | Save the Google OAuth client ID (GSO-OIC) |
| POST | `/api/auth/password` | Change own password |
| POST | `/api/auth/password-reset` | Complete a self-service reset after GSO-OIC permission |
| GET | `/api/state/version` | Lightweight content-hash version for cross-user refresh |
| GET | `/api/state` | Full application state (`version`, `updated_at`) |
| PUT | `/api/state` | Save state keys (`{"updates":{...}}`) |
| POST | `/api/state/reset` | Wipe state (GSO-OIC, `{"confirm":"RESET"}`) |
| GET | `/api/assets` | Flattened asset list (`q`, `status`, `dept`, `limit`, `offset`) |
| GET | `/api/assets/next-id` | Globally unique next asset ID for a type prefix |
| GET | `/api/public/assets/{id}` | Public read-only verification data (safe fields only) |
| GET | `/api/assets/{id}` | Asset detail with repairs/transfers/borrows |
| PATCH | `/api/assets/{id}` | Update status, location, amount, date, remarks, brand, model |
| POST | `/api/officehead/assets` | Add an asset for a custodian in the Office Head's office |
| POST | `/api/officehead/personnel` | Add or edit personnel, including photos, in the Office Head's office |
| POST | `/api/officehead/sections` | Add an office section inside the Office Head's office |
| POST | `/api/officehead/repairs` | Record a repair for an asset in the Office Head's office |
| POST | `/api/scans` | Save one QR scan (idempotent `scan_id`; validated coordinates) |
| GET | `/api/scans` | Asset scan and location history (`asset_id`, `limit`) |
| GET | `/api/stats` | Asset / personnel / repair totals |
| GET | `/api/storage` | Database, application-state, and backup storage totals |
| GET | `/api/notifications` | Role-scoped notifications for the signed-in user (`limit`, `unread`) |
| GET | `/api/notifications/stream` | Real-time SSE notification stream for the signed-in user |
| POST | `/api/notifications/{id}/read` | Mark one of the signed-in user's notifications read |
| POST | `/api/notifications/read-all` | Mark all of the signed-in user's notifications read |
| GET | `/api/activity` | Activity log |
| POST | `/api/sync` | Record device sync events |
| GET/POST | `/api/users` | List / create accounts (GSO-OIC) |
| PATCH/DELETE | `/api/users/{id}` | Update / delete an account (GSO-OIC) |
| GET | `/api/audit` | Server audit log (GSO-OIC) |
| GET | `/api/reports/summary` | Per-department report summary |
| POST | `/api/reports` | Record a generated report (`{"type","period","filePath"}`) |
| POST | `/api/backups` | Record a completed backup (`{"fileName","storageType"}`) |
| GET | `/api/export` | Download JSON backup (GSO-OIC) |
| POST | `/api/import` | Import JSON backup (GSO-OIC) |

## What is included

- Dashboard with live totals for offices, sections, personnel, equipment, and
  assets needing attention. Every total is recalculated from the shared office,
  section, personnel, and asset data and refreshes automatically after any add,
  edit, delete, transfer, repair, borrow, return, restore, or personnel/section
  change. Total Offices counts registered offices; the Admin Office card groups
  municipal admin sections and is included in the section/personnel/equipment
  totals but not counted as a separate registered office. The Needs Attention
  card counts assets that are not Serviceable (under maintenance, damaged,
  unserviceable, lost, or missing), so marking any asset Serviceable immediately
  reduces it. The Records Summary also refreshes, separates under-maintenance
  assets from other issues, and counts outstanding borrow slips with the total
  in its sub-label.
- Department → Office → Section hierarchy throughout the interface. The four
  built-in departments are Municipal, Operational, Social Services, and Utility;
  offices belong to a department, and sections belong to an office. Additional
  departments and offices persist in shared state. **Manage Offices** in Settings
  opens a modal to add, rename, or delete offices by department, and includes an
  **Unassigned offices** list for cleanup. Every office has a Delete action;
  offices that still contain sections or personnel must be emptied first.
  Deleting a department removes its empty custom offices and keeps offices with
  data as unassigned. **Manage
  Departments** handles the department list. Offices appear as plain sidebar
  links under their department with a section count. Self-service Change Password
  was removed; passwords are managed through User Administration and Forgot
  Password.
- Offices, sections, personnel profiles, and equipment records.
- Equipment master list with QR tag generation, photos, and status.
- QR scanning (camera) plus location capture (geolocation).
- Accountability chain / transfer history.
- Repair and maintenance logs with cost totals.
- Borrow / issuance slips with return tracking.
- GSO Records: audit alerts, transfers, repairs, borrows.
- Procurement Forecasting with inflation and replacement windows.
- Asset Life Cycle monitoring.
- Reports, CSV export, activity log, recycle bin.
- All report generation is centralized in the Reports Center: serviceable, unserviceable, by office, equipment master list, PPE, semi-expendable, and procurement forecast reports. Each report opens in a preview window and automatically opens the browser print dialog; click **Print Report** in the preview to print again or **Close** to cancel. In the print dialog, select a physical printer under **Destination** — choosing **Microsoft Print to PDF** saves a PDF file instead of printing. Only printers currently connected to the computer appear in that list.
- Role-based permissions (GSO-OIC, Inspectorate, GSO Staff, Office Head).
  GSO Office Personnel can manage assets and inventory, scan QR codes, manage
  borrow/issuance, monitor asset life cycle, use procurement forecasting,
  create backups, receive notifications, sync data, add and edit office
  sections, and add personnel records. Municipal Office
  Heads can add/edit assets, add/edit personnel and photos, add office
  sections, and record repairs inside their own office, and view its
  maintenance report and activity log. Deleting personnel, sections, or assets
  remains restricted to the GSO-OIC.
- GSO Office Personnel do not have the Reports Center, GSO Records, activity
  log, user administration, transfer entry, repair entry, or general system
  settings. They may add and edit office sections and add personnel records.
  Their Settings entry is limited to the Backup panel.
- Municipal Office Heads are limited to office-scoped asset management, QR
  tags and scanning, asset life cycle monitoring, the maintenance asset report,
  activity log, notifications, and sync. They may add and edit assets and
  asset status, scan and view asset details, add/edit personnel and photos, add
  sections, and record repairs inside their office. Reports, procurement
  forecasting, borrow, deleting personnel or sections, and backup are not
  available.
- Inspectorate Personnel are strictly view-only: asset and inventory views,
  read-only QR scanning to view asset details, asset life cycle monitoring,
  maintenance asset report, notifications, and sync status. They cannot update
  assets or statuses, record repairs, borrow/transfer, access the Reports
  Center, activity log, settings, or other office-management features.
- Dark mode, search, backup/restore, sync center.
- Search totals and a matching-assets summary by type for each search.
- Server-side authentication, audit trail, and account administration.
- **Role-based notifications** for asset actions, approvals, reports, backups, scans, and reminders, with real-time updates, read/unread status, click-through navigation, and full previous/updated details.
- Offline support and installable PWA (reads the last synced copy).

## Notes

- **Start MySQL in XAMPP before the server.** If MariaDB is not running, the
  backend stops with a clear message instead of silently losing data.
- The dataset that was in SQLite was migrated into MariaDB, so every module
  already has data to show. Use **Life Cycle > Remove example data** to clear
  the seeded demo values.
- Internet is needed the first time to load the Google Fonts, Tabler icons,
  QRCode.js, and Chart.js CDNs. After that the service worker caches them.
- If the server is unreachable, the app still opens offline using the last
  synced data; the cloud indicator shows `Cloud: offline` and retries saves.
