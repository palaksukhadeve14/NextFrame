# NextFrame 🚀
### Reflect. Plan. Progress.

**NextFrame** is a student experience and growth platform developed for the **Rack It Up 2026 Hackathon**, under the *Student Life & Learning* theme.

Students participate in hackathons, internships, workshops, competitions, volunteering and many other activities. However, the lessons they learn and ideas they want to explore often get forgotten.

NextFrame helps students record their experiences, reflect on what they learned, create meaningful action plans and track their progress.

## 🌐 Live Demo

**Website:** https://nextframe-frontend.vercel.app

## ✨ Key Features

- **Experience Journal:** Record academic and personal experiences, including event details, learnings, people met and memorable moments.
- **Flexible Action Plans:** Create your own plans or optionally generate them using AI. AI-generated plans are saved only after acceptance.
- **AI-Guided Planning:** Google Gemini asks adaptive questions to help students turn their reflections into actionable plans.
- **Progress Tracking:** Break plans into tasks, mark them complete and track progress.
- **Dashboard & Profile:** Access experiences, active and completed plans, progress and personal interests.

## 🛠️ Tech Stack

| Frontend | Backend & Database | Other Technologies |
|---|---|---|
| React 19 | Node.js | Firebase Authentication |
| Vite | Express.js 5 | Firebase Admin SDK |
| Tailwind CSS v4 | MongoDB Atlas | Google Gemini API |
| React Router | Mongoose | Vercel & Render |
| React Hook Form, Zod | REST API | Git & GitHub |

**Development Tool:** OxCode was used to assist with code changes, debugging deployment issues, and Git commits and pushes.

## 🏗️ Project Structure

```text
NextFrame/
├── frontend/    # React + Vite application
├── backend/     # Express REST API
├── .gitignore
└── README.md
```

## ⚙️ Local Setup

**1. Clone the repository**

```bash
git clone https://github.com/palaksukhadeve14/NextFrame.git
cd NextFrame
```

**2. Install and start the backend**

```bash
cd backend
npm install
npm start
```

**3. Install and start the frontend**

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Create the required `.env` files in both `frontend` and `backend` using the environment variables configured for Firebase, MongoDB Atlas and Gemini. Never commit API keys or private credentials.

## 🔐 Security

- Firebase Authentication for user sign-in.
- Firebase Admin SDK for backend token verification.
- Backend ownership checks for user data.
- Gemini API calls handled securely through the backend.

## 🎯 Our Goal

NextFrame aims to help students make the most of every opportunity by connecting experiences with reflection, action and progress.

**Because every experience can be the beginning of something more.**

---

**Built for Rack It Up 2026 Hackathon | Student Life & Learning**