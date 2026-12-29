import React, { useState } from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator
} from "react-native";

import { loginUser, resetPassword, friendlyAuthError } from "../services/authService";
import { COLORS } from "../constants/colors";

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email.trim() || !password) {
      Alert.alert("Error", "Please enter email and password");
      return;
    }

    try {
      setLoading(true);

      const result = await loginUser(
        email.trim(),
        password
      );

      const destination = result.isAdmin
        ? "AdminDashboard"
        : result.profile.role === "owner"
          ? "OwnerDashboard"
          : "Home";
      navigation.replace(destination, { name: result.profile.name });

    } catch (error) {
      Alert.alert("Login Failed", friendlyAuthError(error));
    } finally {
      setLoading(false);
    }
  }

  async function handleReset() {
    try { await resetPassword(email); Alert.alert("Password reset", "If an account exists for this email, a reset link has been sent."); }
    catch (error) { Alert.alert("Password reset", friendlyAuthError(error)); }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>GarageGo</Text>

      <Text style={styles.heading}>Welcome Back!</Text>

      <Text style={styles.subtitle}>
        Login to book your garage appointment
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Email Address"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <TextInput
        style={styles.input}
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity
        style={styles.button}
        onPress={handleLogin}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.buttonText}>Login</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={handleReset}>
        <Text style={styles.link}>Forgot password?</Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => navigation.navigate("Register")}
      >
        <Text style={styles.link}>
          Don't have an account? Register
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: "center",
    padding: 25
  },
  logo: {
    fontSize: 35,
    fontWeight: "bold",
    color: COLORS.primary,
    textAlign: "center",
    marginBottom: 30
  },
  heading: {
    fontSize: 25,
    fontWeight: "bold",
    color: COLORS.text
  },
  subtitle: {
    color: COLORS.gray,
    marginBottom: 25,
    marginTop: 8
  },
  input: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: COLORS.border
  },
  button: {
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: 10,
    alignItems: "center"
  },
  buttonText: {
    color: COLORS.white,
    fontWeight: "bold"
  },
  link: {
    textAlign: "center",
    marginTop: 20,
    color: COLORS.secondary
  }
});
