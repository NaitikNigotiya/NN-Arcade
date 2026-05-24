/* ----------------------------------------------------
   NN Arcade Authentication Logic & Router Guards
---------------------------------------------------- */

import { 
  auth, 
  db, 
  googleProvider 
} from "./firebase-config.js";
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { 
  doc, 
  getDoc, 
  setDoc, 
  serverTimestamp 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { showToast } from "./ui.js";

// Check authentication state on page load and protect routes
export function initAuthGuard() {
  const currentPath = window.location.pathname;
  const isAuthPage = currentPath === "/" || currentPath.endsWith("index.html") || currentPath.endsWith("index");

  onAuthStateChanged(auth, async (user) => {
    if (user) {
      // User is logged in. If on login page, redirect to dashboard
      if (isAuthPage) {
        window.location.href = "dashboard.html";
      }
    } else {
      // User is logged out. If on a protected page, redirect to auth screen
      if (!isAuthPage) {
        window.location.href = "index.html";
      }
    }
  });
}

// Bootstrap new user document in Firestore
async function bootstrapUserDoc(user, username) {
  const userRef = doc(db, "users", user.uid);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    await setDoc(userRef, {
      username: username || user.displayName || user.email.split("@")[0],
      email: user.email,
      coins: 0,
      xp: 0,
      level: 1,
      streakCount: 0,
      lastLoginDate: null,
      totalGamesPlayed: 0,
      totalWins: 0,
      highestScore: 0,
      favouriteGame: null,
      createdAt: serverTimestamp()
    });
  }
}

// Email/Password Signup
export async function registerWithEmail(email, password, username) {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    await bootstrapUserDoc(userCredential.user, username);
    showToast("🎉 Account created successfully!", "success");
    return userCredential.user;
  } catch (error) {
    console.error("Signup error:", error);
    showToast(error.message || "Failed to register account", "error");
    throw error;
  }
}

// Email/Password Login
export async function loginWithEmail(email, password) {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    showToast("👋 Welcome back!", "success");
    return userCredential.user;
  } catch (error) {
    console.error("Login error:", error);
    showToast(error.message || "Failed to log in", "error");
    throw error;
  }
}

// Google Sign-In
export async function loginWithGoogle() {
  try {
    const userCredential = await signInWithPopup(auth, googleProvider);
    // Automatically bootstraps document if it doesn't exist
    await bootstrapUserDoc(userCredential.user);
    showToast("👋 Google authentication successful!", "success");
    return userCredential.user;
  } catch (error) {
    console.error("Google auth error:", error);
    showToast(error.message || "Google Sign-In aborted", "error");
    throw error;
  }
}

// Logout
export async function logoutUser() {
  try {
    await signOut(auth);
    showToast("🔒 Logged out successfully", "success");
    window.location.href = "index.html";
  } catch (error) {
    console.error("Logout error:", error);
    showToast("Failed to log out", "error");
  }
}
