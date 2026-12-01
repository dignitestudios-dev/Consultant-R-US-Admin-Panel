# Admin revamp: frontend changelog

Base API prefix: `/admin` for admin operations and `/auth` for password flows. Admin routes require `Authorization: Bearer <admin-token>`. All successful responses are wrapped as:

```json
{
  "success": true,
  "message": "...",
  "data": {},
  "pagination": {}
}
```

For non-paginated routes, `pagination` is `{}`. Paginated routes return pagination at the top level. Use the list row `_id` for detail/action routes; `signUpRecord` is the related account ID.

## What changed

| Area | Before | Now |
| --- | --- | --- |
| Dashboard | `/admin/admin-dashboard` mixed a user list with a combined active-user count. Several cards were empty and charts were sample data. | `/admin/admin-dashboard` returns live stats and recent activity. `/admin/admin-dashboard/graphs` returns real signup, subscription, and activity series. |
| Users | The dashboard API returned the user list without server-side search or filters. Admin delete hard-deleted user records. | `/admin/users` is a separate paginated list with server-side search, filters, sorting, status counts, and subscription labels. User deletion is removed; suspend/unsuspend preserves data. Approval and rejection send email and push notifications. |
| Companies | `/admin/get-contractors` had status filtering without search or screen pagination. Approval was the only review action. | `/admin/companies` adds search, filters, sorting, pagination, and status counts. Admins can approve, reject with an optional reason, or soft-delete. Approval/rejection send email and push notifications. |
| Push notifications | `/admin/get-admin-notifications` returned the full history; creation sent to everyone. | `/admin/notifications` supports paging, search, audience and sent-date filters. Creation targets all users, consultants, or companies, and history records recipient and successful-delivery counts. |
| Admin passwords | Only the generic forgot/verify routes were available; OTP verification returned a normal session token. | Admin-specific forgot/verify routes were added. OTP verification returns a one-time reset-only token (10-minute expiry); password reset requires confirmation. Change-password requires current and confirmed new passwords. |

## Shared list behavior

- `page` defaults to `1`.
- `limit` defaults to `20`; accepted values are `10`, `20`, and `50`.
- Search is a case-insensitive partial match performed server-side before pagination.
- List responses include `pagination: { currentPage, itemsPerPage, totalItems, totalPages }`.
- `counts` reflect search and other active filters, while ignoring the selected status tab.
- Dates are inclusive through the end of the `toDate` day (UTC).

## Dashboard

### `GET /admin/admin-dashboard`

No query or body. Returns verified, non-deleted account totals, joins in the last 30 days, pending company approvals, active consultant subscriptions, and five recent consultants and companies.

```json
{
  "success": true,
  "message": "Admin dashboard stats fetched successfully",
  "data": {
    "stats": {
      "totalConsultants": 120,
      "consultantsJoinedLast30Days": 8,
      "totalCompanies": 24,
      "companiesJoinedLast30Days": 2,
      "pendingApprovals": 5,
      "activeSubscriptions": 42
    },
    "recentActivity": {
      "consultants": [{ "fullName": "Alex Example", "email": "alex@example.com", "joinedAt": "2026-11-20T10:00:00.000Z", "status": "pending" }],
      "companies": [{ "fullName": "Northstar LLC", "email": "team@northstar.example", "joinedAt": "2026-11-19T10:00:00.000Z", "status": "approved" }]
    }
  },
  "pagination": {}
}
```

### `GET /admin/admin-dashboard/graphs?period=last30days`

`period` accepts `last30days`, `last6months`, or `last12months` (also `30d`, `6m`, `12m`). Defaults to `last30days`. The 30-day range returns daily buckets; month ranges return monthly buckets.

```json
{
  "success": true,
  "message": "Dashboard graphs fetched successfully",
  "data": {
    "period": "last30days",
    "signups": [{ "date": "2026-11-30", "consultants": 2, "companies": 1 }],
    "subscriptions": { "active": 42, "expired": 10, "never": 68 },
    "profileViews": [{ "date": "2026-11-30", "count": 14 }]
  },
  "pagination": {}
}
```

Activity history is durable from deployment onward. The older event-throttle records expire after one hour and cannot backfill earlier graph periods.

## Consultants / users

### `GET /admin/users`

Query parameters:

| Parameter | Values / meaning |
| --- | --- |
| `page`, `limit` | Shared pagination behavior above. |
| `search` | Partial name, email, or phone. |
| `status` | `pending`, `approved`, `rejected`, `suspended`, or `all`. |
| `subscription` / `subscriptionStatus` | `active`, `expired`, or `none`. |
| `gender`, `industry` | Exact profile filters. |
| `experience` / `experienceRange` / `yearsOfExperience` | `0-5`, `5-10`, `10-15`, `15-20`, or `20+`. |
| `fromDate`, `toDate` | Join-date range. `dateFrom`, `dateTo`, `joinedFrom`, and `joinedTo` aliases are also accepted. |
| `sort` / `sortBy` | `newest` (default), `oldest`, `name`, or `experience`. UI labels `newest first`, `oldest first`, `name A to Z`, and `most experience` are accepted too. |

Response `data.users` rows contain `_id`, `signUpRecord`, `photo`, `fullName`, `email`, `phone`, `gender`, `industry`, `experience`, `status`, `subscription`, and `joinedAt`. `data.counts` contains counts for `pending`, `approved`, `rejected`, and `suspended`.

```json
{
  "success": true,
  "message": "Users retrieved successfully",
  "data": {
    "users": [{
      "_id": "USER_PROFILE_ID",
      "signUpRecord": "ACCOUNT_ID",
      "photo": "https://cdn.example/photo.jpg",
      "fullName": "Alex Example",
      "email": "alex@example.com",
      "phone": "+15555550123",
      "gender": "Female",
      "industry": "Drilling",
      "experience": 7,
      "status": "approved",
      "subscription": "active",
      "joinedAt": "2026-11-20T10:00:00.000Z"
    }],
    "counts": { "pending": 4, "approved": 80, "rejected": 3, "suspended": 2 }
  },
  "pagination": { "currentPage": 1, "itemsPerPage": 20, "totalItems": 89, "totalPages": 5 }
}
```

### `GET /admin/get-user/:userId`

`:userId` is the row `_id` (the User profile ID). Response is `data.user` with profile fields plus `fullName`, `email`, `phone`, `gender`, `joinedAt`, `lastActiveAt`, `status`, `subscription: { status, renewalDate }`, and `documents` containing resume arrays, certificates, and degrees. Document values are the stored file URLs.

### Approve / reject

Preferred: `PATCH /admin/users/:userId/status`

Legacy alias: `POST /admin/approve-reject-user`

```json
{ "status": "approved" }
```

```json
{ "status": "rejected", "reason": "Incomplete certification documents" }
```

For the legacy route, include `userId` in the body. `reason` is optional and limited to 500 characters. Rejection is final. A status change returns `data: { user, notification: { pushSent, emailSent } }`; repeating the same status is idempotent and does not resend notices.

### Suspend / unsuspend

- `PATCH /admin/users/:userId/suspend`
- `PATCH /admin/users/:userId/unsuspend`

No request body. Returns `data: { userId, status }`. Suspended users cannot log in, existing sessions are invalidated, and company search/favorites omit them. Their account data remains stored. The confirmation prompt is a frontend responsibility.

## Companies

### `GET /admin/companies`

Aliases: `GET /admin/contractors` and legacy `GET /admin/get-contractors`.

Query parameters: shared `page` and `limit`; `search` (company name or email); `status` (`pending`, `approved`, `rejected`, or `all`); `industry`; `companySize` (alias `size`); `state`; `city`; `fromDate` / `toDate`; and `sort` (`newest` default, `oldest`, `name`).

Response `data.companies` rows contain `_id`, `signUpRecord`, `logo`, `companyName`, `email`, `industry`, `companySize`, `state`, `city`, `status`, and `joinedAt`. `data.counts` contains pending, approved, and rejected counts.

```json
{
  "success": true,
  "message": "Companies retrieved successfully",
  "data": {
    "companies": [{
      "_id": "COMPANY_PROFILE_ID",
      "signUpRecord": "ACCOUNT_ID",
      "logo": "https://cdn.example/logo.png",
      "companyName": "Northstar LLC",
      "email": "team@northstar.example",
      "industry": "Energy",
      "companySize": "51-200",
      "state": "Texas",
      "city": "Houston",
      "status": "pending",
      "joinedAt": "2026-11-19T10:00:00.000Z"
    }],
    "counts": { "pending": 5, "approved": 18, "rejected": 1 }
  },
  "pagination": { "currentPage": 1, "itemsPerPage": 20, "totalItems": 24, "totalPages": 2 }
}
```

### Company detail and actions

- `GET /admin/companies/:companyId` returns `data.company` with company fields plus account name, email, phone, and `joinedAt`. Legacy detail: `GET /admin/get-contractor/:contractorId`.
- `PATCH /admin/companies/:companyId/status` accepts `{ "status": "approved" }` or `{ "status": "rejected", "reason": "optional" }`. Reason is limited to 500 characters. Returns `data: { company, notification: { pushSent, emailSent } }`. Rejection is final.
- Legacy approval: `PATCH /admin/contractors/:contractorId/approve` (no body).
- `DELETE /admin/companies/:companyId` soft-deletes the company, hides it from lists, invalidates sessions, and blocks login. Returns an empty `data` object and a success message.

## Push notifications

### Create: `POST /admin/notifications`

Legacy alias: `POST /admin/create-push-notification`.

```json
{
  "title": "Maintenance window",
  "message": "The service will be unavailable at 10 PM UTC.",
  "recipientType": "all"
}
```

`recipientType` accepts `all`, `consultants`, or `companies`; aliases `audience` and `sentTo` are accepted, including labels `All users`, `Consultants only`, and `Companies only`. Legacy `description` can be used instead of `message`. Title max is 100 characters; message max is 500. Response `data` is the new admin history record, including `recipientType`, `recipientCount`, `deliveredCount`, and `sentAt`. `deliveredCount` counts unique accounts with at least one successful push delivery.

### History: `GET /admin/notifications`

Legacy alias: `GET /admin/get-admin-notifications`.

Query parameters: `page`, `limit`, `search` (title/message), `recipientType` or `sentTo` (`all`, `consultants`, `companies`), and `fromDate` / `toDate` for send time (`sentDateFrom` / `sentDateTo` aliases also accepted).

Response `data` is the page array. Each item includes `_id`, `title`, `description`, `recipientType`, `recipientCount`, `deliveredCount`, and `sentAt`; pagination is at the top level.

### Delete from history: `DELETE /admin/notifications/:notificationId`

Removes the admin history record. It does not retract push notifications already delivered to devices.

## Admin password recovery

1. `POST /auth/admin-forgot-password` with `{ "email": "admin@example.com" }` sends an OTP to a verified admin account.
2. `POST /auth/admin-verify-reset-otp` with `{ "email": "admin@example.com", "otp": "123456" }` returns:

   ```json
   {
     "success": true,
     "message": "Password reset OTP verified!",
     "data": {
       "message": "Password reset OTP verified!",
       "token": "RESET_ONLY_TOKEN",
       "expiresIn": 600,
       "purpose": "password-reset"
     },
     "pagination": {}
   }
   ```

3. `POST /auth/reset-password` with `Authorization: Bearer <RESET_ONLY_TOKEN>` and `{ "newPassword": "...", "confirmPassword": "..." }` sets the new password. Password length must be 8–128 characters. The token is single-use and cannot authorize admin APIs.

Authenticated password change: `POST /auth/change-password` with the admin session token and `{ "currentPassword": "...", "newPassword": "...", "confirmPassword": "..." }`. The current password is checked; new password and confirmation must match and differ from the current password.

## Frontend integration notes

- The backend labels consultant accounts `employee` and company accounts `contractor` internally; the admin API uses consultant/company response labels.
- Use a user row `_id` with user detail/status/suspend routes, a company row `_id` with company routes, and a notification row `_id` with notification deletion.
- A company cannot log in until approved. Rejected user/company accounts cannot be approved again.
- The confirmation dialog before suspension should be implemented in the UI before calling the suspend endpoint.
- Graph activity will fill from deployment onward; historical activity is not available from the old one-hour event-throttle collection.
