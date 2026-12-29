import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
export default function GarageCard({ garage, onPress }) {
  return <TouchableOpacity style={styles.card} onPress={onPress}><Text style={styles.name}>{garage.name}</Text><Text style={styles.detail}>📍 {garage.address||"Address not provided"}</Text><Text style={styles.price}>Starting from ₹{garage.startingPrice||0}</Text><Text style={styles.link}>View details →</Text></TouchableOpacity>;
}
const styles=StyleSheet.create({card:{backgroundColor:"white",padding:18,borderRadius:13,marginBottom:14,elevation:2},name:{fontSize:18,fontWeight:"bold",color:"#153E75"},detail:{color:"#555",marginTop:8},price:{color:"#16834A",fontWeight:"bold",marginTop:8},link:{color:"#153E75",fontWeight:"bold",marginTop:12}});
