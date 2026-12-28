
import React, { useCallback, useState } from "react";

import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Alert
} from "react-native";

import { useFocusEffect } from "@react-navigation/native";
import { getMyBookings } from "../services/bookingService";

export default function MyBookingsScreen() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadBookings = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getMyBookings();
      setBookings(data);
    } catch (error) {
      Alert.alert("Unable to load bookings", error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadBookings();
    }, [loadBookings])
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#153E75" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>My Bookings</Text>

      <FlatList
        data={bookings}
        keyExtractor={(item) => item.id}
        onRefresh={loadBookings}
        refreshing={loading}
        ListEmptyComponent={
          <Text style={styles.empty}>
            You haven't made any bookings yet.
          </Text>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.garage}>{item.garageName}</Text>
            <Text style={styles.detail}>Service: {item.service}</Text>
            <Text style={styles.detail}>Date: {item.bookingDate}</Text>
            <Text style={styles.detail}>Time: {item.bookingTime}</Text>
            <Text style={styles.detail}>
              Address: {item.garageAddress || "Not provided"}
            </Text>

            <Text style={styles.status}>
              Status: {item.status || "pending"}
            </Text>
          </View>
        )}
      />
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
    padding: 18,
    borderRadius: 13,
    marginBottom: 14,
    elevation: 2
  },
  garage: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#153E75",
    marginBottom: 10
  },
  detail: {
    color: "#555",
    marginTop: 5
  },
  status: {
    color: "#B7791F",
    fontWeight: "bold",
    marginTop: 12
  },
  empty: {
    textAlign: "center",
    color: "#777",
    marginTop: 40
  }
});
