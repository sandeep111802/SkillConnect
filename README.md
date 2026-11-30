# SkillConnect

An online platform where students browse training courses and enrol, and administrators manage the course catalogue.

**Stack:** React 18 (Vite, React Router, Axios) · Spring Boot 3.3 microservices (Java 17) · Spring Data JPA · MySQL · JWT · Spring Cloud Gateway

```
React (5173) ──► API Gateway (8080) ──┬─► Auth Service        (8081) ─┐
                 JWT check, CORS      ├─► Course Service      (8082) ─┼─► MySQL "skillconnect"
                                      └─► Enrollment Service  (8083) ─┘
                                                │  RestClient
                                                └──► Course Service (verify course exists)
```

| Module | Folder | Responsibility |
|---|---|---|
| Frontend | `frontend/` | Login/Register, course list + search, details, enroll, My Enrollments, admin course management |
| API Gateway | `api-gateway/` | Single entry point, routing, CORS, JWT validation, admin-only rule for course writes |
| Auth Service | `auth-service/` | Register, login, BCrypt passwords, issues JWT, STUDENT/ADMIN roles |
| Course Service | `course-service/` | Course CRUD + search |
| Enrollment Service | `enrollment-service/` | Enroll, list by student, already-enrolled check; calls Course Service |
| Database script | `database/schema.sql` | Tables `users`, `courses`, `enrollments` + sample courses |
| API list | `docs/API.md` | Endpoints, bodies, status codes |

## Prerequisites

- JDK 17+ and Maven 3.9+
- Node.js 18+ and npm
- MySQL 8 running on `localhost:3306`

## Run it

1. **Database** (optional – services create tables automatically and create the DB if missing):
   `mysql -u root -p < database/schema.sql`
2. **Credentials:** the services use `root` / `root` by default. Override with environment variables
   `DB_USERNAME` and `DB_PASSWORD`.
3. **Start the backend** – one terminal per service, in this order:
   ```bash
   cd auth-service       && mvn spring-boot:run     # 8081
   cd course-service     && mvn spring-boot:run     # 8082  (seeds sample courses on first run)
   cd enrollment-service && mvn spring-boot:run     # 8083
   cd api-gateway        && mvn spring-boot:run     # 8080
   ```
4. **Start the frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev          # http://localhost:5173
   ```

**Default admin:** `admin@skillconnect.com` / `Admin@123` (created by auth-service on first start).
Administrators log in at **http://localhost:5173/admin/login**; students use `/login` and register themselves from the Register page.
The two logins are separate: admin accounts are rejected on the student login and student accounts on the admin login.

`JWT_SECRET` must be the same in `auth-service` and `api-gateway` (a demo default is set in both
`application` files; override it with the `JWT_SECRET` env var, min. 32 characters).

## User flows

- **Student:** Register/Login → Courses → search by name/category → View details → Enroll → My Enrollments
- **Admin:** Admin login (`/admin/login`) → Manage Courses → Add / Edit / Delete → list of all courses

## Tests

```bash
cd auth-service       && mvn test    # register, student/admin login success + failure, validation, duplicate email
cd course-service     && mvn test    # create + retrieve, admin-only writes, validation, 404, search/update/delete
cd enrollment-service && mvn test    # successful enrollment, duplicate (409), unknown course (404), access control
cd frontend           && npm test    # form-field validation rules (login, register, course)
```

Backend tests use an in-memory H2 database (no MySQL needed). The Enrollment test mocks the Course Service client.

## Design notes

- **Service separation:** each service owns its table(s); no cross-service foreign keys. Enrollment stores a copy of
  the course title so "My Enrollments" needs no extra calls.
- **Service-to-service call:** `CourseClient` (Spring `RestClient`) in Enrollment Service calls
  `GET /api/courses/{id}`; 404 → "course not found", network failure → 503.
- **Duplicate enrolment** is blocked both in code and by a unique DB constraint on `(student_id, course_id)`.
- **Security:** the gateway validates the JWT and forwards identity as headers; services must only be reachable
  through the gateway. Deleting a course does not remove existing enrollments (their stored title remains).

## Deliverables checklist

- [x] Frontend source – `frontend/`
- [x] Backend microservices source – `auth-service/`, `course-service/`, `enrollment-service/`, `api-gateway/`
- [x] Database script – `database/schema.sql`
- [x] README – this file
- [x] API documentation – `docs/API.md`
- [ ] Screenshots of major screens – add to `docs/screenshots/` after running the app
- [x] Test cases – see **Tests** above
- [ ] Git repository link – `git init`, push, and add the link here
- [ ] Short demonstration – follow the **User flows** above
