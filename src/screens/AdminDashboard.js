import React, { useCallback, useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { getIdTokenResult } from "firebase/auth";
import { auth } from "../services/firebase";
import { getAllGaragesForAdmin, setGarageApproval } from "../services/garageService";
import { getAllBookingsForAdmin } from "../services/bookingService";

export default function AdminDashboard() {
  const [garages,setGarages] = useState([]); const [bookings,setBookings] = useState([]); const [loading,setLoading] = useState(true); const [authorized,setAuthorized] = useState(false);
  const load = useCallback(async () => {
    try {
      setLoading(true);
      if (!auth.currentUser) throw new Error("Please log in.");
      const token = await getIdTokenResult(auth.currentUser, true);
      if (token.claims.admin !== true) { setAuthorized(false); return; }
      setAuthorized(true);
      const [g,b] = await Promise.all([getAllGaragesForAdmin(),getAllBookingsForAdmin()]); setGarages(g); setBookings(b);
    } catch(e) { Alert.alert("Admin dashboard",e.message); }
    finally { setLoading(false); }
  },[]);
  useFocusEffect(useCallback(()=>{load();},[load]));
  async function approve(id,status) { try { await setGarageApproval(id,status); await load(); } catch(e) { Alert.alert("Update failed",e.message); } }
  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#153E75" /></View>;
  if (!authorized) return <View style={styles.center}><Text style={styles.title}>Admin access required</Text><Text>This account has no verified admin permission.</Text></View>;
  return <ScrollView style={styles.container}>
    <Text style={styles.title}>Admin Dashboard</Text><Text style={styles.summary}>Garages: {garages.length} · Bookings: {bookings.length}</Text>
    <Text style={styles.section}>Garage approvals</Text>
    {garages.map(g=><View key={g.id} style={styles.card}><Text style={styles.name}>{g.name}</Text><Text>{g.address}</Text><Text style={styles.status}>Status: {g.status}</Text>{g.status !== "active" && <View style={styles.row}><TouchableOpacity style={styles.approve} onPress={()=>approve(g.id,"active")}><Text style={styles.white}>Approve</Text></TouchableOpacity><TouchableOpacity style={styles.reject} onPress={()=>approve(g.id,"rejected")}><Text style={styles.white}>Reject</Text></TouchableOpacity></View>}</View>)}
    <Text style={styles.section}>All bookings</Text>
    {bookings.map(b=><View key={b.id} style={styles.card}><Text style={styles.name}>{b.garageName}</Text><Text>{b.customerEmail} · {b.service}</Text><Text>{b.bookingDate} {b.bookingTime} · {b.status}</Text></View>)}
  </ScrollView>;
}
const styles=StyleSheet.create({container:{flex:1,backgroundColor:"#F4F7FB",padding:18},center:{flex:1,alignItems:"center",justifyContent:"center",padding:25},title:{fontSize:25,fontWeight:"bold",color:"#153E75",marginBottom:10},summary:{color:"#555"},section:{fontSize:19,fontWeight:"bold",color:"#153E75",marginTop:22,marginBottom:10},card:{backgroundColor:"white",padding:15,borderRadius:12,marginBottom:12},name:{fontSize:17,fontWeight:"bold",color:"#153E75",marginBottom:5},status:{marginTop:7,fontWeight:"bold"},row:{flexDirection:"row",gap:10,marginTop:12},approve:{backgroundColor:"#16834A",padding:11,borderRadius:8},reject:{backgroundColor:"#B42318",padding:11,borderRadius:8},white:{color:"white",fontWeight:"bold"}});
