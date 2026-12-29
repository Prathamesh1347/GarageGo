import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, Alert } from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";
import * as Location from "expo-location";
import { getGarages } from "../services/garageService";
const INDIA_REGION = { latitude: 20.5937, longitude: 78.9629, latitudeDelta: 18, longitudeDelta: 18 };
export default function NearbyGaragesScreen({ navigation }) {
    const [region, setRegion] = useState(INDIA_REGION); const [garages, setGarages] = useState([]); const [loading, setLoading] = useState(true); const [hasLocation, setHasLocation] = useState(false); const [message, setMessage] = useState("Finding your location…");
    useEffect(() => { loadMapData(); }, []);
    async function loadMapData() { try { const data = await getGarages(); const mapped = data.filter(g => typeof g.latitude === "number" && typeof g.longitude === "number"); setGarages(mapped); const permission = await Location.requestForegroundPermissionsAsync(); if (permission.status === "granted") { const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }); setRegion({ latitude: pos.coords.latitude, longitude: pos.coords.longitude, latitudeDelta: 0.06, longitudeDelta: 0.06 }); setHasLocation(true); setMessage("Map centered on your current location."); } else if (mapped.length) { setRegion({ latitude: mapped[0].latitude, longitude: mapped[0].longitude, latitudeDelta: 0.08, longitudeDelta: 0.08 }); setMessage("Location permission is off. Map centered on a listed garage; no distance is calculated."); } else { setMessage("No garage coordinates are available yet. You can browse the garage list."); } } catch (e) { Alert.alert("Unable to load map", e.message || "Check your internet connection and try again."); setMessage("Map data could not be loaded."); } finally { setLoading(false); } }
    if (loading) return <View style={styles.loading}><ActivityIndicator size="large" color="#087A4B" /><Text style={styles.message}>Loading approved garage locations…</Text></View>;
    return <View style={styles.container}><View style={styles.info}><Text style={styles.heading}>Garage locations</Text><Text style={styles.message}>{message}</Text><Text style={styles.count}>{garages.length} approved garage(s) with map coordinates</Text></View><MapView style={styles.map} provider={PROVIDER_GOOGLE} region={region} onRegionChangeComplete={setRegion} showsUserLocation={hasLocation} showsMyLocationButton={hasLocation}>{garages.map(g => <Marker key={g.id} coordinate={{ latitude: g.latitude, longitude: g.longitude }} title={g.name} description={g.address} onCalloutPress={() => navigation.navigate("GarageDetails", { garage: g })} />)}</MapView><TouchableOpacity style={styles.button} onPress={() => navigation.navigate("GarageList")}><Text style={styles.buttonText}>View all approved garages</Text></TouchableOpacity></View>;
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F9FB",
  },
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  message: {
    color: "#718096",
    marginTop: 6,
    fontSize: 12,
  },
  info: {
    backgroundColor: "#fff",
    padding: 16,
  },
  heading: {
    fontSize: 22,
    fontWeight: "800",
    color: "#142334",
  },
  count: {
    fontSize: 12,
    fontWeight: "700",
    color: "#087A4B",
    marginTop: 7,
  },
  map: {
    flex: 1,
  },
  button: {
    backgroundColor: "#087A4B",
    padding: 15,
    margin: 14,
    borderRadius: 11,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "800",
  },
});