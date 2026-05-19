# AtomGoals

In-house Goal Setting & Tracking Portal for AtomQuest Hackathon 1.0.

## Live Demo

Add deployed URL here:

```text
https://atomgoals-atomberg.netlify.app
```

## Source Code

Add repository URL here:

```text
https://github.com/khyatigoyal06/atomgoals
```

## How To Run Locally

Open `index.html` in any modern web browser.

No backend setup or dependency installation is required for the demo version.

## Demo Access

Use the role switcher in the top navigation to view all required user journeys:

- Employee
- Manager
- Admin / HR

## Core Features

- Employee goal creation and submission
- Thrust area, goal title, description, UoM, target, and weightage capture
- Validation for 100% total weightage
- Minimum 10% weightage per goal
- Maximum 8 goals per employee
- Manager approval and return-for-rework workflow
- Approved goal locking
- Admin / HR unlock capability
- Shared KPI push from Admin / HR to multiple employees
- Shared KPI achievement sync across linked goal sheets
- Quarterly achievement check-ins
- Planned vs actual tracking
- Status tracking: Not Started, On Track, Completed
- System-computed progress score by UoM type
- Manager check-in comments
- Completion dashboard
- Achievement report with CSV export
- Audit trail for goal and approval changes
- Escalation log for pending actions

## User Journeys To Demonstrate

1. Select `Employee`.
2. Open `Goals`.
3. Create or edit a goal.
4. Submit a goal sheet after weightage validation.
5. Select `Manager`.
6. Open `Approvals`.
7. Approve or return submitted goals.
8. Select `Employee` again.
9. Open `Check-ins`.
10. Add quarterly achievement updates.
11. Select `Admin / HR`.
12. Open `Admin`.
13. Review completion dashboard, audit trail, escalation log, and CSV export.

## Architecture

Architecture details are available in `ARCHITECTURE.md`.

## Tech Stack

- HTML
- CSS
- JavaScript
- Browser localStorage for demo data persistence

## Submission Deliverables

- Live / hosted demo URL
- Source code repository link
- Architecture diagram or document
- Working demo covering Employee, Manager, and Admin / HR journeys
