
import React, { useState, useCallback } from "react";

import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert
} from "react-native";

import { useFocusEffect } from "@react-navigation/native";
import { getGarages } from "../services/garageService";

export default function GarageListScreen({ navigation }) {
  const [garages, setGarages] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadGarages = useCallback(async () => {
    try {
      setLoading(true);

      const data = await getGarages();

      console.log("Garages received from Firebase:", data);

      setGarages(data);
    } catch (error) {
      console.log("Garage loading error:", error);
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadGarages();
    }, [loadGarages])
  );

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Available Garages</Text>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#153E75" />
          <Text>Loading garages...</Text>
        </View>
      ) : (
        <FlatList
          data={garages}
          keyExtractor={(item) => item.id}
          onRefresh={loadGarages}
          refreshing={loading}
          ListEmptyComponent={
            <Text style={styles.empty}>
              No garages available yet.
            </Text>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() =>
                navigation.navigate("GarageDetails", {
                  garage: item
                })
              }
            >
              <Text style={styles.name}>{item.name}</Text>

              <Text style={styles.address}>
                📍 {item.address || "Address not provided"}
              </Text>

              <Text style={styles.price}>
                Starting from ₹{item.startingPrice || 0}
              </Text>

              <Text style={styles.link}>
                View Details →
              </Text>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F7FB",
    padding: 18
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center"
  },
  heading: {
    fontSize: 25,
    fontWeight: "bold",
    color: "#153E75",
    marginBottom: 20
  },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 14,
    marginBottom: 15,
    elevation: 2
  },
  name: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#153E75"
  },
  address: {
    marginTop: 10,
    color: "#555555"
  },
  price: {
    marginTop: 10,
    fontWeight: "bold",
    color: "#16834A"
  },
  link: {
    marginTop: 15,
    color: "#153E75",
    fontWeight: "bold"
  },
  empty: {
    textAlign: "center",
    marginTop: 40,
    color: "#777777"
  }
});
