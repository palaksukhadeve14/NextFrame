import { initializeApp, getApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";

const required = ["VITE_FIREBASE_API_KEY", "VITE_FIREBASE_AUTH_DOMAIN", "VITE_FIREBASE_PROJECT_ID", "VITE_FIREBASE_APP_ID","VITE_FIREBASE_MESSAGING_SENDER_ID"];
const missing = required.filter((key) => !import.meta.env[key]);

export const firebaseConfigured = missing.length === 0;
export const firebaseConfigError = firebaseConfigured
  ? ""
  : `Firebase is not configured. Add ${missing.join(", ")} to frontend/.env.`;

const app = firebaseConfigured
  ? (getApps().length ? getApp() : initializeApp({
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      appId: import.meta.env.VITE_FIREBASE_APP_ID,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    }))
  : null;

export const auth = app ? getAuth(app) : null;
