import React from "react";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity
} from "react-native";

export default function GarageDetailsScreen({ navigation, route }) {
  const { garage } = route.params;

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.name}>{garage.name}</Text>

      <Text style={styles.address}>
        📍 {garage.address || "Address not provided"}
      </Text>

      <Text style={styles.heading}>About this garage</Text>

      <Text style={styles.description}>
        {garage.description || "No description available."}
      </Text>

      <Text style={styles.heading}>Available Services</Text>

      {(garage.services || []).map((service, index) => (
        <View key={index} style={styles.service}>
          <Text style={styles.serviceText}>✓ {service}</Text>
        </View>
      ))}

      <Text style={styles.price}>
        Starting Price: ₹{garage.startingPrice || 0}
      </Text>

      <TouchableOpacity
        style={styles.button}
        onPress={() =>
          navigation.navigate("Booking", { garage })
        }
      >
        <Text style={styles.buttonText}>Book Appointment</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F7FB",
    padding: 22
  },
  name: {
    fontSize: 27,
    fontWeight: "bold",
    color: "#153E75",
    marginTop: 25
  },
  address: {
    color: "#666666",
    marginTop: 10
  },
  heading: {
    fontSize: 19,
    fontWeight: "bold",
    marginTop: 28,
    marginBottom: 12,
    color: "#153E75"
  },
  description: {
    color: "#555555",
    fontSize: 15
  },
  service: {
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 10,
    marginBottom: 9
  },
  serviceText: {
    color: "#333333",
    fontSize: 15
  },
  price: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#16834A",
    marginTop: 20
  },
  button: {
    backgroundColor: "#153E75",
    padding: 17,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 25,
    marginBottom: 30
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16
  }
});