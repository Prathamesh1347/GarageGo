
import {
  addDoc,
  collection,
  getDocs,
  query,
  where,
  serverTimestamp
} from "firebase/firestore";

import { auth, db } from "./firebase";

export async function createBooking(garage, service, date, time) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please log in before booking.");
  }

  const booking = {
    customerId: user.uid,
    customerEmail: user.email,
    customerName: user.displayName || "",
    garageId: garage.id,
    garageName: garage.name,
    garageAddress: garage.address || "",
    service,
    bookingDate: date,
    bookingTime: time,
    status: "pending",
    createdAt: serverTimestamp()
  };

  return await addDoc(collection(db, "bookings"), booking);
}

export async function getMyBookings() {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please log in to view your bookings.");
  }

  const bookingsQuery = query(
    collection(db, "bookings"),
    where("customerId", "==", user.uid)
  );

  const snapshot = await getDocs(bookingsQuery);

  return snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data()
  }));
}
