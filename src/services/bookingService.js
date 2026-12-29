import { addDoc, collection, getDocs, query, where, serverTimestamp, doc, updateDoc, runTransaction, getDoc } from "firebase/firestore";
import { auth, db } from "./firebase";

export async function getBookedTimes(garageId, date) {
  const q = query(collection(db, "bookingSlots"), where("garageId", "==", garageId), where("bookingDate", "==", date));
  const snap = await getDocs(q);
  return snap.docs.map(d => d.data()).map(b => b.bookingTime);
}
export async function createBooking(garage, details) {
  const user = auth.currentUser;
  if (!user) throw new Error("Please log in before booking.");
  if (!garage?.id || !garage?.ownerId) throw new Error("This garage is missing its owner information. Please contact support.");
  const profileSnap = await getDoc(doc(db, "users", user.uid));
  const profileName = profileSnap.exists() ? profileSnap.data().name : "Customer";
  const payload = {
    customerId: user.uid, customerEmail: user.email || "", customerName: details.customerName || profileName || user.displayName || "Customer",
    garageId: garage.id, garageName: garage.name, garageAddress: garage.address || "", ownerId: garage.ownerId,
    vehicleType: details.vehicleType, vehicleNumber: details.vehicleNumber || "", service: details.service,
    bookingDate: details.date, bookingTime: details.time, bookingMode: details.bookingMode || "slot",
    customerNote: details.note || "", status: "pending", paymentMethod: garage.paymentPreference || "pay_at_garage",
    paymentStatus: "unpaid", createdAt: serverTimestamp(), updatedAt: serverTimestamp()
  };
  if (payload.bookingMode === "slot") {
    const slotId = `${garage.id}_${details.date}_${details.time.replace(/[^a-zA-Z0-9]/g, "")}`;
    const bookingRef = doc(collection(db, "bookings"));
    const slotRef = doc(db, "bookingSlots", slotId);
    await runTransaction(db, async tx => {
      const existing = await tx.get(slotRef);
      if (existing.exists()) throw new Error("That appointment time was just booked. Please choose another slot.");
      tx.set(bookingRef, { ...payload, slotId });
      tx.set(slotRef, { garageId: garage.id, bookingId: bookingRef.id, customerId: user.uid, bookingDate: details.date, bookingTime: details.time, createdAt: serverTimestamp() });
    });
    return bookingRef;
  }
  return addDoc(collection(db, "bookings"), payload);
}
export async function getMyBookings() {
  const user = auth.currentUser;
  if (!user) throw new Error("Please log in to view your bookings.");
  const snap = await getDocs(query(collection(db, "bookings"), where("customerId", "==", user.uid)));
  return snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a,b) => (b.createdAt?.seconds||0)-(a.createdAt?.seconds||0));
}
export async function getBookingsForGarage(garageId) {
  const snap = await getDocs(query(collection(db, "bookings"), where("garageId", "==", garageId)));
  return snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a,b) => (a.bookingDate||"").localeCompare(b.bookingDate||""));
}
export async function updateBookingStatus(bookingId, status) {
  const transitions = { pending:["accepted","rejected"], accepted:["in_progress","cancelled"], in_progress:["completed"] };
  if (!Object.values(transitions).flat().includes(status)) throw new Error("Invalid booking status.");
  const bookingRef = doc(db, "bookings", bookingId);
  await runTransaction(db, async tx => {
    const snap = await tx.get(bookingRef);
    if (!snap.exists()) throw new Error("Booking not found.");
    const current = snap.data();
    const allowed = { pending:["accepted","rejected"], accepted:["in_progress","cancelled"], in_progress:["completed"] };
    if (!(allowed[current.status] || []).includes(status)) throw new Error(`Cannot change booking from ${current.status} to ${status}.`);
    tx.update(bookingRef, { status, updatedAt: serverTimestamp() });
    if (["rejected","cancelled"].includes(status) && current.slotId) tx.delete(doc(db, "bookingSlots", current.slotId));
  });
}
export async function getAllBookingsForAdmin() {
  const snap = await getDocs(collection(db, "bookings"));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}
