
const { initializeApp, getApp, getApps, cert } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");

// Initialize the Firebase Admin SDK once, using the service account credentials from .env
const initializeFirebase = () => {
  if (getApps().length > 0) {
    return getApp();
  }

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY;

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error("Firebase Admin credentials are missing from backend/.env");
  }

  const app = initializeApp({
    credential: cert({
      projectId,
      clientEmail,
      // .env keeps the key on one line, so escaped \n has to become real newlines
      privateKey: privateKey.replace(/\\n/g, "\n"),
    }),
  });

  console.log("Firebase Admin initialized successfully!");

  return app;
};

const app = initializeFirebase();
const auth = getAuth(app);

module.exports = { app, auth };
