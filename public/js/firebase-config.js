/* ----------------------------------------------------
   Firebase SDK Configuration and Export
---------------------------------------------------- */

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { 
  getAuth, 
  GoogleAuthProvider, 
  connectAuthEmulator 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { 
  getFirestore, 
  connectFirestoreEmulator 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { 
  getFunctions, 
  connectFunctionsEmulator 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-functions.js";

// REPLACE THESE VALUES WITH YOUR LIVE FIREBASE PROJECT CONFIGURATION
// IN THE FIREBASE CONSOLE: Project Settings -> General -> Your Apps
const firebaseConfig = {
  apiKey: "PLACEHOLDER_API_KEY",
  authDomain: "nn-arcade.firebaseapp.com",
  projectId: "nn-arcade",
  storageBucket: "nn-arcade.appspot.com",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:1234567890"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const functions = getFunctions(app);

// Google Auth Provider
const googleProvider = new GoogleAuthProvider();

// Set this to true ONLY if you are running the Firebase Emulator Suite locally
// (Requires Java JDK 21+ on your machine)
const USE_EMULATION = false;

// Connect to Local Emulators if enabled
if (USE_EMULATION && (
  window.location.hostname === "localhost" || 
  window.location.hostname === "127.0.0.1" || 
  window.location.hostname.startsWith("192.168.")
)) {
  try {
    connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
    connectFirestoreEmulator(db, "127.0.0.1", 8080);
    connectFunctionsEmulator(functions, "127.0.0.1", 5001);
    console.log("🚀 Connected to Firebase Local Emulator Suite!");
  } catch (err) {
    console.warn("⚠️ Failed to connect to emulator suite:", err);
  }
}

export { app, auth, db, functions, googleProvider };
