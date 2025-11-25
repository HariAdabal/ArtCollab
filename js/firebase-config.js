import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyByhLaUZVPm5RUz9gVCf2VC2CxXPikaHbw",
  authDomain: "canvas-collab.firebaseapp.com",
  projectId: "canvas-collab",
  storageBucket: "canvas-collab.appspot.com",
  messagingSenderId: "709777213950",
  appId: "1:709777213950:web:dc2b5e6a1aa42c7e3158af",
  measurementId: "G-2HK4QVBGYL"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);
let analytics;

if (typeof window !== 'undefined') {
  analytics = getAnalytics(app);
}

enableIndexedDbPersistence(db).catch((err) => {
  if (err.code === 'failed-precondition') {
    console.warn("Offline persistence can only be enabled in one tab at a time.");
  } else if (err.code === 'unimplemented') {
    console.warn("The current browser doesn't support offline persistence.");
  }
});

if (process.env.NODE_ENV === 'development') {
  connectFirestoreEmulator(db, 'localhost', 8080);
  connectAuthEmulator(auth, "http://localhost:9099");
}

export { app, auth, db, storage, analytics, firebaseConfig };