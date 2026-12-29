
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  getIdTokenResult,
  sendPasswordResetEmail,
  sendEmailVerification,
  reload
} from "firebase/auth";

import {
  doc,
  setDoc,
  getDoc,
  serverTimestamp
} from "firebase/firestore";

import { auth, db } from "./firebase";

export function friendlyAuthError(error) {
  const messages = {
    "auth/invalid-email": "Enter a valid email address.",
    "auth/user-not-found": "No account exists with this email.",
    "auth/wrong-password": "The password is incorrect.",
    "auth/invalid-credential": "Email or password is incorrect.",
    "auth/email-already-in-use": "An account already exists with this email. Please log in.",
    "auth/weak-password": "Use a password with at least 6 characters.",
    "auth/network-request-failed": "Network error. Check your internet connection.",
    "auth/too-many-requests": "Too many attempts. Please wait a while.",
    "auth/email-not-verified": "Your email is not verified yet. We have sent a verification link. Check your inbox and try again."
  };

  return messages[error?.code] || error?.message || "Something went wrong. Please try again.";
}

export async function registerUser(name, email, password, phone, role = "customer") {
  if (!["customer", "owner"].includes(role)) {
    throw new Error("Invalid account type.");
  }

  const cleanEmail = email.trim().toLowerCase();
  const cleanPhone = "+91" + phone.replace(/\D/g, "");

  const result = await createUserWithEmailAndPassword(
    auth,
    cleanEmail,
    password
  );

  try {
    await setDoc(doc(db, "users", result.user.uid), {
      name: name.trim(),
      email: cleanEmail,
      phone: cleanPhone,
      role,
      createdAt: serverTimestamp(),
      status: "active"
    });

    await sendEmailVerification(result.user);
    await signOut(auth);

    return result.user;
  } catch (error) {
    await signOut(auth);
    throw error;
  }
}

export async function loginUser(email, password) {
  const result = await signInWithEmailAndPassword(
    auth,
    email.trim().toLowerCase(),
    password
  );

  await reload(result.user);

  if (!result.user.emailVerified) {
    try {
      await sendEmailVerification(result.user);
    } finally {
      await signOut(auth);
    }

    const error = new Error("Email verification required.");
    error.code = "auth/email-not-verified";
    throw error;
  }

  const userDoc = await getDoc(doc(db, "users", result.user.uid));

  if (!userDoc.exists()) {
    await signOut(auth);
    throw new Error("Your GarageGo profile is missing. Please contact support.");
  }

  const token = await getIdTokenResult(result.user, true);

  return {
    user: result.user,
    profile: userDoc.data(),
    isAdmin: token.claims.admin === true
  };
}

export async function resetPassword(email) {
  if (!email.trim()) {
    throw new Error("Enter your email address first.");
  }

  await sendPasswordResetEmail(auth, email.trim().toLowerCase());
}

export async function logoutUser() {
  await signOut(auth);
}

export async function getCurrentProfile() {
  const user = auth.currentUser;

  if (!user) return null;

  await reload(user);

  if (!user.emailVerified) return null;

  const snap = await getDoc(doc(db, "users", user.uid));

  return snap.exists()
    ? { uid: user.uid, ...snap.data() }
    : null;
}
