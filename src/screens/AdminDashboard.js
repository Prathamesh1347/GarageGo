import React, { useCallback, useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, TextInput } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { getIdTokenResult } from "firebase/auth";
import { auth } from "../services/firebase";
import { getAllGaragesForAdmin, getAllUsersForAdmin, setGarageApproval } from "../services/garageService";
import { getAllBookingsForAdmin } from "../services/bookingService";
import { logoutUser } from "../services/authService";

export default function AdminDashboard({ navigation }) {
  const [garages,setGarages]=useState([]); const [bookings,setBookings]=useState([]); const [users,setUsers]=useState([]); const [loading,setLoading]=useState(true); const [authorized,setAuthorized]=useState(false); const [reasons,setReasons]=useState({});
  const load=useCallback(async()=>{try{setLoading(true);if(!auth.currentUser)throw new Error("Please log in.");const token=await getIdTokenResult(auth.currentUser,true);if(token.claims.admin!==true){setAuthorized(false);return;}setAuthorized(true);const [g,b,u]=await Promise.all([getAllGaragesForAdmin(),getAllBookingsForAdmin(),getAllUsersForAdmin()]);setGarages(g);setBookings(b);setUsers(u);}catch(e){Alert.alert("Admin dashboard",e.message);}finally{setLoading(false);}},[]);
  useFocusEffect(useCallback(()=>{load();},[load]));
  async function approve(id,status){try{const reason=(reasons[id]||"").trim();if(status==="rejected"&&!reason){Alert.alert("Reason required","Enter a short reason before rejecting this application.");return;}await setGarageApproval(id,status,reason);Alert.alert("Updated",status==="active"?"Garage approved and now visible to customers.":"Garage application rejected.");await load();}catch(e){Alert.alert("Update failed",e.message);}}
  function logout(){Alert.alert("Logout","Log out of the admin account?",[{text:"Cancel",style:"cancel"},{text:"Logout",style:"destructive",onPress:async()=>{try{await logoutUser();navigation.reset({index:0,routes:[{name:"Login"}]});}catch(e){Alert.alert("Logout failed",e.message);}}}]);}
  if(loading)return <View style={styles.center}><ActivityIndicator size="large" color="#087A4B"/></View>;
  if(!authorized)return <View style={styles.center}><Text style={styles.title}>Admin access required</Text><Text>This account has no verified admin permission.</Text><TouchableOpacity style={styles.button} onPress={logout}><Text style={styles.white}>Logout</Text></TouchableOpacity></View>;
  const pending=garages.filter(g=>g.status==="pending"); const reviewed=garages.filter(g=>g.status!=="pending");
  return <ScrollView style={styles.container} contentContainerStyle={{paddingBottom:35}}>
    <View style={styles.header}><Text style={styles.title}>Admin Dashboard</Text><TouchableOpacity style={styles.logout} onPress={logout}><Text style={styles.logoutText}>Logout</Text></TouchableOpacity></View>
    <Text style={styles.summary}>Users: {users.length} · Pending: {pending.length} · Garages: {garages.length} · Bookings: {bookings.length}</Text>
    <Text style={styles.section}>Pending garage applications</Text>
    {pending.length===0?<Text style={styles.muted}>No pending applications.</Text>:pending.map(g=><View key={g.id} style={styles.card}>
      <Text style={styles.name}>{g.name}</Text><Text>{g.address}</Text><Text>Phone: {g.phone||"Not provided"}</Text><Text>Services: {(g.services||[]).join(", ")}</Text><Text>Starting price: ₹{g.startingPrice??0}</Text><Text style={styles.status}>Status: PENDING</Text>
      <TextInput style={styles.input} placeholder="Reason if rejecting this garage" value={reasons[g.id]||""} onChangeText={v=>setReasons(old=>({...old,[g.id]:v}))}/>
      <View style={styles.row}><TouchableOpacity style={styles.approve} onPress={()=>approve(g.id,"active")}><Text style={styles.white}>Approve</Text></TouchableOpacity><TouchableOpacity style={styles.reject} onPress={()=>approve(g.id,"rejected")}><Text style={styles.white}>Reject</Text></TouchableOpacity></View>
    </View>)}
    <Text style={styles.section}>Previously reviewed garages</Text>
    {reviewed.map(g=><View key={g.id} style={styles.card}><Text style={styles.name}>{g.name}</Text><Text>{g.address}</Text><Text style={styles.status}>Status: {g.status?.toUpperCase()}</Text>{g.rejectionReason?<Text style={styles.reason}>Rejection reason: {g.rejectionReason}</Text>:null}{g.status==="rejected"&&<TouchableOpacity style={styles.approve} onPress={()=>approve(g.id,"active")}><Text style={styles.white}>Approve now</Text></TouchableOpacity>}</View>)}
    <Text style={styles.section}>User directory</Text>{users.length===0?<Text style={styles.muted}>No users found.</Text>:users.map(u=><View key={u.id} style={styles.card}><Text style={styles.name}>{u.name||"Unnamed user"}</Text><Text>{u.email||"No email"}</Text><Text style={styles.status}>Role: {(u.role||"unknown").toUpperCase()}</Text></View>)}
    <Text style={styles.section}>All bookings</Text>
    {bookings.length===0?<Text style={styles.muted}>No bookings yet.</Text>:bookings.map(b=><View key={b.id} style={styles.card}><Text style={styles.name}>{b.garageName}</Text><Text>{b.customerEmail} · {b.service}</Text><Text>{b.bookingDate} {b.bookingTime} · {b.status}</Text></View>)}
  </ScrollView>;
}
const styles=StyleSheet.create({container:{flex:1,backgroundColor:"#F7F9FB",padding:18},center:{flex:1,alignItems:"center",justifyContent:"center",padding:25},header:{flexDirection:"row",alignItems:"center",justifyContent:"space-between"},title:{fontSize:25,fontWeight:"bold",color:"#087A4B",marginBottom:10},logout:{backgroundColor:"#FDECEC",padding:10,borderRadius:8},logoutText:{color:"#B42318",fontWeight:"bold"},summary:{color:"#555"},section:{fontSize:19,fontWeight:"bold",color:"#087A4B",marginTop:22,marginBottom:10},muted:{color:"#687789"},card:{backgroundColor:"white",padding:15,borderRadius:12,marginBottom:12},name:{fontSize:17,fontWeight:"bold",color:"#087A4B",marginBottom:5},status:{marginTop:7,fontWeight:"bold",color:"#A66A00"},reason:{color:"#B42318",marginTop:6},input:{borderWidth:1,borderColor:"#DCE3ED",borderRadius:8,padding:10,marginTop:12},row:{flexDirection:"row",gap:10,marginTop:12},approve:{backgroundColor:"#16834A",padding:11,borderRadius:8,alignSelf:"flex-start",marginTop:10},reject:{backgroundColor:"#B42318",padding:11,borderRadius:8},white:{color:"white",fontWeight:"bold"},button:{backgroundColor:"#087A4B",padding:12,borderRadius:8,marginTop:18}});
