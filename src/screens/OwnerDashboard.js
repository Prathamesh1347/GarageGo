import React,{useCallback,useState} from "react";
import {View,Text,TextInput,ScrollView,TouchableOpacity,StyleSheet,Alert,ActivityIndicator} from "react-native";
import {useFocusEffect} from "@react-navigation/native";
import {getOwnerGarages,saveOwnerGarage} from "../services/garageService";
import {getBookingsForGarage,updateBookingStatus} from "../services/bookingService";
import {logoutUser} from "../services/authService";
const GREEN="#087A4B",INK="#142334",MUTED="#718096";
const emptyForm={name:"",address:"",description:"",phone:"",services:"General Service, Oil Change, Brake Repair, Engine Repair, Tyre Service",startingPrice:"",latitude:"",longitude:"",openingTime:"09:00",closingTime:"18:00",slotDurationMins:"60",paymentPreference:"pay_at_garage",vehicleTypes:["car","bike"],workingDays:["mon","tue","wed","thu","fri","sat"]};
export default function OwnerDashboard({navigation,route}){
 const [tab,setTab]=useState("Overview");const [garages,setGarages]=useState([]);const [bookings,setBookings]=useState([]);const [form,setForm]=useState({...emptyForm});const [editingId,setEditingId]=useState(null);const [loading,setLoading]=useState(true);const [saving,setSaving]=useState(false);
 const set=(k,v)=>setForm(old=>({...old,[k]:v}));
 const load=useCallback(async()=>{try{setLoading(true);const owned=await getOwnerGarages();setGarages(owned);const lists=await Promise.all(owned.filter(g=>g.status==="active").map(g=>getBookingsForGarage(g.id)));setBookings(lists.flat());}catch(e){Alert.alert("Owner dashboard",e.message);}finally{setLoading(false);}},[]);
 useFocusEffect(useCallback(()=>{load();},[load]));
 function edit(g){if(g.status==="active"){Alert.alert("Approved garage","For important changes to an approved garage, contact platform support in this version.");return;}setEditingId(g.id);setForm({...emptyForm,...g,services:(g.services||[]).join(", "),startingPrice:g.startingPrice==null?"":String(g.startingPrice),latitude:g.latitude==null?"":String(g.latitude),longitude:g.longitude==null?"":String(g.longitude),slotDurationMins:String(g.slotDurationMins||60),vehicleTypes:g.vehicleTypes||["car","bike"],workingDays:g.workingDays||emptyForm.workingDays});setTab("Garages");}
 async function save(){try{setSaving(true);await saveOwnerGarage(form,editingId);Alert.alert("Application submitted",editingId?"Your changes were sent for review.":"Your garage is now waiting for admin approval.");setForm({...emptyForm});setEditingId(null);await load();}catch(e){Alert.alert("Could not save garage",e.message);}finally{setSaving(false);}}
 async function changeStatus(id,status){try{await updateBookingStatus(id,status);await load();}catch(e){Alert.alert("Booking update failed",e.message);}}
 function logout(){Alert.alert("Log out","Are you sure you want to log out?",[{text:"Cancel",style:"cancel"},{text:"Log out",style:"destructive",onPress:async()=>{try{await logoutUser();navigation.reset({index:0,routes:[{name:"Login"}]});}catch(e){Alert.alert("Logout failed",e.message);}}}]);}
 if(loading)return <View style={styles.center}><ActivityIndicator size="large" color={GREEN}/></View>;
 const pending=bookings.filter(b=>b.status==="pending").length,progress=bookings.filter(b=>b.status==="in_progress").length,completed=bookings.filter(b=>b.status==="completed").length;
 const tabs=["Overview","Bookings","Garages","Profile"];
 return <View style={styles.screen}><ScrollView style={styles.scroll} contentContainerStyle={{padding:18,paddingBottom:28}}>
  <View style={styles.header}><View><Text style={styles.eyebrow}>GARAGEGO PARTNER</Text><Text style={styles.title}>Welcome back 👋</Text><Text style={styles.subtitle}>Your garage operations at a glance.</Text></View><View style={styles.logo}><Text style={{fontSize:22}}>🏍️</Text></View></View>
  {tab==="Overview"&&<><View style={styles.summary}><View style={styles.stat}><Text style={styles.statNum}>{garages.length}</Text><Text style={styles.statLabel}>My garages</Text></View><View style={styles.stat}><Text style={styles.statNum}>{pending}</Text><Text style={styles.statLabel}>New requests</Text></View><View style={styles.stat}><Text style={styles.statNum}>{progress}</Text><Text style={styles.statLabel}>In service</Text></View></View><Text style={styles.section}>Garage application status</Text>{garages.length===0?<Text style={styles.muted}>Register your first garage to get started.</Text>:garages.map(g=><View key={g.id} style={styles.card}><View style={styles.row}><Text style={styles.cardTitle}>{g.name}</Text><Text style={[styles.status,{color:g.status==="active"?GREEN:g.status==="rejected"?"#B42318":"#A66A00"}]}>{g.status==="active"?"APPROVED":g.status?.toUpperCase()}</Text></View><Text style={styles.detail}>{g.address}</Text>{g.rejectionReason?<Text style={styles.rejectReason}>Admin feedback: {g.rejectionReason}</Text>:null}</View>)}<TouchableOpacity style={styles.primary} onPress={()=>setTab("Garages")}><Text style={styles.primaryText}>Manage my garages</Text></TouchableOpacity><Text style={styles.section}>Recent booking activity</Text>{bookings.slice(0,3).map(b=><View key={b.id} style={styles.card}><Text style={styles.cardTitle}>{b.service} · {(b.vehicleType||"car").toUpperCase()}</Text><Text style={styles.detail}>{b.customerName||b.customerEmail} · {b.bookingDate} {b.bookingTime}</Text><Text style={styles.status}>{b.status?.replace("_"," ").toUpperCase()}</Text></View>)}{bookings.length===0?<Text style={styles.muted}>No booking activity yet.</Text>:null}</>}
  {tab==="Bookings"&&<><Text style={styles.section}>Customer booking requests</Text>{bookings.length===0?<Text style={styles.muted}>No bookings for your approved garages yet.</Text>:bookings.map(b=><View key={b.id} style={styles.card}><Text style={styles.cardTitle}>{b.garageName}</Text><Text style={styles.detail}>{b.customerName||b.customerEmail||"Customer"} · {b.service}</Text><Text style={styles.detail}>{(b.vehicleType||"car").toUpperCase()} {b.vehicleNumber||""} · {b.bookingDate} at {b.bookingTime}</Text><Text style={styles.status}>Status: {b.status?.replace("_"," ").toUpperCase()}</Text>{b.customerNote?<Text style={styles.detail}>Note: {b.customerNote}</Text>:null}{b.status==="pending"&&<View style={styles.row}><TouchableOpacity style={styles.accept} onPress={()=>changeStatus(b.id,"accepted")}><Text style={styles.primaryText}>Accept</Text></TouchableOpacity><TouchableOpacity style={styles.reject} onPress={()=>changeStatus(b.id,"rejected")}><Text style={styles.primaryText}>Reject</Text></TouchableOpacity></View>}{b.status==="accepted"&&<TouchableOpacity style={styles.primary} onPress={()=>changeStatus(b.id,"in_progress")}><Text style={styles.primaryText}>Start service</Text></TouchableOpacity>}{b.status==="in_progress"&&<TouchableOpacity style={styles.primary} onPress={()=>changeStatus(b.id,"completed")}><Text style={styles.primaryText}>Mark completed</Text></TouchableOpacity>}</View>)}</>}
  {tab==="Garages"&&<><Text style={styles.section}>My garages ({garages.length})</Text>{garages.map(g=><View key={g.id} style={styles.card}><View style={styles.row}><Text style={styles.cardTitle}>{g.name}</Text><Text style={[styles.status,{color:g.status==="active"?GREEN:g.status==="rejected"?"#B42318":"#A66A00"}]}>{g.status?.toUpperCase()}</Text></View><Text style={styles.detail}>{g.address}</Text>{g.rejectionReason?<Text style={styles.rejectReason}>Reason: {g.rejectionReason}</Text>:null}{g.status!=="active"&&<TouchableOpacity style={styles.secondary} onPress={()=>edit(g)}><Text style={styles.secondaryText}>{g.status==="rejected"?"Edit and resubmit":"Edit application"}</Text></TouchableOpacity>}</View>)}<Text style={styles.section}>{editingId?"Edit application":"Register another garage"}</Text>
   {[['name','Garage name'],['address','Full address'],['phone','Business phone'],['description','Description'],['services','Services separated by commas'],['startingPrice','Starting price in ₹ (optional)'],['latitude','Latitude (optional)'],['longitude','Longitude (optional)'],['openingTime','Opening time (HH:mm)'],['closingTime','Closing time (HH:mm)'],['slotDurationMins','Slot length in minutes']].map(([k,label])=><TextInput key={k} style={styles.input} placeholder={label} value={String(form[k]??"")} onChangeText={v=>set(k,v)} keyboardType={['startingPrice','latitude','longitude','slotDurationMins'].includes(k)?"decimal-pad":"default"}/>)}
   <Text style={styles.fieldLabel}>Vehicles serviced</Text><View style={styles.row}>{["car","bike"].map(v=><TouchableOpacity key={v} style={styles.secondary} onPress={()=>set("vehicleTypes",form.vehicleTypes.includes(v)?form.vehicleTypes.filter(x=>x!==v):[...form.vehicleTypes,v])}><Text style={styles.secondaryText}>{form.vehicleTypes.includes(v)?"✓ ":""}{v==="car"?"Cars":"Bikes"}</Text></TouchableOpacity>)}</View>
   <Text style={styles.fieldLabel}>Working days</Text><View style={styles.dayWrap}>{[["mon","Mon"],["tue","Tue"],["wed","Wed"],["thu","Thu"],["fri","Fri"],["sat","Sat"],["sun","Sun"]].map(([v,l])=><TouchableOpacity key={v} style={[styles.day,form.workingDays.includes(v)&&styles.dayOn]} onPress={()=>set("workingDays",form.workingDays.includes(v)?form.workingDays.filter(x=>x!==v):[...form.workingDays,v])}><Text style={{color:form.workingDays.includes(v)?GREEN:INK,fontWeight:"700"}}>{l}</Text></TouchableOpacity>)}</View>
   <Text style={styles.fieldLabel}>Payment preference</Text><TouchableOpacity style={styles.secondary} onPress={()=>set("paymentPreference",form.paymentPreference==="pay_at_garage"?"owner_decides":"pay_at_garage")}><Text style={styles.secondaryText}>{form.paymentPreference==="owner_decides"?"Owner decides payment arrangement":"Pay directly at garage"} · Change</Text></TouchableOpacity>
   <TouchableOpacity style={styles.primary} onPress={save} disabled={saving}>{saving?<ActivityIndicator color="#fff"/>:<Text style={styles.primaryText}>{editingId?"Resubmit for approval":"Submit garage for approval"}</Text>}</TouchableOpacity>{editingId&&<TouchableOpacity onPress={()=>{setEditingId(null);setForm({...emptyForm});}}><Text style={styles.cancel}>Cancel editing</Text></TouchableOpacity>}</>}
  {tab==="Profile"&&<><Text style={styles.section}>Partner account</Text><View style={styles.card}><Text style={styles.cardTitle}>{route.params?.name||"Garage owner"}</Text><Text style={styles.detail}>Manage your garages and bookings from this account.</Text><Text style={styles.detail}>Completed services: {completed}</Text></View><TouchableOpacity style={styles.logout} onPress={logout}><Text style={styles.logoutText}>Log out</Text></TouchableOpacity></>}
 </ScrollView><View style={styles.tabs}>{tabs.map(t=><TouchableOpacity key={t} style={styles.tab} onPress={()=>setTab(t)}><Text style={[styles.tabText,tab===t&&styles.tabActive]}>{t==="Overview"?"⌂":t==="Bookings"?"▣":t==="Garages"?"▦":"♙"}</Text><Text style={[styles.tabLabel,tab===t&&styles.tabActive]}>{t}</Text></TouchableOpacity>)}</View></View>;
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F7F9FB" },
  scroll: { flex: 1 },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  header: {
    backgroundColor: "#102A25",
    padding: 20,
    borderRadius: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  eyebrow: {
    color: "#9BD5B7",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.3,
  },
  title: {
    color: "#fff",
    fontSize: 23,
    fontWeight: "800",
    marginTop: 5,
  },
  subtitle: {
    color: "#D0E1D8",
    fontSize: 12,
    marginTop: 4,
  },
  logo: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: "#E4F4EA",
    alignItems: "center",
    justifyContent: "center",
  },
  summary: { flexDirection: "row", gap: 8, marginTop: 15 },
  stat: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 13,
    borderWidth: 1,
    borderColor: "#E8EDF0",
  },
  statNum: { fontSize: 24, fontWeight: "800", color: GREEN },
  statLabel: { fontSize: 10, color: MUTED, marginTop: 3 },
  section: {
    fontSize: 18,
    fontWeight: "800",
    color: INK,
    marginTop: 22,
    marginBottom: 11,
  },
  muted: { color: MUTED, lineHeight: 20 },
  card: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E8EDF0",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    flexWrap: "wrap",
  },
  cardTitle: { fontSize: 15, fontWeight: "800", color: INK, flex: 1 },
  detail: { fontSize: 12, color: MUTED, marginTop: 6, lineHeight: 18 },
  status: { fontSize: 10, fontWeight: "800", color: "#A66A00" },
  rejectReason: { fontSize: 11, color: "#B42318", marginTop: 7 },
  primary: {
    backgroundColor: GREEN,
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  primaryText: { color: "#fff", fontWeight: "800" },
  secondary: {
    borderWidth: 1,
    borderColor: GREEN,
    padding: 11,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 8,
  },
  secondaryText: { color: GREEN, fontWeight: "800" },
  accept: {
    flex: 1,
    backgroundColor: GREEN,
    padding: 12,
    borderRadius: 9,
    alignItems: "center",
    marginTop: 10,
  },
  reject: {
    flex: 1,
    backgroundColor: "#B42318",
    padding: 12,
    borderRadius: 9,
    alignItems: "center",
    marginTop: 10,
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E3E9EF",
    borderRadius: 10,
    padding: 12,
    marginBottom: 9,
    color: INK,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: "800",
    color: INK,
    marginTop: 13,
    marginBottom: 7,
  },
  dayWrap: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  day: {
    padding: 10,
    borderWidth: 1,
    borderColor: "#E3E9EF",
    borderRadius: 9,
    backgroundColor: "#fff",
  },
  dayOn: { borderColor: GREEN, backgroundColor: "#EAF7F0" },
  cancel: { textAlign: "center", color: "#B42318", marginTop: 13 },
  logout: {
    backgroundColor: "#FDECEC",
    padding: 15,
    borderRadius: 11,
    alignItems: "center",
    marginTop: 15,
  },
  logoutText: { color: "#B42318", fontWeight: "800" },
  tabs: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#E8EDF0",
    paddingVertical: 9,
  },
  tab: { flex: 1, alignItems: "center", gap: 3 },
  tabText: { fontSize: 17, color: MUTED },
  tabLabel: { fontSize: 10, color: MUTED },
  tabActive: { color: GREEN, fontWeight: "800" },
});