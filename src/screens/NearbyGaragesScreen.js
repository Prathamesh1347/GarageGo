
import React, { useEffect, useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Alert
} from "react-native";

import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";
import * as Location from "expo-location";

import { getGarages } from "../services/garageService";

const DEFAULT_REGION = {
  latitude: 18.5041908,
  longitude: 73.854866,
  latitudeDelta: 0.06,
  longitudeDelta: 0.06
};

export default function NearbyGaragesScreen({ navigation }) {
  const [region, setRegion] = useState(DEFAULT_REGION);
  const [garages, setGarages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [locationMessage, setLocationMessage] = useState(
    "Finding your location..."
  );

  useEffect(() => {
    loadMapData();
  }, []);

  async function loadMapData() {
    try {
      // Load active garages from Firebase
      const garageData = await getGarages();

      const garagesWithLocation = garageData.filter(
        (garage) =>
          typeof garage.latitude === "number" &&
          typeof garage.longitude === "number"
      );

      setGarages(garagesWithLocation);

      // Ask permission to use the phone's location
      const permission =
        await Location.requestForegroundPermissionsAsync();

      if (permission.status === "granted") {
        const currentLocation =
          await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced
          });

        setRegion({
          latitude: currentLocation.coords.latitude,
          longitude: currentLocation.coords.longitude,
          latitudeDelta: 0.06,
          longitudeDelta: 0.06
        });

        setLocationMessage("Showing your current location");
      } else {
        setLocationMessage(
          "Location permission not granted. Showing garages around Pune."
        );

        // If permission is denied, center the map on the first garage
        if (garagesWithLocation.length > 0) {
          setRegion({
            latitude: garagesWithLocation[0].latitude,
            longitude: garagesWithLocation[0].longitude,
            latitudeDelta: 0.06,
            longitudeDelta: 0.06
          });
        }
      }
    } catch (error) {
      console.log("Map loading error:", error);
      Alert.alert(
        "Unable to load map",
        "Please check your internet connection and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#153E75" />
        <Text style={styles.loadingText}>
          Loading nearby garages...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.infoBox}>
        <Text style={styles.heading}>Nearby Garages</Text>
        <Text style={styles.subtitle}>{locationMessage}</Text>
        <Text style={styles.count}>
          {garages.length} garage(s) found
        </Text>
      </View>

      <MapView
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        region={region}
        onRegionChangeComplete={setRegion}
        showsUserLocation={locationMessage === "Showing your current location"}
        showsMyLocationButton
      >
        {garages.map((garage) => (
          <Marker
            key={garage.id}
            coordinate={{
              latitude: garage.latitude,
              longitude: garage.longitude
            }}
            title={garage.name}
            description={garage.address}
            onCalloutPress={() =>
              navigation.navigate("GarageDetails", { garage })
            }
          />
        ))}
      </MapView>

      <TouchableOpacity
        style={styles.listButton}
        onPress={() => navigation.navigate("GarageList")}
      >
        <Text style={styles.listButtonText}>
          View All Garages
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F7FB"
  },
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center"
  },
  loadingText: {
    marginTop: 12,
    color: "#153E75"
  },
  infoBox: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    elevation: 3
  },
  heading: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#153E75"
  },
  subtitle: {
    fontSize: 13,
    color: "#687789",
    marginTop: 5
  },
  count: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#153E75",
    marginTop: 7
  },
  map: {
    flex: 1
  },
  listButton: {
    backgroundColor: "#153E75",
    padding: 16,
    margin: 15,
    borderRadius: 12,
    alignItems: "center"
  },
  listButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold"
  }
});
