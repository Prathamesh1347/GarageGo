
import React from "react";

import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import LoginScreen from "./src/screens/LoginScreen";
import RegisterScreen from "./src/screens/RegisterScreen";
import HomeScreen from "./src/screens/HomeScreen";
import GarageListScreen from "./src/screens/GarageListScreen";
import GarageDetailsScreen from "./src/screens/GarageDetailsScreen";
import BookingScreen from "./src/screens/BookingScreen";
import MyBookingsScreen from "./src/screens/MyBookingsScreen";
import ProfileScreen from "./src/screens/ProfileScreen";
import NearbyGaragesScreen from "./src/screens/NearbyGaragesScreen";

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{
          headerShown: true,
          headerTintColor: "#153E75",
          headerTitleStyle: { fontWeight: "bold" }
        }}
      >
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{ headerShown: false }}
        />

        <Stack.Screen
          name="Register"
          component={RegisterScreen}
          options={{ title: "Create Account" }}
        />

        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ headerShown: false }}
        />

        <Stack.Screen
          name="GarageList"
          component={GarageListScreen}
          options={{ title: "Find Garages" }}
        />

        <Stack.Screen
          name="NearbyGarages"
          component={NearbyGaragesScreen}
          options={{ title: "Nearby Garages" }}
        />

        <Stack.Screen
          name="GarageDetails"
          component={GarageDetailsScreen}
          options={{ title: "Garage Details" }}
        />

        <Stack.Screen
          name="Booking"
          component={BookingScreen}
          options={{ title: "Book Appointment" }}
        />

        <Stack.Screen
          name="MyBookings"
          component={MyBookingsScreen}
          options={{ title: "My Bookings" }}
        />

        <Stack.Screen
          name="Profile"
          component={ProfileScreen}
          options={{ title: "My Profile" }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
