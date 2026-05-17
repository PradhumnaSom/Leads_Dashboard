# Smart Leads Dashboard API Documentation

Base URL: `http://localhost:5000/api/v1`

OpenAPI docs:

- Swagger UI: `/docs`
- OpenAPI JSON: `/openapi.json`

## Response Format

Successful responses:

```json
{
  "success": true,
  "message": "string",
  "data": {},
  "meta": {}
}
```

Error responses:

```json
{
  "success": false,
  "message": "string",
  "errors": {}
}
```

Operational notes:

- Every response includes `x-request-id` header for traceability.
- Auth and API routes are rate-limited to protect against abuse.

## Auth Endpoints

### POST `/auth/register`

Creates a new user account.

Request:

```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "Password123"
}
```

Note:

- Public signup defaults to `sales`.
- Admin self-signup is blocked unless `ALLOW_PUBLIC_ADMIN_REGISTRATION=true`.

### POST `/auth/login`

Authenticates and returns JWT.

Request:

```json
{
  "email": "jane@example.com",
  "password": "Password123"
}
```

### GET `/auth/me`

Returns current user profile.

Headers:

- `Authorization: Bearer <token>`

## Leads Endpoints

All endpoints require JWT.

### GET `/leads`

List leads with combined filters, search, sorting and pagination.

Query params:

- `status`: `New | Contacted | Qualified | Lost`
- `source`: `Website | Instagram | Referral`
- `search`: string (name/email)
- `sort`: `latest | oldest`
- `page`: number (default `1`)
- `limit`: must be `10` (fixed page size)

Response meta:

```json
{
  "total": 100,
  "page": 1,
  "totalPages": 10,
  "limit": 10
}
```

### GET `/leads/export/csv`

Exports filtered leads as CSV.

Uses same query params as `GET /leads`.

### GET `/leads/:id`

Get single lead details.

### POST `/leads`

Create lead.

Request:

```json
{
  "name": "Lead Name",
  "email": "lead@example.com",
  "status": "New",
  "source": "Website"
}
```

### PATCH `/leads/:id`

Update one or more lead fields.

### DELETE `/leads/:id`

Delete lead.

- Allowed for `admin` only.

## Roles

- `admin`:
  - Full access including delete
  - Can view all leads
- `sales`:
  - Can create/update/read own leads
  - Cannot delete leads

## Validation

- Auth and lead payloads are validated using Zod.
- Validation errors return HTTP `400`.

## HTTP Status Codes

- `200`: Success
- `201`: Resource created
- `400`: Validation error
- `401`: Unauthorized
- `403`: Forbidden
- `404`: Not found
- `409`: Conflict
- `500`: Server error
