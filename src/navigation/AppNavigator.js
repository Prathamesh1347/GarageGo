import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import LoginScreen from "../screens/LoginScreen";
import RegisterScreen from "../screens/RegisterScreen";
import HomeScreen from "../screens/HomeScreen";
import OwnerDashboard from "../screens/OwnerDashboard";
import AdminDashboard from "../screens/AdminDashboard";
import GarageListScreen from "../screens/GarageListScreen";
import NearbyGaragesScreen from "../screens/NearbyGaragesScreen";
import GarageDetailsScreen from "../screens/GarageDetailsScreen";
import BookingScreen from "../screens/BookingScreen";
import MyBookingsScreen from "../screens/MyBookingsScreen";
import ProfileScreen from "../screens/ProfileScreen";

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login" screenOptions={{
        headerTintColor: "#153E75",
        headerTitleStyle: { fontWeight: "bold" },
        contentStyle: { backgroundColor: "#F4F7FB" }
      }}>
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Register" component={RegisterScreen} options={{ title: "Create Account" }} />
        <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
        <Stack.Screen name="OwnerDashboard" component={OwnerDashboard} options={{ title: "Garage Owner" }} />
        <Stack.Screen name="AdminDashboard" component={AdminDashboard} options={{ title: "Administration" }} />
        <Stack.Screen name="GarageList" component={GarageListScreen} options={{ title: "Find Garages" }} />
        <Stack.Screen name="NearbyGarages" component={NearbyGaragesScreen} options={{ title: "Nearby Garages" }} />
        <Stack.Screen name="GarageDetails" component={GarageDetailsScreen} options={{ title: "Garage Details" }} />
        <Stack.Screen name="Booking" component={BookingScreen} options={{ title: "Book Appointment" }} />
        <Stack.Screen name="MyBookings" component={MyBookingsScreen} options={{ title: "My Bookings" }} />
        <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: "My Profile" }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
