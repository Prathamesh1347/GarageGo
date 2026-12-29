import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from "react-native";
import { registerUser, friendlyAuthError } from "../services/authService";
import { COLORS } from "../constants/colors";

export default function RegisterScreen({ navigation }) {
  const [name,setName]=useState(""); const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [role,setRole]=useState("customer"); const [loading,setLoading]=useState(false);
  async function handleRegister() {
    if (!name.trim() || !email.trim() || !password) return Alert.alert("Error","Please fill in all fields.");
    if (password.length < 6) return Alert.alert("Error","Password must be at least 6 characters.");
    try { setLoading(true); await registerUser(name,email,password,role); Alert.alert("Success","Account created. Please log in.",[{text:"OK",onPress:()=>navigation.navigate("Login")}]); }
    catch(e) { Alert.alert("Registration failed",friendlyAuthError(e)); } finally { setLoading(false); }
  }
  return <View style={styles.container}><Text style={styles.logo}>GarageGo</Text><Text style={styles.heading}>Create Account</Text><Text style={styles.subtitle}>Choose your account type</Text>
    <View style={styles.roles}><TouchableOpacity style={[styles.role,role==="customer"&&styles.selected]} onPress={()=>setRole("customer")}><Text style={styles.roleText}>Customer</Text></TouchableOpacity><TouchableOpacity style={[styles.role,role==="owner"&&styles.selected]} onPress={()=>setRole("owner")}><Text style={styles.roleText}>Garage Owner</Text></TouchableOpacity></View>
    <TextInput style={styles.input} placeholder="Full Name" value={name} onChangeText={setName}/><TextInput style={styles.input} placeholder="Email Address" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none"/><TextInput style={styles.input} placeholder="Password (minimum 6 characters)" value={password} onChangeText={setPassword} secureTextEntry/>
    <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={loading}>{loading?<ActivityIndicator color="#fff"/>:<Text style={styles.buttonText}>Register</Text>}</TouchableOpacity><TouchableOpacity onPress={()=>navigation.navigate("Login")}><Text style={styles.link}>Already have an account? Login</Text></TouchableOpacity>
  </View>;
}
const styles=StyleSheet.create({container:{flex:1,backgroundColor:COLORS.background,justifyContent:"center",padding:25},logo:{fontSize:35,fontWeight:"bold",color:COLORS.primary,textAlign:"center",marginBottom:24},heading:{fontSize:25,fontWeight:"bold",color:COLORS.text},subtitle:{color:COLORS.gray,marginTop:8,marginBottom:15},roles:{flexDirection:"row",gap:10,marginBottom:15},role:{flex:1,padding:13,borderWidth:1,borderColor:COLORS.border,borderRadius:9,alignItems:"center",backgroundColor:"white"},selected:{borderColor:COLORS.primary,backgroundColor:"#E8F0FA"},roleText:{fontWeight:"bold",color:COLORS.primary},input:{backgroundColor:COLORS.white,padding:16,borderRadius:10,marginBottom:15,borderWidth:1,borderColor:COLORS.border},button:{backgroundColor:COLORS.primary,padding:16,borderRadius:10,alignItems:"center"},buttonText:{color:COLORS.white,fontWeight:"bold"},link:{textAlign:"center",marginTop:20,color:COLORS.secondary}});
