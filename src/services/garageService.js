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
  if (!values.name.trim() || !values.address.trim() || !services.length) {
    throw new Error("Enter garage name, full address and at least one service.");
  }
  const latitude = values.latitude.trim() ? Number(values.latitude) : null;
  const longitude = values.longitude.trim() ? Number(values.longitude) : null;
  if (latitude !== null && !Number.isFinite(latitude)) throw new Error("Latitude must be a valid number.");
  if (longitude !== null && !Number.isFinite(longitude)) throw new Error("Longitude must be a valid number.");
  if ((latitude === null) !== (longitude === null)) throw new Error("Enter both latitude and longitude, or leave both blank.");
  const payload = {
    name: values.name.trim(), address: values.address.trim(),
    description: values.description.trim(), phone: values.phone.trim(),
    services, startingPrice: Number(values.startingPrice) || 0,
    latitude, longitude, ownerId: user.uid, updatedAt: serverTimestamp()
  };
  if (garageId) {
    const existing = (await getOwnerGarages()).find(g => g.id === garageId);
    if (!existing) throw new Error("This garage does not belong to your account.");
    if (existing.status === "rejected") {
      await updateDoc(doc(db, "garages", garageId), { ...payload, status: "pending", rejectionReason: "", resubmittedAt: serverTimestamp() });
    } else {
      await updateDoc(doc(db, "garages", garageId), payload);
    }
    return garageId;
  }
  const ref = await addDoc(collection(db, "garages"), {
    ...payload, status: "pending", rejectionReason: "", createdAt: serverTimestamp()
  });
  return ref.id;
}

export async function getAllGaragesForAdmin() {
  const snapshot = await getDocs(collection(db, "garages"));
  return snapshot.docs.map(item => ({ id: item.id, ...item.data() }));
}

export async function setGarageApproval(garageId, status, rejectionReason = "") {
  if (!["active", "rejected"].includes(status)) throw new Error("Invalid approval status.");
  if (status === "rejected" && !rejectionReason.trim()) throw new Error("Please enter a reason for rejection.");
  await updateDoc(doc(db, "garages", garageId), {
    status, rejectionReason: status === "rejected" ? rejectionReason.trim() : "",
    reviewedAt: serverTimestamp(), reviewedBy: auth.currentUser?.uid || ""
  });
}
