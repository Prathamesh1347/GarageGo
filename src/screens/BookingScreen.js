
import React, { useState } from "react";

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator
} from "react-native";

import DateTimePicker from "@react-native-community/datetimepicker";
import { createBooking } from "../services/bookingService";

export default function BookingScreen({ navigation, route }) {
  const { garage } = route.params;

  const services = Array.isArray(garage.services)
    ? garage.services
    : [];

  const [service, setService] = useState(services[0] || "");
  const [date, setDate] = useState(new Date());
  const [time, setTime] = useState(new Date());
  const [pickerMode, setPickerMode] = useState(null);
  const [loading, setLoading] = useState(false);

  function formatDate(value) {
    return value.toISOString().split("T")[0];
  }

  function formatTime(value) {
    return value.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  async function handleBooking() {
    if (!service) {
      Alert.alert("Choose a service", "Please select a garage service.");
      return;
    }

    if (date < new Date(new Date().setHours(0, 0, 0, 0))) {
      Alert.alert("Invalid date", "Please choose today or a future date.");
      return;
    }

    try {
      setLoading(true);

      await createBooking(
        garage,
        service,
        formatDate(date),
        formatTime(time)
      );

      Alert.alert(
        "Booking submitted",
        "Your appointment request has been saved.",
        [
          {
            text: "View My Bookings",
            onPress: () => navigation.replace("MyBookings")
          }
        ]
      );
    } catch (error) {
      Alert.alert("Booking failed", error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Book Appointment</Text>
      <Text style={styles.garage}>{garage.name}</Text>

      <Text style={styles.label}>Choose a service</Text>

      {services.length === 0 ? (
        <Text style={styles.note}>
          This garage has not added any services yet.
        </Text>
      ) : (
        services.map((item) => (
          <TouchableOpacity
            key={item}
            style={[
              styles.option,
              service === item && styles.selected
            ]}
            onPress={() => setService(item)}
          >
            <Text style={styles.optionText}>
              {service === item ? "✓ " : ""}
              {item}
            </Text>
          </TouchableOpacity>
        ))
      )}

      <Text style={styles.label}>Appointment date</Text>

      <TouchableOpacity
        style={styles.option}
        onPress={() => setPickerMode("date")}
      >
        <Text style={styles.optionText}>{formatDate(date)}</Text>
      </TouchableOpacity>

      <Text style={styles.label}>Appointment time</Text>

      <TouchableOpacity
        style={styles.option}
        onPress={() => setPickerMode("time")}
      >
        <Text style={styles.optionText}>{formatTime(time)}</Text>
      </TouchableOpacity>

      {pickerMode && (
        <DateTimePicker
          value={pickerMode === "date" ? date : time}
          mode={pickerMode}
          minimumDate={pickerMode === "date" ? new Date() : undefined}
          onChange={(event, selectedValue) => {
            setPickerMode(null);

            if (event.type === "set" && selectedValue) {
              if (pickerMode === "date") {
                setDate(selectedValue);
              } else {
                setTime(selectedValue);
              }
            }
          }}
        />
      )}

      <TouchableOpacity
        style={styles.button}
        onPress={handleBooking}
        disabled={loading || services.length === 0}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.buttonText}>Confirm Booking</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F7FB",
    padding: 22
  },
  heading: {
    fontSize: 25,
    fontWeight: "bold",
    color: "#153E75",
    marginBottom: 10
  },
  garage: {
    fontSize: 17,
    marginBottom: 20,
    color: "#555"
  },
  label: {
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 18,
    marginBottom: 9,
    color: "#153E75"
  },
  option: {
    backgroundColor: "#FFFFFF",
    padding: 15,
    borderRadius: 10,
    marginBottom: 9,
    borderWidth: 1,
    borderColor: "#DCE3ED"
  },
  selected: {
    borderColor: "#153E75",
    backgroundColor: "#E8F0FA"
  },
  optionText: {
    fontSize: 15,
    color: "#263445"
  },
  note: {
    color: "#A33",
    marginVertical: 10
  },
  button: {
    backgroundColor: "#153E75",
    padding: 17,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 28
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16
  }
});
