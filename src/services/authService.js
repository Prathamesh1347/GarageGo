
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  deleteUser,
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
    "auth/email-not-verified": "Your email is not verified yet. We have sent a verification link. Check your inbox and try again.",
    "auth/email-verification-resend-failed": "Your email is not verified yet, and we could not resend the verification email. Please try again shortly.",
    "auth/verification-email-failed": "Your account was created, but the verification email could not be sent. Please log in to resend it.",
    "auth/profile-setup-failed": "We could not create your profile. The incomplete account was removed; please try registering again.",
    "auth/registration-cleanup-failed": "Your account could not be fully created, and automatic cleanup failed. Please contact support."
  };

  return messages[error?.code] || error?.message || "Something went wrong. Please try again.";
}

function codedError(code, message) {
  const error = new Error(message);
  error.code = code;
  return error;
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
  } catch (profileError) {
    let accountDeleted = false;

    try {
      await deleteUser(result.user);
      accountDeleted = true;
    } catch (cleanupError) {
      // Reported below so callers know whether it is safe to retry registration.
    }

    try {
      await signOut(auth);
    } catch (signOutError) {
      // Account deletion is the authoritative cleanup result.
    }

    if (!accountDeleted) {
      throw codedError(
        "auth/registration-cleanup-failed",
        "Your account could not be fully created, and automatic cleanup failed. Please contact support."
      );
    }

    throw codedError(
      "auth/profile-setup-failed",
      "We could not create your profile. The incomplete account was removed; please try registering again."
    );
  }

  try {
    await sendEmailVerification(result.user);
  } catch (verificationError) {
    try {
      await signOut(auth);
    } catch (signOutError) {
      // Preserve the verification-email failure as the primary outcome.
    }

    throw codedError(
      "auth/verification-email-failed",
      "Your account was created, but the verification email could not be sent. Please log in to resend it."
    );
  }

  await signOut(auth);
  return result.user;
}

export async function loginUser(email, password) {
  const result = await signInWithEmailAndPassword(
    auth,
    email.trim().toLowerCase(),
    password
  );

  await reload(result.user);

  if (!result.user.emailVerified) {
    let resendFailed = false;

    try {
      await sendEmailVerification(result.user);
    } catch (sendError) {
      resendFailed = true;
    }

    await signOut(auth);

    if (resendFailed) {
      throw codedError(
        "auth/email-verification-resend-failed",
        "Your email is not verified yet, and we could not resend the verification email. Please try again shortly."
      );
    }

    throw codedError("auth/email-not-verified", "Email verification required.");
  }

  // Force-refresh so email_verified and custom claims are current before Firestore reads.
  const token = await getIdTokenResult(result.user, true);

  const userDoc = await getDoc(doc(db, "users", result.user.uid));

  if (!userDoc.exists()) {
    await signOut(auth);
    throw new Error("Your GarageGo profile is missing. Please contact support.");
  }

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

  await getIdTokenResult(user, true);

  const snap = await getDoc(doc(db, "users", user.uid));

  return snap.exists()
    ? { uid: user.uid, ...snap.data() }
    : null;
}
