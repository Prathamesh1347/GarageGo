import { addDoc, collection, getDocs, query, where, doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "./firebase";

export async function getGarages(filters = {}) {
  const q = query(collection(db, "garages"), where("status", "==", "active"));
  const snapshot = await getDocs(q);
  let rows = snapshot.docs.map(d => ({ id:d.id, ...d.data() }));
  if (filters.vehicleType && filters.vehicleType !== "all") rows = rows.filter(g => !g.vehicleTypes?.length || g.vehicleTypes.includes(filters.vehicleType));
  if (filters.service) rows = rows.filter(g => (g.services || []).some(s => s.toLowerCase().includes(filters.service.toLowerCase())));
  if (filters.search) { const term=filters.search.toLowerCase(); rows=rows.filter(g => `${g.name} ${g.address} ${(g.services||[]).join(" ")}`.toLowerCase().includes(term)); }
  if (filters.location) { const term=filters.location.toLowerCase(); rows=rows.filter(g => (g.address||"").toLowerCase().includes(term)); }
  return rows;
}
export async function getOwnerGarages() {
  const user=auth.currentUser; if(!user) throw new Error("Please log in again.");
  const snap=await getDocs(query(collection(db,"garages"),where("ownerId","==",user.uid)));
  return snap.docs.map(d=>({id:d.id,...d.data()}));
}
export async function saveOwnerGarage(values, garageId=null) {
  const user=auth.currentUser; if(!user) throw new Error("Please log in again.");
  const services=(Array.isArray(values.services)?values.services:values.services.split(",")).map(s=>s.trim()).filter(Boolean);
  if(!values.name.trim()||!values.address.trim()||!services.length) throw new Error("Enter garage name, full address and at least one service.");
  const open=values.openingTime||"09:00", close=values.closingTime||"18:00";
  const timePattern=/^(?:[01]\d|2[0-3]):[0-5]\d$/;
  if(!timePattern.test(open)||!timePattern.test(close)) throw new Error("Enter opening and closing times in 24-hour HH:mm format.");
  if(open>=close) throw new Error("Closing time must be later than opening time.");
  const vehicleTypes=values.vehicleTypes||["car","bike"];
  if(!vehicleTypes.length) throw new Error("Select at least one vehicle type: car or bike.");
  const workingDays=values.workingDays||["mon","tue","wed","thu","fri","sat"];
  if(!workingDays.length) throw new Error("Select at least one working day.");
  const slotDuration=Number(values.slotDurationMins)||60;
  if(!Number.isInteger(slotDuration)||slotDuration<15||slotDuration>240) throw new Error("Slot length must be a whole number between 15 and 240 minutes.");
  const price=values.startingPrice===""?null:Number(values.startingPrice);
  if(price!==null&&(!Number.isFinite(price)||price<0)) throw new Error("Starting price must be zero or a positive amount.");
  const latitude=values.latitude?Number(values.latitude):null, longitude=values.longitude?Number(values.longitude):null;
  if(latitude!==null&&(!Number.isFinite(latitude)||latitude < -90||latitude>90)) throw new Error("Latitude must be between -90 and 90.");
  if(longitude!==null&&(!Number.isFinite(longitude)||longitude < -180||longitude>180)) throw new Error("Longitude must be between -180 and 180.");
  if((latitude===null)!==(longitude===null)) throw new Error("Enter both latitude and longitude, or leave both blank.");
  const payload={name:values.name.trim(),address:values.address.trim(),description:(values.description||"").trim(),phone:(values.phone||"").trim(),services,vehicleTypes,startingPrice:price,latitude,longitude,openingTime:open,closingTime:close,slotDurationMins:slotDuration,workingDays,paymentPreference:values.paymentPreference||"pay_at_garage",ownerId:user.uid,updatedAt:serverTimestamp()};
  if(garageId){const existing=(await getOwnerGarages()).find(g=>g.id===garageId);if(!existing)throw new Error("This garage does not belong to your account.");if(existing.status==="active")throw new Error("Approved garage details cannot be changed in this version. Contact support for corrections.");await updateDoc(doc(db,"garages",garageId),{...payload,status:"pending",rejectionReason:"",resubmittedAt:serverTimestamp()});return garageId;}
  const ref=await addDoc(collection(db,"garages"),{...payload,status:"pending",rejectionReason:"",createdAt:serverTimestamp()});return ref.id;
}
export async function getAllGaragesForAdmin(){const snap=await getDocs(collection(db,"garages"));return snap.docs.map(d=>({id:d.id,...d.data()}));}
export async function setGarageApproval(garageId,status,rejectionReason=""){
  if(!["active","rejected"].includes(status))throw new Error("Invalid approval status.");
  if(status==="rejected"&&!rejectionReason.trim())throw new Error("Please enter a reason for rejection.");
  await updateDoc(doc(db,"garages",garageId),{status,rejectionReason:status==="rejected"?rejectionReason.trim():"",reviewedAt:serverTimestamp(),reviewedBy:auth.currentUser?.uid||""});
}

export async function getAllUsersForAdmin() {
  const snap = await getDocs(collection(db, "users"));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}
