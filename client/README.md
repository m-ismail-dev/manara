# Manara client

This is the React interface for Manara, a small university portal. It supports three roles:

- Students can view their courses, timetable, announcements, files, and assignments, then submit assignment files.
- Lecturers can publish course announcements, update lectures, upload course material, create assignments, and record attendance.
- Administrators can publish general announcements and create user accounts.

## How the client is organised

- `src/App.jsx` defines the application routes.
- `src/components/AppLayout.jsx` protects portal routes by loading the current user. It redirects unauthenticated users to the login page.
- `src/pages/Dashboard.jsx` is the overview page.
- `src/pages/PortalPages.jsx` contains the feature pages: announcements, timetable, assignments, files, courses, and settings.
- `src/lib/api.js` is the only place that sends API requests. Components call named functions such as `getAssignments` instead of building URLs themselves.

The client uses React Router for navigation and TanStack Query for server data. Query handles loading/error states and keeps data fresh after a mutation by invalidating the relevant query key. This avoids manually copying server data into several component states.

## Design decisions to explain in a presentation

1. **One API module:** Keeping fetch logic in `lib/api.js` makes endpoints easy to find and gives all requests the same cookie and JSON behaviour.
2. **Role-based interface:** The API is still responsible for authorization; the UI only hides controls a role cannot use, making the interface clearer.
3. **Feature-focused pages:** Each page owns its form state and display logic. Small shared helpers (`Page`, `Button`, and `State`) prevent repeated layout, button, loading, and error markup.
4. **Server data vs. form data:** Query data comes from the server. Local `useState` is only used for temporary UI choices such as an open form, selected week, or input values.
5. **File uploads:** Uploads use `FormData`, while normal write requests use JSON. `apiFetch` detects this so it does not incorrectly set a JSON content type for files.

## A short demo flow

1. Sign in as a student and open the dashboard to show the combined overview.
2. Open the timetable and assignments pages to show course-specific information.
3. Sign in as a lecturer, create an announcement or assignment, and explain that the related query is refreshed after saving.
4. Sign in as an administrator to show the general announcement and user-management permissions.

## Questions you may be asked

**Why use TanStack Query?**  The app reads the same server resources from more than one screen. It gives every screen consistent loading and error handling, caches results, and makes refresh-after-save explicit.

**Does hiding a button secure the system?**  No. It only improves the user experience. The Express API checks the role again before every protected action.

**How does authentication work in the browser?**  The server keeps JWTs in httpOnly cookies. The client sends requests with `credentials: "include"`, so application code never reads or stores tokens directly.

**What would you improve next?**  Split the feature sections in `PortalPages.jsx` into separate files as the product grows, add field-level validation messages, and add a small test suite for role-specific flows.

## Run locally

```bash
npm install
npm run dev
```

Use `npm run build` to create a production build and `npm run lint` to check the code style.
