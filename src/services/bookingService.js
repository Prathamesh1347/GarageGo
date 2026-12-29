import { addDoc, collection, getDocs, query, where, serverTimestamp, doc, updateDoc } from "firebase/firestore";
import { auth, db } from "./firebase";

export async function createBooking(garage, service, date, time) {
  const user = auth.currentUser;
  if (!user) throw new Error("Please log in before booking.");
  return addDoc(collection(db, "bookings"), {
    customerId: user.uid, customerEmail: user.email,
    customerName: user.displayName || "", garageId: garage.id,
    garageName: garage.name, garageAddress: garage.address || "",
    ownerId: garage.ownerId || "", service, bookingDate: date,
    bookingTime: time, status: "pending", createdAt: serverTimestamp()
  });
}

export async function getMyBookings() {
  const user = auth.currentUser;
  if (!user) throw new Error("Please log in to view your bookings.");
  const q = query(collection(db, "bookings"), where("customerId", "==", user.uid));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(item => ({ id: item.id, ...item.data() }));
}

export async function getBookingsForGarage(garageId) {
  const q = query(collection(db, "bookings"), where("garageId", "==", garageId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(item => ({ id: item.id, ...item.data() }));
}

export async function updateBookingStatus(bookingId, status) {
  if (!["accepted", "rejected", "in_progress", "completed"].includes(status)) throw new Error("Invalid booking status.");
  await updateDoc(doc(db, "bookings", bookingId), { status, updatedAt: serverTimestamp() });
}

export async function getAllBookingsForAdmin() {
  const snapshot = await getDocs(collection(db, "bookings"));
  return snapshot.docs.map(item => ({ id: item.id, ...item.data() }));
}
