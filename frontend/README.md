# NextFrame — Frontend

Student event-experience journal. **Look back. Shape what comes next.**

## Technology

- React + Vite (JavaScript)
- Tailwind CSS v4
- React Router
- React Hook Form + Zod
- Firebase Authentication (email/password)
- Express API + MongoDB Atlas (backend is maintained separately)

The existing NextFrame visual design, typography, page layouts, and supplied image assets have been retained.

## Project setup

1. Open this `frontend` folder in VS Code.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env` and enter the Firebase **web app** configuration values. Set `VITE_API_BASE_URL` to the backend URL (normally `http://localhost:3000`).
4. Start the backend separately.
5. Start the frontend:

   ```bash
   npm run dev
   ```

6. Open the Vite URL (normally `http://localhost:5173`).

Build with `npm run build`; preview with `npm run preview`. Use a current Node.js version supported by the installed Vite release (Node 20.19+ or 22+).

## Environment variables

| Variable | Purpose |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | Firebase web API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase auth domain |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID |
| `VITE_FIREBASE_APP_ID` | Firebase web app ID |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging sender ID |
| `VITE_API_BASE_URL` | Express backend base URL |

Only Firebase client configuration belongs in this file. Never put Firebase Admin credentials, MongoDB credentials, Gemini keys, or backend `.env` values in the frontend.

## Authentication and API integration

- `src/lib/firebase.js` initializes Firebase once.
- `src/context/AuthContext.jsx` observes Firebase authentication state and synchronizes the signed-in user with the backend.
- `src/services/api.js` is the single API service layer. Every protected request obtains a current Firebase ID token and sends `Authorization: Bearer <token>`.
- Registration and login use Firebase email/password authentication. User profile synchronization calls `POST /api/users/sync`.
- Experiences use `POST/GET/GET by ID/PUT/DELETE /api/experiences`.
- Personal action plans use `POST /api/action-plans`, `GET /api/action-plans`, and task updates use `PATCH /api/action-plans/:id/tasks/:taskId`.
- Dashboard totals are calculated from the authenticated experience and plan collections; no invented dashboard endpoint is called.

The frontend maps its display-friendly `title` field to the backend's `eventName`, and maps experience template IDs to the backend-supported lowercase `experienceType` values. MongoDB `_id` values are normalized for use by React Router.

## Gemini planning status

The AI reflection and plan-generation screens are retained as the intended product flow, but AI planning is **not connected**. The Gemini backend routes and request/response contracts were not included in the supplied backend handoff. The frontend does not fabricate AI responses or save a preview as an ActionPlan. The AI option is visibly marked as coming soon. Once the backend team publishes the route contract, connect it only in `src/services/api.js` and enable the relevant controls. Personal action-plan creation and task tracking use the existing backend routes.

## Backend contract items to confirm

1. The supplied contract exposes `POST /api/users/sync` with `{ name }`, but does not specify a profile-update endpoint for persisting edited `interests`. The frontend can edit the name through sync; interest persistence needs a backend endpoint/contract.
2. Confirm the exact JSON response envelopes returned by the controllers (the service accepts common direct and `{ data }` / resource-key responses).
3. Gemini planning-session, question, preview, and AI-plan acceptance routes remain unimplemented/unconfirmed.
4. The handoff lists no `GET /api/action-plans/:id`; the frontend therefore finds a plan from the authenticated `GET /api/action-plans` collection instead.

## Folder structure

```text
frontend/
├── public/
│   ├── favicon.svg
│   └── images/
├── src/
│   ├── components/
│   ├── context/
│   ├── hooks/
│   ├── lib/
│   ├── pages/
│   ├── services/
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── .gitignore
├── index.html
├── package.json
└── vite.config.js
```

No backend files are included or modified by this frontend package.
