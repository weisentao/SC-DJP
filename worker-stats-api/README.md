# Worker Stats API

Production factory worker workload statistics backend.

## Run

```powershell
cd D:\SC-DJP\worker-stats-api
npm test
npm start
```

Default URL: `http://localhost:3000`

The API uses only Node built-in modules, so no dependency install is required.
JSON persistence is stored in `data/db.json`.

## Seed Accounts

| Username | Password | Roles |
| --- | --- | --- |
| `admin` | `Admin@123456` | `system_admin` |
| `manager01` | `Manager@123456` | `workshop_manager`, workshop 01 |
| `stat01` | `Stat@123456` | `statistician`, workshop 01 |
| `leader0101` | `Leader@123456` | `team_leader`, team 0101 |
| `worker0101002` | `Worker@123456` | `worker` |

Use `POST /api/auth/login` and pass the returned token as:

```http
Authorization: Bearer <token>
```

## Core Routes

- `GET /health`, `GET /api/health`
- `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `GET/POST/PUT/PATCH/DELETE /api/workshops`
- `GET/POST/PUT/PATCH/DELETE /api/teams`
- `GET/POST/PUT/PATCH/DELETE /api/workers`
- `GET/POST/PUT/PATCH/DELETE /api/processes`
- `GET/POST /api/settings`
- `GET /api/audit-logs`
- `GET/POST/PATCH/DELETE /api/work-records`
- Mobile sync: `GET /api/work-records/status-options`, `POST /api/work-records/qr/parse`, `POST /api/mobile/qr/parse`, `POST /api/mobile/work-records/sync`
- Approval/change flow: `/api/work-records/:id/team-review`, `/api/work-records/:id/workshop-review`, `/api/work-records/:id/change-requests`, `/api/work-records/:id/delete-requests`, `/api/change-requests/:id/review`
- Statistics/reports/import/backups: see `src/app.js`

## Mobile Work Record Contract

### QR parse

`POST /api/work-records/qr/parse`

```json
{
  "code": "worker=0101002;process=CUT;shift=day;date=2026-05-13"
}
```

Success response:

```json
{
  "valid": true,
  "fields": {
    "workerCode": "0101002",
    "workerId": "wrk-0101002",
    "processCode": "CUT",
    "processId": "proc-cut",
    "shift": "day",
    "workDate": "2026-05-13"
  },
  "errors": []
}
```

Invalid QR codes still return HTTP 200 with `valid: false`; `errors[].code` includes values such as `QR_EXPIRED`, `WORKER_NOT_FOUND`, `WORKER_DISABLED`, `PROCESS_NOT_FOUND`, `PROCESS_INACTIVE`, `PROCESS_SCOPE_CONFLICT`, `SHIFT_REQUIRED`.

### Offline sync

`POST /api/mobile/work-records/sync`

```json
{
  "batchId": "mobile-batch-001",
  "records": [
    {
      "clientRecordId": "local-001",
      "workerId": "wrk-0101002",
      "workType": "piece",
      "workDate": "2026-05-13",
      "shift": "day",
      "workshopId": "wsp-01",
      "teamId": "team-0101",
      "processId": "proc-cut",
      "completedQty": 100,
      "qualifiedQty": 95
    }
  ]
}
```

Rules:

- `clientRecordId` is required and idempotent.
- Replaying the same local record returns `IDEMPOTENT_REPLAY`.
- If the server record is still `pending_team_review`, `team_rejected`, or `workshop_rejected`, the latest mobile submission overwrites it and resets to `pending_team_review`.
- If the server record is `pending_workshop_review`, `effective`, `change_pending`, or `delete_pending`, the API returns a conflict instead of overwriting.
- Conflict items include `localRecord`, `serverRecord`, `differenceFields`, and `allowedActions`.

### Work record statuses

Canonical server statuses:

| Status | Meaning |
| --- | --- |
| `pending_team_review` | Waiting for team leader review |
| `team_rejected` | Rejected by team leader |
| `pending_workshop_review` | Waiting for workshop manager review |
| `workshop_rejected` | Rejected by workshop manager |
| `effective` | Approved and included in statistics |
| `change_pending` | Effective record has pending change request |
| `delete_pending` | Effective record has pending delete request |
| `voided` | Voided/deleted record |

Legacy compatibility mapping:

| Legacy/frontend value | Canonical value |
| --- | --- |
| `draft` | `pending_team_review` |
| `pending_team_approval` | `pending_team_review` |
| `team_pending` | `pending_team_review` |
| `pending_workshop_approval` | `pending_workshop_review` |
| `supervisor_pending` | `pending_workshop_review` |
| `approved` | `effective` |

## Implemented Rules

- Worker code is generated as workshop 2 digits + team 2 digits + 3-digit sequence, for example `0101003`.
- Worker code cannot be supplied on create and cannot be changed on update.
- Workshop codes and team codes are unique; team code uniqueness is scoped to workshop.
- Processes can be shared by multiple workshops through `workshopIds`.
- Team leader must reference an existing worker in the same team.
- Soft delete/status rules block deleting workshops with teams, teams with workers, and used workers/processes.
- Role and data-scope checks are enforced server-side. Statistician access is limited to their own workshop.
- Login, logout, CRUD, soft delete, approval, backup, and failed login events are written to audit logs.

## Tests

```powershell
npm test
```

Current suite covers auth, base data permissions, generated worker code, work-record approval/change/delete flows, statistics, reports, import/migration, backup, and audit traceability.
