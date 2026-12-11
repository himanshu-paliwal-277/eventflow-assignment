# EventFlow

EventFlow is a multi-tenant event management and registration platform. An organization signs up, creates an event, builds a public landing page, chooses the registration questions and free ticket quantities, publishes a link, and manages the people who register. Visitors do not need an account. A separate platform admin can see every organization and event.

## Live demo

| | |
| --- | --- |
| Website | https://event-flow-2026.netlify.app |
| Dashboard | https://event-flow-2026.netlify.app/dashboard |
| API | https://eventflow-assignment.onrender.com/api |
| Health check | https://eventflow-assignment.onrender.com/api/health |

The website is on Netlify. The API is on Render. Log in before opening the dashboard. The same demo accounts below work on the live site.

## Demo video

Walkthrough of organization sign-up, creating an event, building the landing page, building the form, setting ticket categories, publishing, registering as a visitor, then viewing participants and exporting CSV.

https://drive.google.com/file/d/1gfPcmsB8Zw9m7my9eE-bYcI2wNBxq1DA/view?usp=sharing

## Features implemented

Core:

- Organization signup, login, and logout. Passwords are hashed. Each organization can open only its own events and registrations. That check is on the server.
- Dashboard with total events, active events, total registrations, upcoming events, past events, and recent registrations.
- Event create and edit: name, description, category, date, start and end time, online or offline, venue, organizer, contact details, banner, and logo.
- Landing page builder with two templates (Classic and Poster), editable sections, colors, fonts, image upload, add, remove, and reorder. Reorder works with drag-and-drop and with up/down buttons. Preview uses the same renderer as the public page.
- Dynamic registration form: short text, long text, email, phone, number, dropdown, radio, checkbox, date, and file upload. Fields can be required or optional. Dropdown, radio, and checkbox have custom options.
- Free ticket categories with a quantity, an event seat limit, and registration open and close dates. The public page shows seats left and stops registration when the event is full, closed, or outside the date window.
- Publish, unpublish, and a public URL such as `/event/techfest-2027`.
- Visitor registration, a unique registration ID, a confirmation page, a confirmation email when SMTP is configured, and a downloadable ticket with a QR code.
- Per-event stats, a registrations-over-time chart, participant list and full answers, search by name, email, or phone, filter by ticket and date, and CSV export.
- Close and reopen registrations, cancel an event, and delete an event together with its registrations.

Bonus:

- Platform admin: all organizations, all events, platform-wide registration total, activate or deactivate an organization, and take down or restore an event.
- Second landing template, drag-and-drop section order, QR ticket, registrations chart, file-upload field, and automated tests for tenant isolation, seat capacity, file upload, and admin actions.

## Features skipped

- More than one extra event image, and a promotional video link.
- Extra validation rules such as a custom minimum length or a number range. Required fields, email format, phone format, real dates, and choice options are validated.
- Payments. Every registration is free.

## Technology stack and rationale

| Part | Choice | Why |
| --- | --- | --- |
| API | Node.js, Express 5, JavaScript (ES modules) | A small MVC API. JavaScript keeps the backend in one language without a compile step. |
| Database | MongoDB with Mongoose | Events store a landing page and a form whose shape changes per event. A document model fits that better than a rigid set of columns. |
| Validation | Zod | The same request rules run before a controller uses the body. |
| Auth | bcrypt passwords, JWT in httpOnly cookies | The browser cannot read the token from script. The organization cookie and the admin cookie are separate. |
| Files | Cloudinary, or local `backend/uploads` when Cloudinary is empty | The assignment allows either. Local storage works before credentials are added. |
| Email | Nodemailer | Registration still succeeds when SMTP is not configured. |
| Web | React, TypeScript, Vite, Tailwind CSS | Typed UI, fast local reload, and utility styling without a component-library lock-in. |
| Server data | TanStack Query | Loading, error, and refresh behavior for the dashboard and event screens. |
| Drag and drop | `@hello-pangea/dnd` | The maintained Beautiful DnD library that works with React 19. |
| Tests | Node.js built-in test runner | No extra test framework. `npm test` in `backend` covers access control and capacity. |

## System architecture

Locally, the React app on port 5173 calls `http://localhost:4000/api`. The deployed site at https://event-flow-2026.netlify.app calls https://eventflow-assignment.onrender.com/api. The API checks the body, then reads and writes MongoDB. An organization session is the `token` cookie. The admin session is the `adminToken` cookie.

A seat is reserved with one database update that succeeds only when the event is published, not taken down, not closed, under the event limit, and the chosen ticket still has quantity. If saving the registration fails after that, the seat is released.

## Database schema

```mermaid
erDiagram
  Organization ||--o{ Event : owns
  Organization ||--o{ Registration : receives
  Event ||--o{ Registration : has
  Admin

  Organization {
    string name
    string email
    string phone
    string passwordHash
    string description
    object logo
    boolean active
  }

  Event {
    objectId organizationId
    string name
    string slug
    string description
    string category
    string date
    string startTime
    string endTime
    string mode
    string venue
    string status
    object landingPage
    array registrationForm
    array tickets
    string registrationOpens
    string registrationCloses
    number registrationLimit
    number registrationCount
    boolean registrationsClosed
    boolean takenDown
  }

  Registration {
    string code
    objectId eventId
    objectId organizationId
    string attendeeName
    string attendeeEmail
    string attendeePhone
    string ticketCategoryId
    string ticketName
    array answers
    boolean emailSent
  }

  Admin {
    string name
    string email
    string passwordHash
  }
```

`landingPage` stores the template (`classic` or `poster`), theme colors and font, and the ordered sections. `registrationForm` stores the field definitions. Each registration stores a copy of the submitted answers, so a later form edit does not erase old responses. Ticket `sold` and `registrationCount` live on the event.

Dates and times are stored as `YYYY-MM-DD` and `HH:mm` strings and compared as calendar values, so a date does not shift by a timezone.

## Project structure

```text
eventflow-assignment/
├── backend/
│   ├── src/
│   │   ├── config/         database, env, Cloudinary, mail
│   │   ├── controllers/
│   │   ├── middlewares/    auth, admin, upload, validation, errors
│   │   ├── models/
│   │   ├── routes/
│   │   ├── schema/         Zod request schemas
│   │   ├── services/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   ├── test/               API tests
│   ├── nodemon is used by npm run dev
│   └── src/.env.example
└── frontend/
    └── src/
        ├── api/
        ├── components/
        ├── features/
        ├── pages/
        ├── routes/
        └── types/
```

## Local setup

Requirements: Node.js 18 or newer, and a MongoDB database.

1. Install dependencies.

```powershell
cd backend
npm install

cd ../frontend
npm install
```

2. Create the env files.

```powershell
copy backend\src\.env.example backend\src\.env
copy frontend\.env.example frontend\.env
```

3. Edit `backend/src/.env`. Set `MONGODB_URI` and a long random `JWT_SECRET`. Leave Cloudinary and SMTP blank if you do not have them yet. Leave `ADMIN_EMAIL` and `ADMIN_PASSWORD` blank in development to use the demo admin below.

`frontend/.env` should be:

```text
VITE_API_URL=http://localhost:4000/api
```

4. Start the API, then the website, in two terminals.

```powershell
cd backend
npm run dev
```

```powershell
cd frontend
npm run dev
```

`npm run dev` in the backend uses Nodemon and restarts when a backend file changes. `npm start` runs the API once, without watching.

5. Open http://localhost:5173.

The API is http://localhost:4000. Health check: http://localhost:4000/api/health.

Run the automated tests from `backend` with `npm test`. They use the MongoDB in `.env`, create temporary organizations, and delete that temporary data. Do not point them at a database you cannot modify.

## Environment variables

Backend `backend/src/.env`:

| Variable | Purpose |
| --- | --- |
| `PORT` | API port. Default 4000. |
| `NODE_ENV` | `development` creates the demo admin when the admin variables are blank. |
| `MONGODB_URI` | MongoDB connection string. Required. Do not commit it. |
| `JWT_SECRET` | Signs session cookies. Required. Use a long random value. |
| `JWT_EXPIRES_IN` | Cookie lifetime. Default `7d`. |
| `CLIENT_ORIGIN` | Frontend origin allowed by CORS. Default `http://localhost:5173`. |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Optional. Empty values store uploads on disk. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Optional. Blank in development uses the demo admin. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` | Optional. Empty values skip the confirmation email. |

Frontend `frontend/.env`:

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Full API base URL, `http://localhost:4000/api`. Restart Vite after changing it. |

Never commit `.env` files. Commit only the `.env.example` files.

## Demo credentials

Do not email the MongoDB, JWT, Cloudinary, or SMTP secrets. The reviewer needs the logins below, which are also the ones to put in this README. Real service keys stay only in `.env` or in the host's environment settings.

### Platform admin

Created automatically when the API starts with `NODE_ENV=development` and `ADMIN_EMAIL` / `ADMIN_PASSWORD` left blank.

| | |
| --- | --- |
| Local URL | http://localhost:5173/admin/login |
| Live URL | https://event-flow-2026.netlify.app/admin/login |
| Email | `admin@eventflow.local` |
| Password | `adminpass1` |

The backend log prints `Admin: ready (admin@eventflow.local)` when this account is saved.

### Organization

A new database has no organization. Register one, or log in if you already created it.

| | |
| --- | --- |
| Local URL | http://localhost:5173/login |
| Live URL | https://event-flow-2026.netlify.app/login |
| Email | `gdg.indore.phase3@example.com` |
| Password | `password1` |
| Organization | GDG Indore |

On the database behind the live API this account already exists and has a published event, Design Meetup: https://event-flow-2026.netlify.app/event/design-meetup. A reviewer using a new database should register this same email and password, then create an event.

## How to test the product

1. Start both apps.
2. Register or log in as the organization. The dashboard should show only that organization's events.
3. Create an event. It stays a draft, so its public link does not work yet.
4. Open **Page**. Change a heading, drag a section, switch Classic and Poster, then save and preview.
5. Open **Setup**. Keep an email field, set dates, an event limit, and at least one ticket. Save, then publish.
6. Open the public link in a private window. Register as a visitor. Confirm the registration ID, the downloaded QR ticket, and the email if SMTP is set.
7. Open **Manage**. Check the count, the chart, search, filters, the participant's answers, and the CSV download.
8. Close registrations and confirm the public form is hidden, then reopen them.
9. Log in as the admin. Find the new organization and event. Deactivate and activate that organization. Take down and restore that event. Do this on a test event, not one you still need for the demo.

Another organization's request for an event id it does not own returns 404, the same as a missing event. A guest request to a private route returns 401.

## API endpoints

Responses use `{ success, message, data }`. Errors use `{ success: false, message, details }`.

Public:

- `GET /api/health`
- `GET /api/public/events/:slug`
- `POST /api/public/events/:slug/files`
- `POST /api/public/events/:slug/registrations`
- `GET /api/public/registrations/:code`

Organization, cookie required except register, login, and logout:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/dashboard`
- `GET /api/events`
- `POST /api/events`
- `GET /api/events/:id`
- `PATCH /api/events/:id`
- `PUT /api/events/:id/landing-page`
- `PUT /api/events/:id/registration`
- `POST /api/events/:id/publish`
- `POST /api/events/:id/unpublish`
- `POST /api/events/:id/cancel`
- `POST /api/events/:id/close-registrations`
- `POST /api/events/:id/reopen-registrations`
- `DELETE /api/events/:id`
- `GET /api/events/:id/participants`
- `GET /api/events/:id/participants/export`
- `GET /api/events/:id/participants/:registrationId`
- `POST /api/uploads/image`

Admin, `adminToken` cookie required except login and logout:

- `POST /api/admin/login`
- `POST /api/admin/logout`
- `GET /api/admin/me`
- `GET /api/admin/overview`
- `POST /api/admin/organizations/:id/activate`
- `POST /api/admin/organizations/:id/deactivate`
- `POST /api/admin/events/:id/takedown`
- `POST /api/admin/events/:id/restore`

## Assumptions and design decisions

- Registrations are free. Ticket categories only limit how many people can register.
- The public slug is generated once when the event is created and does not change on rename.
- Publishing requires the form to be saved and to include at least one email field, so a confirmation has a recipient.
- The same email may register more than once.
- The first short-text answer is the attendee name. The first email is the confirmation address. The first phone is the phone number.
- A missing event and an event owned by another organization both return 404.
- Close, unpublish, and cancel are different. Close keeps the page and blocks the form. Unpublish hides the page. Cancel keeps the page and says the event was cancelled.
- File answers store the uploaded file URL. Allowed registration files are JPG, PNG, WEBP, and PDF, up to 5 MB.
- The QR code encodes the confirmation page URL.

## Known issues and limitations

- Without SMTP, registration succeeds and the confirmation page tells the visitor to download the ticket and keep the registration ID.
- Without Cloudinary, files are stored in `backend/uploads` and the URL points at `localhost`. Those URLs do not work from another computer. Set the three Cloudinary variables before a public deployment.
- The demo admin password is for local review. Before any public deployment, set `ADMIN_EMAIL` and `ADMIN_PASSWORD` and change `JWT_SECRET`.
- On the Manage page, starting one event action shows "Please wait..." on the other action buttons as well. Only the clicked action runs.
- A background browser tab can stay on "Loading..." until the tab is focused.

## Author

Himanshu Paliwal
