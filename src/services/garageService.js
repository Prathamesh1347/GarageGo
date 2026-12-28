
import {
  collection,
  getDocs,
  query,
  where,
  addDoc
} from "firebase/firestore";

import { db } from "./firebase";

// Get all active garages
export async function getGarages() {
  const garagesQuery = query(
    collection(db, "garages"),
    where("status", "==", "active")
  );

  const snapshot = await getDocs(garagesQuery);

  return snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data()
  }));
}

// Add Singh Garage to Firestore
export async function addSinghGarage() {
  const garage = {
    name: "Singh Garage",
    address:
      "Tilak Road, Dadawadi, Shukrawar Peth, Pune, Maharashtra 411002",
    description: "Car and two-wheeler repair and servicing",
    latitude: 18.5041908,
    longitude: 73.854866,
    phone: "8065486032",
    ownerId: "test-owner",
    services: [
      "General Service",
      "Oil Change",
      "Brake Repair"
    ],
    startingPrice: 500,
    status: "active"
  };

  // Check whether Singh Garage already exists
  const existingGarages = await getGarages();

  const alreadyExists = existingGarages.some(
    (item) => item.name === garage.name
  );

  if (alreadyExists) {
    throw new Error(
      "Singh Garage already exists in the garages collection."
    );
  }

  // Create the garage document
  const documentReference = await addDoc(
    collection(db, "garages"),
    garage
  );

  return documentReference.id;
}
