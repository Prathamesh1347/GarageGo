import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, getIdTokenResult, sendPasswordResetEmail } from "firebase/auth";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "./firebase";

export function friendlyAuthError(error) {
  const messages = {
    "auth/invalid-email": "Enter a valid email address.",
    "auth/user-not-found": "No account exists with this email. Please register first.",
    "auth/wrong-password": "The password is incorrect. Try again or reset it.",
    "auth/invalid-credential": "Email or password is incorrect. Check your details or reset your password.",
    "auth/email-already-in-use": "An account already exists with this email. Please log in.",
    "auth/weak-password": "Use a password with at least 6 characters.",
    "auth/network-request-failed": "Network error. Check your internet connection and try again.",
    "auth/too-many-requests": "Too many attempts. Please wait a while and try again."
  };
  return messages[error?.code] || error?.message || "Something went wrong. Please try again.";
}

export async function registerUser(name, email, password, role = "customer") {
  if (!["customer", "owner"].includes(role)) throw new Error("Invalid account type.");
  const cleanEmail = email.trim().toLowerCase();
  const result = await createUserWithEmailAndPassword(auth, cleanEmail, password);
  try {
    await setDoc(doc(db, "users", result.user.uid), {
      name: name.trim(), email: cleanEmail, role, phone: "",
      createdAt: serverTimestamp(), status: "active"
    });
  } catch (error) {
    await signOut(auth);
    throw error;
  }
  return result.user;
}

export async function loginUser(email, password) {
  const result = await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
  const userDoc = await getDoc(doc(db, "users", result.user.uid));
  if (!userDoc.exists()) {
    await signOut(auth);
    throw new Error("Your account exists, but its GarageGo profile is missing. Contact support to repair the profile.");
  }
  const token = await getIdTokenResult(result.user, true);
  return { user: result.user, profile: userDoc.data(), isAdmin: token.claims.admin === true };
}

export async function resetPassword(email) {
  if (!email.trim()) throw new Error("Enter your email address first.");
  await sendPasswordResetEmail(auth, email.trim().toLowerCase());
}

export async function logoutUser() { await signOut(auth); }

export async function getCurrentProfile() {
  const user = auth.currentUser;
  if (!user) return null;
  const snap = await getDoc(doc(db, "users", user.uid));
  return snap.exists() ? { uid: user.uid, ...snap.data() } : null;
}
