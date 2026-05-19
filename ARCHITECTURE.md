# Architecture

```mermaid
flowchart LR
  Browser[Web Browser] --> App[AtomGoals Static Portal]
  App --> Store[LocalStorage Demo Data]
  App --> Csv[CSV Export]

  Employee[Employee] --> App
  Manager[Manager L1] --> App
  Admin[Admin / HR] --> App

  App --> Goals[Goal Lifecycle]
  Goals --> Draft[Draft]
  Goals --> Submitted[Submitted]
  Goals --> Approved[Approved and Locked]
  Goals --> Returned[Returned for Rework]

  App --> Checkins[Quarterly Check-ins]
  Checkins --> Score[System Progress Score]
  Checkins --> Comments[Structured Comments]

  App --> Governance[Governance]
  Governance --> Audit[Audit Trail]
  Governance --> Escalations[Escalation Log]
  Governance --> Dashboard[Completion Dashboard]
```

## Production Version

For a production deployment, the static frontend can be backed by:

- Authentication: Microsoft Entra ID SSO with role mapping from group membership.
- API: Node.js, .NET, Java, or Python service with role-based access controls.
- Database: PostgreSQL tables for users, org hierarchy, cycles, goals, approvals, check-ins, audit events, and escalation rules.
- Notifications: email and Microsoft Teams adaptive cards for submissions, approvals, returns, reminders, and escalations.
- Jobs: scheduled workers for cycle windows, reminders, escalation chains, and dashboard refreshes.
- Intelligence layer: rule-based nudges first, later upgraded to AI-assisted goal quality checks, manager summaries, and risk explanations.

## Core Data Model

- `users`: employee profile, role, department, manager relationship.
- `cycles`: annual and quarterly windows.
- `goals`: owner, thrust area, title, UoM, target, weightage, approval status, shared KPI group.
- `checkins`: quarter, actual achievement, status, comment, calculated progress.
- `audit_events`: actor, action, timestamp, affected record.
- `escalations`: condition, level, owner, current status.

## Scoring Logic

- Min UoM: `actual / target`, capped at 100%.
- Max UoM: `target / actual`, capped at 100%.
- Timeline UoM: 100% if completed on or before deadline, otherwise partial.
- Zero UoM: 100% if actual is zero, otherwise 0%.

## Differentiated Experience

- Employee: guided goal sheet builder with weightage readiness and next action nudges.
- Manager: approval queue with risk context before goals are locked.
- Admin / HR: control tower for completion, exceptions, audit history, and exports.
- Evaluator: one role switcher demonstrates the complete employee-manager-admin journey without needing separate accounts.
