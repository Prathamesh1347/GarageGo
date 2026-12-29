import React from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";
export default function ServiceCard({ title, selected=false, onPress }) {
  return <TouchableOpacity onPress={onPress} style={[styles.card,selected&&styles.selected]}><Text style={styles.text}>{selected?"✓ ":""}{title}</Text></TouchableOpacity>;
}
const styles=StyleSheet.create({card:{padding:14,backgroundColor:"white",borderWidth:1,borderColor:"#DCE3ED",borderRadius:10,marginBottom:9},selected:{borderColor:"#153E75",backgroundColor:"#E8F0FA"},text:{color:"#263445",fontSize:15}});
