
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut
} from "firebase/auth";

import {
  doc,
  setDoc,
  getDoc
} from "firebase/firestore";

import { auth, db } from "./firebase";

export async function registerUser(
  name,
  email,
  password,
  role = "customer"
) {
  const result = await createUserWithEmailAndPassword(
    auth,
    email,
    password
  );

  await setDoc(doc(db, "users", result.user.uid), {
    name,
    email,
    role,
    createdAt: new Date()
  });

  return result.user;
}

export async function loginUser(email, password) {
  const result = await signInWithEmailAndPassword(
    auth,
    email,
    password
  );

  const userDoc = await getDoc(
    doc(db, "users", result.user.uid)
  );

  if (!userDoc.exists()) {
    await signOut(auth);
    throw new Error("User profile not found");
  }

  return {
    user: result.user,
    profile: userDoc.data()
  };
}

export async function logoutUser() {
  await signOut(auth);
}
