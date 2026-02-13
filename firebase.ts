// Modular Firebase SDK v9+ imports
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAJIhaAtpRQfj4DNn4qZEp4f7n8wy4dRg4",
  authDomain: "staffleave-7c542.firebaseapp.com",
  projectId: "staffleave-7c542",
  storageBucket: "staffleave-7c542.firebasestorage.app",
  messagingSenderId: "676915055144",
  appId: "1:676915055144:web:5f01dd555ada0f953c831d",
  measurementId: "G-B6JHV27HFK"
};

// Simple check to confirm the project ID is set (no longer placeholder)
export const isFirebaseConfigured = firebaseConfig.projectId && firebaseConfig.projectId !== "YOUR_PROJECT_ID";

/**
 * Initialize Firebase with the configuration object.
 */
const app = initializeApp(firebaseConfig);

/**
 * Initialize Cloud Firestore and get a reference to the service
 */
export const db = getFirestore(app);