const { initializeApp, cert } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");
const serviceAccount = require("./serviceAccountKey.json");
initializeApp({ credential: cert(serviceAccount) });
const db = getFirestore();

async function main() {
  const snap = await db.collection("bookings").where("status", "in", ["pending", "accepted", "in_progress"]).get();
  let batch = db.batch(); let writes = 0; let created = 0;
  for (const docSnap of snap.docs) {
    const b = docSnap.data();
    if (!b.garageId || !b.bookingDate || !b.bookingTime || b.bookingMode === "preferred") continue;
    const slotId = b.slotId || `${b.garageId}_${b.bookingDate}_${String(b.bookingTime).replace(/[^a-zA-Z0-9]/g, "")}`;
    const slotRef = db.collection("bookingSlots").doc(slotId);
    const existing = await slotRef.get();
    if (existing.exists) continue;
    batch.set(slotRef, { garageId:b.garageId, bookingId:docSnap.id, customerId:b.customerId || "legacy", bookingDate:b.bookingDate, bookingTime:b.bookingTime, migratedAt:FieldValue.serverTimestamp() });
    if (!b.slotId) batch.update(docSnap.ref, { slotId });
    writes += b.slotId ? 1 : 2; created++;
    if (writes >= 450) { await batch.commit(); batch=db.batch(); writes=0; }
  }
  if (writes) await batch.commit();
  console.log(`Migration complete. Slot locks created: ${created}.`);
}
main().catch(error => { console.error("Migration failed:", error.message); process.exitCode=1; });
