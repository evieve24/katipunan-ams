# Panel Demonstration Script — All Roles

**System:** QR Code-Based Asset Management System with Procurement Forecasting  
**LGU:** Local Government Unit of Katipunan, Zamboanga del Norte  
**Suggested duration:** 8–12 minutes  
**Last updated:** December 7, 2026

This document provides a role-by-role presentation script for panel demonstrations. Each section can be used independently or combined into one full walkthrough.

---

## 1. Before the Demo

Prepare the following:

1. Start MariaDB and the backend server.
2. Open the system in a browser.
3. Prepare one sample office, section, personnel record, and equipment record.
4. Have one account ready for each role.
5. For the Office Head demo, use an office with an assigned Office Head account — for example, Budget or Engineering.
6. Do not display passwords on screen.

---

## 2. Common Opening Script

> “Good morning, panelists. We are presenting the **QR Code-Based Asset Management System with Procurement Forecasting** for the Local Government Unit of Katipunan, Zamboanga del Norte.
>
> The system centralizes asset and personnel records, tracks accountability through QR codes, automatically calculates totals, and supports procurement planning using asset condition, useful life, repair history, and maintenance cost.
>
> It has four roles: GSO-OIC, GSO Office Personnel, Municipal Office Head, and Inspectorate Personnel. Each role has a different scope and level of access.”

---

## 3. Role 1 — GSO-OIC

### Purpose

The GSO-OIC is the system administrator and has full access to all offices, records, reports, users, backups, and settings.

### 3.1 Login

**Do:** Sign in as GSO-OIC.

> “The GSO-OIC has full system access. This role manages the whole LGU setup, user accounts, reports, backups, and all office records.”

### 3.2 Dashboard

**Do:** Open the dashboard.

> “The dashboard automatically calculates the total offices, total sections, total personnel, total equipment, and assets needing attention.
>
> The counts are not manually entered. They are recalculated from the office, section, personnel, and equipment records and update after every change.”

**Point to the chart and Records Summary.**

> “The chart shows the condition of all assets, while the Records Summary shows transfers, repairs, borrow slips, and recent updates.”

### 3.3 Office → Section → Personnel → Equipment

**Do:** Open **Municipal Department → Budget Office → Budget Preparation**.

> “The system follows the LGU hierarchy: Department, Office, Section, Personnel, and Equipment.
>
> This allows the LGU to identify not only where an asset is, but also who is accountable for it.”

### 3.4 Add and Edit Personnel

**Do:** Click **＋ Add Personnel**, fill in a sample record, and save. Then open the personnel profile and show **Edit Info**.

> “The GSO-OIC can add and edit personnel records. Personnel are assigned to a section so that asset accountability is clear.”

### 3.5 Add and Edit Equipment

**Do:** Open a personnel profile, click **＋ Add Equipment**, fill in the details, and save.

> “Equipment is assigned to a custodian. The system records the item ID, name, brand, model, serial number, acquisition date, useful life, amount, location, and status.”

**Do:** Click the edit pencil, change a remark or status, and save.

> “Authorized users can edit asset information. The dashboard and Needs Attention count update automatically after the change.”

### 3.6 QR Code

**Do:** Open an asset and show its QR code.

> “Each asset has a QR code that can be printed and attached to the item. Scanning the code shows the asset details, custodian, office, and condition.
>
> Scans also record the time, user, device, and location when available, which supports physical inventory and accountability.”

### 3.7 Repairs, Transfers, and Borrow Slips

**Do:** Open **GSO Records**.

> “The GSO-OIC can record repairs, transfers, and borrow slips.
>
> Repairs record the maintenance type, cost, technician, and status. Transfers record the previous and new office. Borrow slips track who borrowed an item and whether it was returned.”

### 3.8 Procurement Forecast

**Do:** Open **Procurement Forecast**.

> “The Procurement Forecast ranks assets by replacement urgency.
>
> It uses four factors: 40 points for useful life consumed, 30 points for condition, 15 points for repair frequency, and 15 points for repair cost relative to acquisition cost.
>
> The result is a score from 0 to 100, with priority levels from Low to Critical. The system also estimates replacement cost and recommends a forecast period.”

### 3.9 Asset Life Cycle

**Do:** Open **Asset Life Cycle Monitoring**.

> “This module shows whether an asset is in service, near end of life, under repair, end of life, lost or missing, or lacking enough data.
>
> It uses acquisition date and useful life to calculate remaining life.”

### 3.10 Reports Center

**Do:** Open **Reports Center**.

> “The GSO-OIC can generate printable reports such as the Serviceable Assets Report, Unserviceable Assets Report, Report by Office, PPE Report, Semi-Expendable Report, Equipment Master List, and Procurement Forecast Report.”

### 3.11 User Administration

**Do:** Open **User Administration**.

> “This page manages user accounts, roles, offices, passwords, and account status.
>
> We enforce one Municipal Office Head account per office. When a head changes, the GSO-OIC replaces the existing account instead of creating a duplicate.
>
> The search bar allows the administrator to find an account by name, username, role, or office.”

### 3.12 Settings, Backup, and Sync

**Do:** Open **Settings**.

> “The GSO-OIC can manage offices, departments, backups, synchronization, the activity log, and the recycle bin.
>
> Backups can be stored on the server, downloaded to a hard drive, or uploaded to Google Drive when configured.”

### Closing Line for GSO-OIC

> “The GSO-OIC has full control because this role is responsible for LGU-wide records, accountability, reporting, and system administration.”

---

## 4. Role 2 — GSO Office Personnel

### Purpose

GSO Office Personnel handle day-to-day asset and inventory operations but do not have administrative control over users, reports, or the full audit trail.

### 4.1 Login

**Do:** Sign in as GSO Office Personnel.

> “GSO Office Personnel support the daily inventory work. They can manage assets, sections, personnel, QR scanning, borrow slips, forecasting, lifecycle monitoring, backup, and synchronization.”

### 4.2 Dashboard

**Do:** Open the dashboard.

> “The dashboard shows the same live totals, condition chart, and records summary. The numbers update automatically as records change.”

### 4.3 Office and Section Management

**Do:** Open an office and show its sections.

> “GSO Office Personnel can add and edit office sections and add personnel. This supports the preparation and maintenance of office records.”

### 4.4 Personnel

**Do:** Open a section and show **＋ Add Personnel**.

> “Personnel can be added inside a section. Their records are linked to the office and to the equipment assigned to them.”

### 4.5 Equipment

**Do:** Open a personnel profile and show **＋ Add Equipment** and the edit pencil.

> “GSO Office Personnel can add and edit equipment records and update asset status. The dashboard totals and Needs Attention count change automatically.”

### 4.6 QR and Borrow

**Do:** Show the QR button and the Borrow action.

> “This role can generate QR codes, scan assets, and record borrow slips. Borrowed items remain tracked until they are returned.”

### 4.7 Forecast and Life Cycle

**Do:** Open **Procurement Forecast** and **Asset Life Cycle Monitoring**.

> “GSO Office Personnel can view the procurement forecast and lifecycle stages to support inventory monitoring and replacement planning.”

### 4.8 Backup and Sync

**Do:** Open the backup or sync panel.

> “This role can create backups and check synchronization status.”

### Restrictions

> “GSO Office Personnel cannot manage user accounts, generate official reports, view the full activity log, or perform GSO-OIC-only administration tasks.”

### Closing Line for GSO Office Personnel

> “This role handles the operational workload: maintaining records, adding personnel and equipment, scanning assets, and supporting inventory and procurement preparation.”

---

## 5. Role 3 — Municipal Office Head

### Purpose

The Municipal Office Head manages records only for their own office.

### 5.1 Login

**Do:** Sign in using the Office Head account assigned to the demo office.

> “The Municipal Office Head is restricted to one office. The server itself limits the data returned to that office, so this is not only a display filter.”

### 5.2 Dashboard

**Do:** Open the dashboard.

> “The Office Head sees only their own office’s sections, personnel, equipment, and activity.
>
> The totals are recalculated automatically, but they are scoped to that office.”

### 5.3 Office → Section → Personnel

**Do:** Open the assigned office and one section.

> “The Office Head can view the sections and personnel under their office.”

### 5.4 Add and Edit Personnel

**Do:** Click **＋ Add Personnel**, create a sample record, then open the edit form.

> “Office Heads can add personnel, including the first personnel record in an empty section.
>
> They can also edit personnel information inside their own office.”

### 5.5 Add and Edit Equipment

**Do:** Open a personnel profile, add equipment, then edit it.

> “Office Heads can add and edit equipment and update its status. This allows them to keep their office inventory current without waiting for the GSO.”

### 5.6 Add Sections and Record Repairs

**Do:** Show the option to add a section and open the repair record.

> “They can add sections and record repairs for assets in their office.”

### 5.7 QR and Life Cycle

**Do:** Show the QR code and lifecycle page.

> “They can generate and scan QR codes and monitor the lifecycle of their office assets.”

### 5.8 Activity Log and Notifications

**Do:** Open the activity log or notification panel.

> “Office Heads see the activity and notifications relevant to their office.”

### Restrictions

> “An Office Head cannot delete records, manage other offices, generate reports, access procurement forecasting, create backups, or manage user accounts.
>
> These restrictions are enforced on the server, not only by hiding buttons.”

### Closing Line for Municipal Office Head

> “This role gives each office control over its own records while preserving central oversight and accountability.”

---

## 6. Role 4 — Inspectorate Personnel

### Purpose

Inspectorate Personnel are a verification and monitoring role. They can view records and scan assets but cannot change data.

### 6.1 Login

**Do:** Sign in as Inspectorate Personnel.

> “The Inspectorate role is view-only. It is designed for verification, monitoring, and inspection without the ability to alter official records.”

### 6.2 Dashboard and Offices

**Do:** Open the dashboard and browse several offices.

> “Inspectorate Personnel can view the dashboard, offices, sections, personnel profiles, and equipment records.”

### 6.3 Search and Asset Details

**Do:** Use the search bar and open an asset.

> “They can search for personnel and equipment and review asset details, status, custodian, and location.”

### 6.4 QR Scanning

**Do:** Open the QR scanner and scan an asset.

> “They can scan QR codes to view asset information. Scanning is read-only; it does not change the asset’s status or record.”

### 6.5 Life Cycle and GSO Records

**Do:** Open **Asset Life Cycle Monitoring** and **GSO Records**.

> “They can review lifecycle information and read repair, transfer, and borrow records for verification.”

### 6.6 Sync and Notifications

**Do:** Open the sync center or notifications.

> “They can check synchronization status and receive notifications, but they cannot modify shared data.”

### Restrictions

> “Inspectorate Personnel cannot add, edit, delete, transfer, repair, borrow, forecast, back up, manage users, or change asset status.”

### Closing Line for Inspectorate Personnel

> “This role supports transparency and verification while protecting the integrity of official records.”

---

## 7. Role Comparison Summary

| Capability | GSO-OIC | GSO Office Personnel | Municipal Office Head | Inspectorate |
|---|---|---|---|---|
| Dashboard totals | All offices | All offices | Own office only | View only |
| Add/edit equipment | Yes | Yes | Own office | No |
| Add/edit personnel | Yes | Add personnel | Own office | No |
| Office sections | Full management | Add/edit sections | Add sections | View only |
| QR scanning | Yes | Yes | Own office | View only |
| Repairs | Yes | No | Own office | View only |
| Transfers | Yes | No | No | View only |
| Borrow slips | Yes | Yes | No | View only |
| Procurement forecast | Yes | Yes | No | No |
| Life cycle | Yes | Yes | Yes | Yes |
| Reports | Yes | No | No | No |
| User administration | Yes | No | No | No |
| Backup | Yes | Yes | No | No |
| Activity log | Full | No | Own office | No |
| Recycle bin | Yes | No | No | No |

---

## 8. Suggested 10-Minute Live Sequence

If time is limited:

1. **GSO-OIC** — dashboard, equipment add/edit, QR, forecast, reports.
2. **Municipal Office Head** — office-scoped dashboard and own-office add/edit.
3. **Inspectorate** — read-only viewing and QR verification.
4. **GSO Office Personnel** — briefly explain the operational role.

---

## 9. Closing Script

> “In summary, the system gives each role the access it needs while protecting the integrity of LGU records.
>
> The GSO-OIC manages the whole system, GSO Office Personnel handle daily inventory operations, Municipal Office Heads manage their own offices, and Inspectorate Personnel provide independent verification.
>
> With QR-based tracking, automatic totals, role-based security, and procurement forecasting, the LGU gains a single source of truth for asset accountability and planning.”

---

## 10. Quick Q&A for Panelists

**Why use QR codes instead of manual inventory?**  
QR codes make physical verification faster and connect each scan to the asset, user, time, and location.

**How is the procurement score computed?**  
It is a 0–100 replacement-urgency score: 40 points for life consumed, 30 for condition, 15 for repair frequency, and 15 for repair cost relative to acquisition cost. It is decision support, not an automatic purchase order.

**What happens if the internet is down?**  
The last signed-in account can continue using cached data. Changes are queued and synchronized when the server is reachable. Switching to a different role requires the server.

**How is data secured?**  
Passwords are hashed, sessions are server-based, actions are logged, and role restrictions are validated on the backend.

**Why only one Office Head account per office?**  
It prevents duplicate accountability. When a head changes, the GSO-OIC replaces the existing account so the office history and notifications remain with the correct office.

**Can Office Heads edit assets and personnel?**  
Yes. They can add and edit equipment and personnel inside their own office, including the first personnel record in an empty section.

**Why does the dashboard show 20 offices instead of 21?**  
Twenty are registered offices. The Admin Office is a grouping for municipal admin sections, so it is shown separately and is not counted as a registered office.

**What are the limitations or future improvements?**  
Possible improvements include scheduled backups, SMS or email alerts, a dedicated mobile app, procurement integration, and additional audit retention controls.

**What database did you use and why?**  
MariaDB, because it is relational, supports concurrent users, and fits the office–section–personnel–asset hierarchy.
