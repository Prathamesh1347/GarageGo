import React,{useCallback,useState} from "react";
import {View,Text,FlatList,StyleSheet,ActivityIndicator,TouchableOpacity,Alert,RefreshControl} from "react-native";
import {useFocusEffect} from "@react-navigation/native";
import {getMyBookings} from "../services/bookingService";
const GREEN="#087A4B",INK="#142334",MUTED="#718096";
const labels={pending:"Requested",accepted:"Accepted",in_progress:"In progress",completed:"Completed",rejected:"Declined",cancelled:"Cancelled"};
export default function MyBookingsScreen(){
 const [bookings,setBookings]=useState([]);const [loading,setLoading]=useState(true);
 const load=useCallback(async()=>{try{setLoading(true);setBookings(await getMyBookings());}catch(e){Alert.alert("Unable to load bookings",e.message);}finally{setLoading(false);}},[]);
 useFocusEffect(useCallback(()=>{load();},[load]));
 if(loading)return <View style={styles.center}><ActivityIndicator size="large" color={GREEN}/></View>;
 return <View style={styles.container}><Text style={styles.title}>My bookings</Text><Text style={styles.sub}>Track your vehicle service from request to completion.</Text><FlatList data={bookings} keyExtractor={x=>x.id} onRefresh={load} refreshing={loading} contentContainerStyle={{paddingBottom:25}} ListEmptyComponent={<Text style={styles.empty}>No bookings yet. Find an approved garage to book your first service.</Text>} renderItem={({item})=>{const done=item.status==="completed",bad=["rejected","cancelled"].includes(item.status);return <View style={styles.card}><View style={styles.top}><Text style={styles.garage}>{item.garageName||"Garage"}</Text><View style={[styles.badge,{backgroundColor:done?"#E7F6ED":bad?"#FDECEC":"#FFF4DB"}]}><Text style={{color:done?GREEN:bad?"#B42318":"#936000",fontWeight:"800",fontSize:11}}>{labels[item.status]||item.status}</Text></View></View><Text style={styles.detail}>{item.service} · {(item.vehicleType||"car").toUpperCase()} {item.vehicleNumber?`· ${item.vehicleNumber}`:""}</Text><Text style={styles.detail}>📅 {item.bookingDate} at {item.bookingTime} {item.bookingMode==="preferred"?"(preferred time request)":""}</Text><Text style={styles.detail}>📍 {item.garageAddress||"Address not provided"}</Text><View style={styles.footer}><Text style={styles.payment}>Payment: {item.paymentStatus||"unpaid"} · {item.paymentMethod==="owner_decides"?"Garage preference":"At garage"}</Text><Text style={styles.id}>#{item.id.slice(0,7).toUpperCase()}</Text></View></View>;}}/></View>;
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F9FB",
    padding: 18,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 25,
    fontWeight: "800",
    color: INK,
  },
  sub: {
    color: MUTED,
    marginTop: 5,
    marginBottom: 15,
  },
  card: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 13,
    marginBottom: 11,
    borderWidth: 1,
    borderColor: "#E8EDF0",
  },
  top: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  garage: {
    fontSize: 15,
    fontWeight: "800",
    color: INK,
    flex: 1,
  },
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 15,
  },
  detail: {
    fontSize: 12,
    color: MUTED,
    marginTop: 9,
    lineHeight: 18,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: "#EEF1F3",
    marginTop: 12,
    paddingTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  payment: {
    fontSize: 10,
    color: GREEN,
    fontWeight: "700",
    flex: 1,
  },
  id: {
    fontSize: 10,
    color: MUTED,
  },
  empty: {
    color: MUTED,
    textAlign: "center",
    marginTop: 55,
    lineHeight: 21,
  },
});