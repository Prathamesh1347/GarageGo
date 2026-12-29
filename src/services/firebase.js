
import { initializeApp, getApps, getApp } from "firebase/app";

import {
  initializeAuth,
  getAuth,
  getReactNativePersistence
} from "firebase/auth";

import AsyncStorage from "@react-native-async-storage/async-storage";

import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {

apiKey: "AIzaSyCiiBw0IqDeTpOd4OhKpHABTOlOucT7K04",
  authDomain: "garagego-5b642.firebaseapp.com",
  projectId: "garagego-5b642",
  storageBucket: "garagego-5b642.firebasestorage.app",
  messagingSenderId: "1068195725337",
  appId: "1:1068195725337:web:4aa5df29b01e2f8cf56a88",
  measurementId: "G-WERQRWE1GN"

};

const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

let auth;

try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage)
  });
} catch (error) {
  auth = getAuth(app);
}

const db = getFirestore(app);
const storage = getStorage(app);

export { auth, db, storage };

