# SkillConnect – API List

All requests go through the **API Gateway** at `http://localhost:8080`.
Protected endpoints need the header `Authorization: Bearer <jwt>`.
Errors are returned as JSON: `{ "timestamp": "...", "status": 400, "message": "...", "errors": { "field": "msg" } }`.

## Auth Service (port 8081) – public

| Method | Endpoint | Body | Success | Errors |
|---|---|---|---|---|
| POST | `/api/auth/register` | `{ "name", "email", "password" }` | 201 `{ token, id, name, email, role }` (role is always `STUDENT`) | 400 validation, 409 email already used |
| POST | `/api/auth/login` | `{ "email", "password" }` | 200 `{ token, id, name, email, role }` (students only) | 400 validation, 401 invalid credentials, 403 administrators must use the admin login |
| POST | `/api/auth/admin/login` | `{ "email", "password" }` | 200 `{ token, id, name, email, role }` (role is `ADMIN`) | 400 validation, 401 invalid credentials or not an admin account |

## Course Service (port 8082) – JWT required

| Method | Endpoint | Role | Description | Success | Errors |
|---|---|---|---|---|---|
| GET | `/api/courses` | any | All courses. Optional `?search=text` matches title or category (case-insensitive) | 200 `[Course]` | |
| GET | `/api/courses/{id}` | any | Course details | 200 `Course` | 404 |
| POST | `/api/courses` | ADMIN | Add a course | 201 `Course` | 400, 403 |
| PUT | `/api/courses/{id}` | ADMIN | Update a course | 200 `Course` | 400, 403, 404 |
| DELETE | `/api/courses/{id}` | ADMIN | Delete a course | 204 | 403, 404 |

Course body / response:

```json
{ "id": 1, "title": "Java Programming Fundamentals", "category": "Programming",
  "description": "Core Java ...", "duration": "6 weeks", "trainer": "Anita Sharma", "fee": 4999.00 }
```

Validation: `title`, `category`, `duration`, `trainer` required; `fee` required and `>= 0`.

## Enrollment Service (port 8083) – JWT required

| Method | Endpoint | Role | Description | Success | Errors |
|---|---|---|---|---|---|
| POST | `/api/enrollments` | STUDENT | Enrol the logged-in student. Body `{ "courseId": 1 }` | 201 `Enrollment` | 400, 403, 404 course not found, 409 already enrolled, 503 course service down |
| GET | `/api/enrollments/student/{studentId}` | the student themself, or ADMIN | List a student's enrollments (newest first) | 200 `[Enrollment]` | 403 |
| GET | `/api/enrollments/student/{studentId}/course/{courseId}` | the student themself, or ADMIN | Is the student already enrolled? | 200 `{ "enrolled": true }` | 403 |

Enrollment response:

```json
{ "id": 1, "studentId": 2, "courseId": 1, "courseTitle": "Java Programming Fundamentals",
  "enrollmentDate": "2026-11-27", "status": "ENROLLED" }
```

## How security works

1. `POST /api/auth/login` returns a signed JWT (HS256) containing `sub` (user id), `email`, `name`, `role`.
2. The gateway's `JwtAuthenticationFilter` verifies the token on every request except `/api/auth/**`,
   rejects non-admins on `POST/PUT/DELETE /api/courses/**`, and forwards `X-User-Id`, `X-User-Role`, `X-User-Email`
   to the target service (any such headers sent by the client are stripped first).
3. Course and Enrollment services read those headers for role / ownership checks.
   Run the services behind the gateway only (do not expose ports 8081-8083 publicly).
