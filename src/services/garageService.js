import { addDoc, collection, getDocs, query, where, doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "./firebase";

export async function getGarages() {
  const q = query(collection(db, "garages"), where("status", "==", "active"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(item => ({ id: item.id, ...item.data() }));
}

export async function getOwnerGarages() {
  const user = auth.currentUser;
  if (!user) throw new Error("Please log in again.");
  const q = query(collection(db, "garages"), where("ownerId", "==", user.uid));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(item => ({ id: item.id, ...item.data() }));
}

export async function saveOwnerGarage(values, garageId = null) {
  const user = auth.currentUser;
  if (!user) throw new Error("Please log in again.");
  const services = values.services.split(",").map(s => s.trim()).filter(Boolean);
  if (!values.name.trim() || !values.address.trim() || services.length === 0) {
    throw new Error("Enter garage name, address and at least one service.");
  }
  const payload = {
    name: values.name.trim(), address: values.address.trim(),
    description: values.description.trim(), phone: values.phone.trim(),
    services, startingPrice: Number(values.startingPrice) || 0,
    latitude: values.latitude.trim() ? Number(values.latitude) : null,
    longitude: values.longitude.trim() ? Number(values.longitude) : null,
    ownerId: user.uid, updatedAt: serverTimestamp()
  };
  if (!Number.isFinite(payload.latitude) && payload.latitude !== null) throw new Error("Latitude must be a valid number.");
  if (!Number.isFinite(payload.longitude) && payload.longitude !== null) throw new Error("Longitude must be a valid number.");
  if (garageId) {
    await updateDoc(doc(db, "garages", garageId), payload);
    return garageId;
  }
  const ref = await addDoc(collection(db, "garages"), { ...payload, status: "pending", createdAt: serverTimestamp() });
  return ref.id;
}

export async function getAllGaragesForAdmin() {
  const snapshot = await getDocs(collection(db, "garages"));
  return snapshot.docs.map(item => ({ id: item.id, ...item.data() }));
}

export async function setGarageApproval(garageId, status) {
  if (!["active", "rejected", "pending"].includes(status)) throw new Error("Invalid status.");
  await updateDoc(doc(db, "garages", garageId), { status, reviewedAt: serverTimestamp() });
}
