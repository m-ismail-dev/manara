# بسم الله الرحمن الرحيم
# Manara (منارة)

A platform for university's announcements, timetables and  files management.

---

# Set up

```bash
npm run install:all
npm run db:generate
npm run client:build
npm run server:start
# client is served same-origin with api in http://localhost:3000
```

## 1. Screens and the endpoints they use

| Screen | What it shows | Endpoints |
|---|---|---|
| Login (تسجيل الدخول) | Username and password | `POST /api/auth/login`, `GET /api/auth/me` |
| Home (الرئيسية) | General announcements, plus "لك" (For you): course announcements and personal messages | `GET /api/announcements?scope=general`, `GET /api/announcements?scope=forYou` |
| Timetable (الجدول) | The week's lectures: time, room or online link, status, topic | `GET /api/lectures?from=&to=`, `GET /api/lectures/:id` |
| Files (الملفات) | Lecture sheets (tied to a lecture) and course references (not tied to any lecture) | `GET /api/materials`, `GET /api/materials/:id/file` |
| Assignments (الواجبات) | Students: the course assignments with deadlines, and upload or replace their own file. Lecturers: see who submitted | `GET /api/assignments`, `PUT /api/assignments/:id/submission`, `GET /api/submissions/:id/file` |
| Lecturer tools (أدوات المحاضر) | Post announcements, edit a lecture, upload and link files, create assignments and read submissions, record attendance | `POST /api/announcements`, `PATCH /api/lectures/:id`, `POST /api/materials`, `PATCH /api/materials/:id`, `POST/PATCH/DELETE /api/assignments`, `GET /api/assignments/:id/submissions`, `GET/PUT /api/lectures/:id/attendance` |

---

## 2. Conventions

- **Same origin:** Express serves the built React app and the API from one server. There is no CORS.
- **Format:** JSON, UTF-8. The only `multipart/form-data` endpoints are `POST /api/materials` and `PUT /api/assignments/:id/submission`.
- **IDs:** integers.
- **Dates:** `date` is `YYYY-MM-DD`. Times are plain `"HH:mm"` strings (Sudan is UTC+2, no daylight saving, so never convert them). Timestamps such as `createdAt`, `updatedAt` and `dueAt` are ISO 8601 in UTC; show them to users in Sudan time (UTC+2).
- **Validation:** every body, query string and path parameter is validated with `zod`. Unknown body fields are rejected (`.strict()`). Ids in the path must be positive integers.

### Request rules (enforced by the server)

| Rule | Detail |
|---|---|
| **JSON only** | `POST`, `PUT` and `PATCH` requests that have a body must send `Content-Type: application/json`, otherwise `415 UNSUPPORTED_MEDIA_TYPE`. Exceptions: `POST /api/materials` and `PUT /api/assignments/:id/submission` (multipart), and `POST /api/auth/refresh` and `POST /api/auth/logout` (no body). Body size limit: 100 KB. |
| **Origin check** | For `POST`, `PUT`, `PATCH` and `DELETE`, if the `Origin` header is present and is not the app's own origin, the server answers `403 FORBIDDEN`. |
| **Rate limiting** | Per IP. General: 120 requests per minute on `/api`. Login: 10 failed attempts per 15 minutes. Uploads (files and submissions): 20 per 10 minutes. Over the limit: `429 RATE_LIMITED` with a `Retry-After` header. |

### Error format

```json
{
  "code": "VALIDATION_ERROR",
  "message": "البيانات المدخلة غير صالحة.",
  "fields": { "title": "مطلوب", "onlineUrl": "يجب أن يكون رابط https" }
}
```
`fields` appears only on validation errors. `code` is for the client's logic, `message` is Arabic and safe to show to the user.

| Status | `code` | Default `message` | Meaning |
|---|---|---|---|
| 400 | `VALIDATION_ERROR` | البيانات المدخلة غير صالحة. | Invalid or missing fields, or a bad file (type not allowed, too large) |
| 400 | `DEADLINE_PASSED` | انتهى موعد التسليم. | A student tried to submit after `dueAt` |
| 401 | `UNAUTHENTICATED` | يجب تسجيل الدخول. | Not logged in |
| 401 | `INVALID_CREDENTIALS` | اسم المستخدم أو كلمة المرور غير صحيحة. | Login failed |
| 401 | `TOKEN_EXPIRED` | انتهت صلاحية الجلسة. | Access token expired: refresh, then retry once |
| 401 | `INVALID_REFRESH` | انتهت الجلسة، يرجى تسجيل الدخول مجددًا. | Refresh failed: show login |
| 403 | `FORBIDDEN` | ليس لديك صلاحية لهذا الإجراء. | Logged in but not allowed (also a bad `Origin`) |
| 404 | `NOT_FOUND` | العنصر غير موجود. | Does not exist, or the caller cannot see it |
| 415 | `UNSUPPORTED_MEDIA_TYPE` | يجب إرسال البيانات بصيغة JSON. | Wrong `Content-Type` |
| 429 | `RATE_LIMITED` | محاولات كثيرة، حاول لاحقًا. | Rate limit hit |
| 500 | `INTERNAL_ERROR` | حدث خطأ في الخادم. | Server bug (details are never leaked) |

---

## 3. Authentication (httpOnly JWT cookies with refresh)

Tokens are never visible to JavaScript. The server sets two cookies:

| Cookie | httpOnly | SameSite | Path | Lifetime |
|---|---|---|---|---|
| `access_token` | yes | Strict | `/` | about 15 min |
| `refresh_token` | yes | Strict | `/api/auth` | about 7 days, replaced on every use |

Both are `Secure` in production (off only for local development over plain HTTP).

### No CSRF token

Writes are protected by same-origin serving, `SameSite=Strict` cookies, the `Origin` check, and the JSON-only rule (a cross-site HTML form cannot send `application/json`). The client must always call the API from the app's own origin.

### Flow on the client

1. On app start, call `GET /api/auth/me`. A `401` means show the login screen.
2. Log in with `POST /api/auth/login`.
3. On a `401` with `code: "TOKEN_EXPIRED"`: call `POST /api/auth/refresh` once, then retry the original request. While a refresh is running, queue other requests instead of refreshing in parallel. If refresh returns `401`, show the login screen.
4. Log out with `POST /api/auth/logout`.

### Endpoints

**POST `/api/auth/login`**
```json
{ "username": "s2021045", "password": "..." }
```
Response `200` (sets both cookies):
```json
{ "id": 12, "username": "s2021045", "fullName": "أحمد علي", "role": "student" }
```
Errors: `401 INVALID_CREDENTIALS`, `429 RATE_LIMITED`.

**POST `/api/auth/refresh`**
No body. Response `204` with new cookies. Error: `401 INVALID_REFRESH`.

**POST `/api/auth/logout`**
No body. Clears both cookies. Always `204`.

**GET `/api/auth/me`**
Returns the same user object as login.

**PUT `/api/auth/password`** (student)
```json
{ "currentPassword": "...", "newPassword": "..." }
```
Changes the signed-in student's password. The current password is required; the new password must be 8–72 characters and different from the current one. Response `204`; all existing refresh sessions are revoked and a new session is issued for this browser.

`role` is one of `student`, `lecturer`, `admin`.

**POST `/api/users`** (admin)
```json
{ "username": "lecturer2", "fullName": "Ahmed Ali", "password": "...", "role": "lecturer" }
```
Creates a user with the supplied role. Response `201` with the user object. Errors: `403 FORBIDDEN`, `409 USERNAME_TAKEN`.

**PATCH `/api/users/:id`** (admin)
```json
{ "role": "lecturer" }
```
Changes an existing user's role. Response `200` with the updated user object. Errors: `403 FORBIDDEN`, `404 NOT_FOUND`.

---

## 4. Permissions

| Action | Student | Lecturer | Admin |
|---|---|---|---|
| View courses, lectures, files | enrolled courses | courses they teach | all |
| Edit a lecture | no | own courses | all |
| Read announcements | `general`, their courses, `personal` to them | `general`, their courses, `personal` to them | all |
| Post `general` announcements | no | no | yes |
| Post `course` announcements | no | own courses | all |
| Post `personal` announcements | no | yes | yes |
| Upload, edit, delete files | no | own courses (edit and delete: own uploads) | all |
| View and record attendance | no | own courses | all |
| View assignments | enrolled courses | courses they teach | all |
| Create, edit, delete assignments | no | own courses | all |
| Submit or replace own submission (before the deadline) | yes | no | no |
| Read submissions and download their files | own only | own courses | all |
| Create users and change user roles | no | no | yes |

Courses, enrollments and the schedule are managed by a seed script (and a database viewer), not by API endpoints. A resource the caller is not allowed to see answers `404`, not `403`.

---

## 5. Courses

**GET `/api/courses`**
Students: enrolled courses. Lecturers: courses they teach. Admin: all.
```json
[ { "id": 3, "code": "CS301", "name": "نظم قواعد البيانات", "lecturerName": "د. عمر حسن" } ]
```

---

## 6. Lectures (timetable)

### Lecture object (one lecture on one date)
```json
{
  "id": 45,
  "course": { "id": 3, "code": "CS301", "name": "نظم قواعد البيانات", "lecturerName": "د. عمر حسن" },
  "date": "2026-11-24",
  "startTime": "10:00",
  "endTime": "12:00",
  "room": "القاعة ب2",
  "onlineUrl": null,
  "status": "scheduled",
  "topic": "التطبيع (من الصيغة الأولى إلى الثالثة)",
  "updatedAt": "2026-11-24T18:15:00Z"
}
```
- `status` is one of `scheduled`, `moved`, `cancelled`. Show `moved` and `cancelled` very clearly, and show `updatedAt`, since there are no notifications.
- `topic` is a short title of what the lecture covers, or `null`.
- There is no `mode` field. The kind of lecture comes from the two location fields:
  - `room` only: in person.
  - `onlineUrl` only: online (Zoom, Meet, Teams link).
  - both: hybrid.
  - at least one of them must be set.
- `onlineUrl` must be an `https` URL.
- UI suggestion: an "عن بُعد" or "مدمج" badge on the card, and an "انضم" button on the lecture page whenever `onlineUrl` is set.

**GET `/api/lectures?from=2026-11-22&to=2026-11-28`**
The caller's lectures with `date` from `from` to `to` (both inclusive, both required, `from` not after `to`, at most 31 days apart), sorted by date then `startTime`. Students get lectures of their courses, lecturers get the ones they teach, admin gets all. Optional: `courseId`. The Timetable screen calls this once per week.

**GET `/api/lectures/:id`**
A single lecture, with extra fields:
```json
{
  "...": "all lecture fields",
  "description": "أحضر حاسوبك المحمول. سنطبّع المخطط التجريبي معًا.",
  "materials": [ { "...": "material objects linked to this lecture" } ]
}
```

**PATCH `/api/lectures/:id`** (lecturer of the course, admin)
Any non-empty subset of: `date`, `startTime`, `endTime`, `room`, `onlineUrl`, `status`, `topic`, `description`.
```json
{ "startTime": "14:00", "endTime": "16:00", "room": "القاعة أ1", "status": "moved" }
```
Switching a lecture to online:
```json
{ "room": null, "onlineUrl": "https://meet.google.com/abc-defg-hij", "status": "moved" }
```
Response `200` with the updated lecture. Rules, checked on the lecture as it will be **after** the change: `endTime` must be after `startTime`, at least one of `room` and `onlineUrl` must be set, and `onlineUrl` must be https. Otherwise `400 VALIDATION_ERROR` with `fields`. To remove a lecture from the schedule, set `status: "cancelled"`.

---

## 7. Announcements

### Announcement object
```json
{
  "id": 21,
  "title": "موعد الامتحان النصفي",
  "body": "الامتحان النصفي يوم الأحد الساعة 9:00 في القاعة أ1.",
  "audience": "course",
  "course": { "id": 3, "code": "CS301", "name": "نظم قواعد البيانات" },
  "authorName": "د. عمر حسن",
  "createdAt": "2026-11-24T16:00:00Z"
}
```
- `audience` is one of `general` (everyone), `course` (students enrolled in `course`), or `personal` (one student).
- `course` is `null` unless `audience` is `course`.

**GET `/api/announcements?scope=general`**
The Home screen's general announcements, newest first.

**GET `/api/announcements?scope=forYou`**
The Home screen's "لك" area: announcements of the caller's courses, plus `personal` ones sent to the caller, newest first.

`scope` is required. Optional: `limit` (default 50, max 100).

**POST `/api/announcements`** (see permissions)
```json
{ "title": "موعد الامتحان النصفي", "body": "...", "audience": "course", "courseId": 3 }
```
`course` needs `courseId`, `personal` needs `recipientId`, and `general` needs nothing extra. Sending a field that does not belong to the audience is a validation error. `title` is at most 150 characters and `body` at most 5000. Response `201` with the announcement.

**DELETE `/api/announcements/:id`** (author, admin). Response `204`.

---

## 8. Files (materials)

A file is either tied to a specific lecture or is a course-wide reference.

### Material object
```json
{
  "id": 14,
  "title": "المحاضرة 4 - التطبيع",
  "course": { "id": 3, "code": "CS301", "name": "نظم قواعد البيانات" },
  "lecture": { "id": 45, "date": "2026-11-24", "topic": "التطبيع (من الصيغة الأولى إلى الثالثة)" },
  "file": { "name": "lecture4.pdf", "size": 1048576, "url": "/api/materials/14/file" },
  "uploadedByName": "د. عمر حسن",
  "createdAt": "2026-11-24T15:30:00Z"
}
```
`lecture` is `null` for a course reference (a book or reference for the whole course).

**GET `/api/materials`**
Query (all optional): `courseId`, `lectureId`, `limit` (default 50, max 100). Newest first.

**POST `/api/materials`** (lecturer of the course, admin), `multipart/form-data`
Fields: `courseId`, `title`, `file`, `lectureId` (optional, must belong to `courseId`).
- Allowed types: pdf, ppt, pptx, doc, docx, xls, xlsx, png, jpg.
- Max size: 20 MB.
- A bad type or size returns `400 VALIDATION_ERROR`.
Response `201` with the material.

**PATCH `/api/materials/:id`** (uploader, admin)
Renames a file, or links or unlinks it from a lecture:
```json
{ "title": "شرائح التطبيع", "lectureId": 45 }
```
Send `"lectureId": null` to make it a course reference. Response `200` with the material.

**DELETE `/api/materials/:id`** (uploader, admin). Response `204`.

**GET `/api/materials/:id/file`**
Streams the file as a download. Access is checked on every request. A plain `<a href>` works because cookies are sent automatically.

---

## 9. Assignments

A lecturer posts an assignment for a course with a deadline. Each enrolled student uploads one file per assignment. A student can replace their file as many times as they like until the deadline, and each upload replaces the previous one. After `dueAt` the server rejects uploads.

### Assignment object
```json
{
  "id": 7,
  "title": "الواجب 2: تصميم مخطط قاعدة بيانات",
  "description": "صمم مخطط ER لنظام مكتبة وسلّمه بصيغة PDF.",
  "course": { "id": 3, "code": "CS301", "name": "نظم قواعد البيانات" },
  "dueAt": "2026-12-01T10:00:00Z",
  "authorName": "د. عمر حسن",
  "createdAt": "2026-11-24T16:00:00Z",
  "mySubmission": null,
  "submissionCount": null
}
```
- `description` can be `null`.
- For a student, `mySubmission` is a submission object or `null` (not submitted yet) and `submissionCount` is `null`.
- For a lecturer or admin, `submissionCount` is a number and `mySubmission` is `null`.

### Submission object
```json
{
  "id": 31,
  "student": { "id": 12, "fullName": "أحمد علي" },
  "file": { "name": "assignment2.pdf", "size": 524288, "url": "/api/submissions/31/file" },
  "submittedAt": "2026-11-28T09:12:00Z"
}
```

**GET `/api/assignments`**
Assignments of the caller's courses (same visibility as courses), sorted by `dueAt`, latest first. Query (all optional): `courseId`, `limit` (default 50, max 100).

**POST `/api/assignments`** (lecturer of the course, admin)
```json
{ "courseId": 3, "title": "الواجب 2: تصميم مخطط قاعدة بيانات", "description": "...", "dueAt": "2026-12-01T10:00:00Z" }
```
`title` is at most 150 characters, `description` at most 5000 (optional), `dueAt` is an ISO 8601 UTC timestamp in the future. Response `201` with the assignment.

**PATCH `/api/assignments/:id`** (lecturer of the course, admin)
Any non-empty subset of `title`, `description`, `dueAt` (for example to extend a deadline). Response `200` with the assignment.

**DELETE `/api/assignments/:id`** (lecturer of the course, admin)
Also deletes its submissions and their files. Response `204`.

**PUT `/api/assignments/:id/submission`** (student), `multipart/form-data`
Field: `file`. The student must be enrolled in the assignment's course.
- Allowed types: pdf, ppt, pptx, doc, docx, xls, xlsx, png, jpg, zip.
- Max size: 20 MB.
- Creates the submission, or replaces the existing one (the old file is deleted). `submittedAt` is updated.
- After `dueAt`: `400 DEADLINE_PASSED`. A bad type or size: `400 VALIDATION_ERROR`.
Response `200` with the submission.

**GET `/api/assignments/:id/submissions`** (lecturer of the course, admin)
All submissions for the assignment, sorted by `submittedAt`. Returns an array of submission objects.

**GET `/api/submissions/:id/file`**
Streams the file as a download. Allowed for the student who owns it, the lecturer of the course and admin. Access is checked on every request, and anyone else gets `404`.

---

## 10. Attendance

Attendance is recorded by the lecturer (or admin), never by students. There is no code and no QR. The lecturer sees the course's enrolled students for a lecture and ticks who is present. This is the last feature to build.

**GET `/api/lectures/:id/attendance`** (lecturer of the course, admin)
All students enrolled in the lecture's course, sorted by `fullName`:
```json
{
  "lectureId": 45,
  "presentCount": 2,
  "students": [
    { "id": 12, "fullName": "أحمد علي", "present": true },
    { "id": 14, "fullName": "فاطمة محمد", "present": true },
    { "id": 15, "fullName": "خالد إبراهيم", "present": false }
  ]
}
```

**PUT `/api/lectures/:id/attendance`** (lecturer of the course, admin)
Replaces the whole list of present students. Send the full list every time, so repeating the same request is safe:
```json
{ "presentStudentIds": [12, 14] }
```
Every id must be a student enrolled in the course, otherwise `400 VALIDATION_ERROR`. Response `200` with the same object as the `GET`.

---

## 11. Test accounts (development seed)

| Role | Username | Password |
|---|---|---|
| admin | admin | to be shared separately |
| lecturer | lecturer1 | to be shared separately |
| student | student1 | to be shared separately |
