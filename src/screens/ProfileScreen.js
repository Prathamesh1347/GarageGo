
import React, { useEffect, useState } from "react";

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert
} from "react-native";

import { doc, getDoc } from "firebase/firestore";
import { signOut } from "firebase/auth";
import { auth, db } from "../services/firebase";

export default function ProfileScreen({ navigation }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProfile() {
      try {
        const user = auth.currentUser;

        if (!user) {
          throw new Error("Please log in again.");
        }

        const result = await getDoc(doc(db, "users", user.uid));

        if (result.exists()) {
          setProfile(result.data());
        } else {
          throw new Error("Your profile was not found.");
        }
      } catch (error) {
        Alert.alert("Profile error", error.message);
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  async function handleLogout() {
    try {
      await signOut(auth);

      navigation.reset({
        index: 0,
        routes: [{ name: "Login" }]
      });
    } catch (error) {
      Alert.alert("Logout failed", error.message);
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#153E75" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>My Profile</Text>

      {profile && (
        <View style={styles.card}>
          <Text style={styles.name}>{profile.name}</Text>
          <Text style={styles.detail}>{profile.email}</Text>
          <Text style={styles.detail}>
            Account type: {profile.role || "customer"}
          </Text>
        </View>
      )}

      <TouchableOpacity style={styles.button} onPress={handleLogout}>
        <Text style={styles.buttonText}>Logout</Text>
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
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center"
  },
  heading: {
    fontSize: 25,
    fontWeight: "bold",
    color: "#153E75",
    marginBottom: 22
  },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 22,
    borderRadius: 14,
    elevation: 2
  },
  name: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#153E75",
    marginBottom: 12
  },
  detail: {
    color: "#555",
    marginTop: 8
  },
  button: {
    backgroundColor: "#B42318",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 25
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold"
  }
});
