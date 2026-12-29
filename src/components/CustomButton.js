import React from "react";
import { TouchableOpacity, Text, ActivityIndicator, StyleSheet } from "react-native";
export default function CustomButton({ title, onPress, loading=false, disabled=false, style }) {
  return <TouchableOpacity accessibilityRole="button" style={[styles.button,style,(disabled||loading)&&styles.disabled]} onPress={onPress} disabled={disabled||loading}>{loading?<ActivityIndicator color="#fff"/>:<Text style={styles.text}>{title}</Text>}</TouchableOpacity>;
}
const styles=StyleSheet.create({button:{backgroundColor:"#153E75",padding:15,borderRadius:10,alignItems:"center"},disabled:{opacity:0.6},text:{color:"white",fontWeight:"bold",fontSize:16}});
