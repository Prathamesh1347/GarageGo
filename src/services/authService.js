import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, getIdTokenResult } from "firebase/auth";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "./firebase";

export async function registerUser(name, email, password, role = "customer") {
  if (!["customer", "owner"].includes(role)) throw new Error("Invalid account type.");
  const result = await createUserWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
  try {
    await setDoc(doc(db, "users", result.user.uid), {
      name: name.trim(), email: email.trim().toLowerCase(), role,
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
    throw new Error("User profile not found. Please contact support.");
  }
  const token = await getIdTokenResult(result.user, true);
  return { user: result.user, profile: userDoc.data(), isAdmin: token.claims.admin === true };
}

export async function logoutUser() {
  await signOut(auth);
}
