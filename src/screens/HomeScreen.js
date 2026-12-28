
import React from "react";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView
} from "react-native";

export default function HomeScreen({ navigation, route }) {
  const name = route.params?.name || "Customer";

  const services = [
    {
      title: "Find Garages",
      icon: "🔧",
      description: "Discover available garages",
      screen: "GarageList"
    },
    {
      title: "Nearby Garages Map",
      icon: "📍",
      description: "Find garages on the map",
      screen: "NearbyGarages"
    },
    {
      title: "My Bookings",
      icon: "📅",
      description: "View your appointments",
      screen: "MyBookings"
    },
    {
      title: "My Profile",
      icon: "👤",
      description: "Manage your account",
      screen: "Profile"
    }
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.welcome}>Welcome, {name}!</Text>
        <Text style={styles.subtitle}>
          Your vehicle care starts here.
        </Text>
      </View>

      <Text style={styles.heading}>
        What do you need today?
      </Text>

      {services.map((service) => (
        <TouchableOpacity
          key={service.title}
          style={styles.card}
          onPress={() => navigation.navigate(service.screen)}
        >
          <Text style={styles.icon}>{service.icon}</Text>

          <View style={styles.cardText}>
            <Text style={styles.cardTitle}>
              {service.title}
            </Text>

            <Text style={styles.description}>
              {service.description}
            </Text>
          </View>

          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F7FB"
  },
  header: {
    backgroundColor: "#153E75",
    padding: 28,
    paddingTop: 55,
    paddingBottom: 40,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25
  },
  welcome: {
    color: "#FFFFFF",
    fontSize: 27,
    fontWeight: "bold"
  },
  subtitle: {
    color: "#DCE8F8",
    fontSize: 15,
    marginTop: 8
  },
  heading: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1B2738",
    margin: 20
  },
  card: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 18,
    marginBottom: 15,
    padding: 20,
    borderRadius: 15,
    flexDirection: "row",
    alignItems: "center",
    elevation: 2
  },
  icon: {
    fontSize: 30,
    marginRight: 17
  },
  cardText: {
    flex: 1
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#1B2738"
  },
  description: {
    fontSize: 13,
    color: "#788494",
    marginTop: 5
  },
  arrow: {
    fontSize: 28,
    color: "#153E75"
  }
});
