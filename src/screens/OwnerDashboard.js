
import React, { useCallback, useState } from "react";

import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator
} from "react-native";

import { useFocusEffect } from "@react-navigation/native";

import { getOwnerGarages, saveOwnerGarage } from "../services/garageService";
import { getBookingsForGarage, updateBookingStatus } from "../services/bookingService";
import { logoutUser } from "../services/authService";

const emptyForm = {
  name: "",
  address: "",
  description: "",
  phone: "",
  services: "General Service, Oil Change, Brake Repair",
  startingPrice: "500",
  latitude: "",
  longitude: ""
};

export default function OwnerDashboard({ navigation }) {
  const [garages, setGarages] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const set = (key, value) =>
    setForm(old => ({ ...old, [key]: value }));

  const load = useCallback(async () => {
    try {
      setLoading(true);

      const owned = await getOwnerGarages();
      setGarages(owned);

      const all = await Promise.all(
        owned.map(g => getBookingsForGarage(g.id))
      );

      setBookings(all.flat());
    } catch (error) {
      Alert.alert("Owner dashboard", error.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  async function handleLogout() {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Logout",
          style: "destructive",
          onPress: async () => {
            try {
              setLoggingOut(true);
              await logoutUser();

              navigation.reset({
                index: 0,
                routes: [{ name: "Login" }]
              });
            } catch (error) {
              Alert.alert("Logout failed", error.message);
            } finally {
              setLoggingOut(false);
            }
          }
        }
      ]
    );
  }

  function editGarage(g) {
    setEditingId(g.id);

    setForm({
      name: g.name || "",
      address: g.address || "",
      description: g.description || "",
      phone: g.phone || "",
      services: (g.services || []).join(", "),
      startingPrice: String(g.startingPrice ?? 0),
      latitude: g.latitude == null ? "" : String(g.latitude),
      longitude: g.longitude == null ? "" : String(g.longitude)
    });
  }

  async function save() {
    try {
      setSaving(true);

      await saveOwnerGarage(form, editingId);

      Alert.alert(
        "Saved",
        editingId
          ? "Garage details updated."
          : "Garage submitted for admin approval."
      );

      setForm(emptyForm);
      setEditingId(null);
      await load();
    } catch (error) {
      Alert.alert("Could not save garage", error.message);
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(id, status) {
    try {
      await updateBookingStatus(id, status);
      await load();
    } catch (error) {
      Alert.alert("Booking update failed", error.message);
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#153E75" />
        <Text>Loading owner dashboard...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 35 }}
    >
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.heading}>Garage Owner Dashboard</Text>
          <Text style={styles.headerSubtitle}>
            Manage your garage and bookings
          </Text>
        </View>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          disabled={loggingOut}
        >
          <Text style={styles.logoutText}>
            {loggingOut ? "..." : "Logout"}
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.subheading}>My garages</Text>

      {garages.length === 0 ? (
        <Text style={styles.muted}>
          You have not registered a garage yet.
        </Text>
      ) : (
        garages.map(g => (
          <View key={g.id} style={styles.card}>
            <Text style={styles.cardTitle}>{g.name}</Text>
            <Text style={styles.detail}>{g.address}</Text>
            <Text style={styles.status}>
              Approval: {g.status}
            </Text>

            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => editGarage(g)}
            >
              <Text style={styles.secondaryText}>Edit garage</Text>
            </TouchableOpacity>
          </View>
        ))
      )}

      <Text style={styles.subheading}>
        {editingId ? "Edit garage" : "Register a garage"}
      </Text>

      {[
        ["name", "Garage name"],
        ["address", "Full address"],
        ["description", "Description"],
        ["phone", "Phone"],
        ["services", "Services (comma separated)"],
        ["startingPrice", "Starting price (₹)"],
        ["latitude", "Latitude (optional)"],
        ["longitude", "Longitude (optional)"]
      ].map(([key, label]) => (
        <TextInput
          key={key}
          style={styles.input}
          placeholder={label}
          value={form[key]}
          onChangeText={value => set(key, value)}
          keyboardType={
            ["startingPrice", "latitude", "longitude"].includes(key)
              ? "decimal-pad"
              : "default"
          }
        />
      ))}

      <TouchableOpacity
        style={styles.button}
        onPress={save}
        disabled={saving}
      >
        <Text style={styles.buttonText}>
          {saving
            ? "Saving..."
            : editingId
              ? "Save changes"
              : "Submit garage for approval"}
        </Text>
      </TouchableOpacity>

      {editingId && (
        <TouchableOpacity
          onPress={() => {
            setEditingId(null);
            setForm(emptyForm);
          }}
        >
          <Text style={styles.cancel}>Cancel editing</Text>
        </TouchableOpacity>
      )}

      <Text style={styles.subheading}>
        Customer booking requests
      </Text>

      {bookings.length === 0 ? (
        <Text style={styles.muted}>
          No booking requests yet.
        </Text>
      ) : (
        bookings.map(b => (
          <View key={b.id} style={styles.card}>
            <Text style={styles.cardTitle}>{b.garageName}</Text>

            <Text style={styles.detail}>
              {b.customerName || b.customerEmail || "Customer"} · {b.service}
            </Text>

            <Text style={styles.detail}>
              {b.bookingDate} at {b.bookingTime}
            </Text>

            <Text style={styles.status}>
              Status: {b.status}
            </Text>

            {b.status === "pending" && (
              <View style={styles.actions}>
                <TouchableOpacity
                  style={styles.accept}
                  onPress={() => changeStatus(b.id, "accepted")}
                >
                  <Text style={styles.buttonText}>Accept</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.reject}
                  onPress={() => changeStatus(b.id, "rejected")}
                >
                  <Text style={styles.buttonText}>Reject</Text>
                </TouchableOpacity>
              </View>
            )}

            {b.status === "accepted" && (
              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={() => changeStatus(b.id, "in_progress")}
              >
                <Text style={styles.secondaryText}>
                  Mark in progress
                </Text>
              </TouchableOpacity>
            )}

            {b.status === "in_progress" && (
              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={() => changeStatus(b.id, "completed")}
              >
                <Text style={styles.secondaryText}>
                  Mark completed
                </Text>
              </TouchableOpacity>
            )}
          </View>
        ))
      )}
    </ScrollView>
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 18
  },
  heading: {
    fontSize: 23,
    fontWeight: "bold",
    color: "#153E75"
  },
  headerSubtitle: {
    color: "#687789",
    marginTop: 5
  },
  logoutButton: {
    backgroundColor: "#B42318",
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 9,
    marginLeft: 10
  },
  logoutText: {
    color: "#FFFFFF",
    fontWeight: "bold"
  },
  subheading: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#153E75",
    marginTop: 20,
    marginBottom: 10
  },
  muted: {
    color: "#687789",
    marginVertical: 8
  },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#153E75"
  },
  detail: {
    color: "#555555",
    marginTop: 6
  },
  status: {
    color: "#A66A00",
    fontWeight: "bold",
    marginTop: 8
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DCE3ED",
    borderRadius: 9,
    padding: 13,
    marginBottom: 10
  },
  button: {
    backgroundColor: "#153E75",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 5
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold"
  },
  secondaryButton: {
    alignSelf: "flex-start",
    backgroundColor: "#E8F0FA",
    padding: 10,
    borderRadius: 8,
    marginTop: 10
  },
  secondaryText: {
    color: "#153E75",
    fontWeight: "bold"
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12
  },
  accept: {
    backgroundColor: "#16834A",
    padding: 11,
    borderRadius: 8
  },
  reject: {
    backgroundColor: "#B42318",
    padding: 11,
    borderRadius: 8
  },
  cancel: {
    textAlign: "center",
    color: "#B42318",
    marginTop: 12
  }
});
