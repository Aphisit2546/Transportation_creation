import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import {
  createDrawerNavigator,
  DrawerContentScrollView,
} from "@react-navigation/drawer";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "../theme/ThemeContext";

/* ----------- Screens ----------- */
import HomeScreen from "../screens/HomeScreen";
import DashboardScreen from "../screens/DashboardScreen";
import SettingsScreen from "../screens/SettingsScreen";

import SelectVDC from "../screens/create/SelectVDC";
import ProductModal from "../screens/create/ProductModal";
import PickPoint from "../screens/create/PickPoint";
import PickupPointScreen from "../screens/create/PickupPointScreen";
import AddProductScreen from "../screens/create/AddProductScreen";
import DropoffPointScreen from "../screens/create/DropoffPointScreen";
import ProductPoint from "../screens/create/ProductPoint";
import ProductPointList from "../screens/create/ProductPointList";
import AddDriver from "../screens/create/AddDriver";
import DriverList from "../screens/create/DriverList";

import AddVehicleScreen from "../screens/AddVehicleScreen";
import VehicleListScreen from "../screens/VehicleListScreen";

import Examine from "../screens/Examine";
import DeliverystatusScreen from "../screens/DeliverystatusScreen";
import ExpenseScreen from "../screens/ExpenseScreen";



const Tab = createBottomTabNavigator();
const Drawer = createDrawerNavigator();
const Stack = createNativeStackNavigator();

/* -------------------- แถบล่าง Home Dashboard Settings -------------------- */
function Tabs() {
  const { colors } = useTheme();
  const isDark = colors.background === "#000";

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          height: 90,
          paddingBottom: 20,
          paddingTop: 10,
          backgroundColor: isDark ? "#000" : "transparent",
          position: "absolute",
        },
        tabBarLabelStyle: {
          fontSize: 13,
          fontWeight: "600",
        },
        tabBarBackground: () =>
          !isDark ? (
            <LinearGradient
              colors={["#FF7A00", "#C30092"]}
              style={{ flex: 1 }}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            />
          ) : (
            <View style={{ flex: 1, backgroundColor: "#000" }} />
          ),
        tabBarIcon: ({ color, focused }) => {
          const icons = {
            Home: "home-outline",
            Dashboard: "sparkles-outline",
            Settings: "settings-outline",
          };
          return (
            <Ionicons
              name={icons[route.name]}
              size={focused ? 26 : 22}
              color={color}
            />
          );
        },
        tabBarActiveTintColor: isDark ? "#FF9800" : "#FFD700",
        tabBarInactiveTintColor: "#fff",
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: "Home" }}
      />
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

/* -------------------- DRAWER ITEM -------------------- */
function DrawerItem({ label, icon, onPress }) {
  const { colors } = useTheme();
  return (
    <TouchableOpacity style={s.item} onPress={onPress}>
      <Ionicons
        name={icon}
        size={20}
        color={colors.text}
        style={{ marginRight: 12 }}
      />
      <Text style={[s.itemText, { color: colors.text }]}>{label}</Text>
    </TouchableOpacity>
  );
}

/* -------------------- CUSTOM DRAWER -------------------- */
function CustomDrawerContent(props) {
  const { colors } = useTheme();
  const [open, setOpen] = useState({});
  const toggle = (key) => setOpen((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <View style={s.header}>
        <Ionicons name="person-circle-outline" size={100} color="#fff" />
        <Text style={s.name}>EyeFleet Transport</Text>
        <Text style={s.email}>EyeFleet@gmail.com</Text>
      </View>

      {/* Scrollable menu */}
      <DrawerContentScrollView
        {...props}
        contentContainerStyle={{ paddingTop: 0, marginTop: 20 }}
      >
        <View style={{ flex: 1, paddingHorizontal: 16, paddingTop: 0 }}>
          {/* งาน Booking */}
          <TouchableOpacity
            style={[s.parent, { borderBottomColor: colors.border }]}
            onPress={() => toggle("booking")}
          >
            <Text style={[s.parentText, { color: colors.text }]}>
              งาน Booking
            </Text>
            <Ionicons
              name={open.booking ? "chevron-up" : "chevron-forward"}
              size={18}
              color={colors.text}
            />
          </TouchableOpacity>
          {open.booking && (
            <View style={s.childWrap}>
              <DrawerItem
                label="สร้าง Booking"
                icon="add-circle-outline"
                onPress={() => {}}
              />
              <DrawerItem
                label="รายการ Booking"
                icon="list-outline"
                onPress={() => {}}
              />
            </View>
          )}

          {/* งานขนส่ง */}
          <TouchableOpacity
            style={[s.parent, { borderBottomColor: colors.border }]}
            onPress={() => toggle("transport")}
          >
            <Text style={[s.parentText, { color: colors.text }]}>งานขนส่ง</Text>
            <Ionicons
              name={open.transport ? "chevron-up" : "chevron-forward"}
              size={18}
              color={colors.text}
            />
          </TouchableOpacity>
          {open.transport && (
            <View style={s.childWrap}>
              <TouchableOpacity
                style={[
                  s.item,
                  {
                    borderBottomWidth: 1,
                    borderBottomColor: colors.border,
                    justifyContent: "space-between",
                  },
                ]}
                onPress={() => toggle("area")}
              >
                <Text style={[s.itemText, { color: colors.text }]}>
                  สร้างงานตามพื้นที่
                </Text>
                <Ionicons
                  name={open.area ? "chevron-up" : "chevron-forward"}
                  size={18}
                  color={colors.text}
                />
              </TouchableOpacity>
              {open.area && (
                <View style={s.childWrap}>
                  <DrawerItem
                    label="สร้างจุดขนส่ง"
                    icon="location-outline"
                    onPress={() => {}}
                  />
                  <DrawerItem
                    label="รายการจุดขนส่ง"
                    icon="list-outline"
                    onPress={() => {}}
                  />
                  <DrawerItem
                    label="จัดงานขนส่ง"
                    icon="construct-outline"
                    onPress={() => {}}
                  />
                </View>
              )}
              <DrawerItem
                label="ร่างงานขนส่ง"
                icon="document-outline"
                onPress={() => {}}
              />
              <DrawerItem
                label="รายการงานขนส่ง"
                icon="list-outline"
                onPress={() => {}}
              />
            </View>
          )}

          {/* รายงาน */}
          <TouchableOpacity
            style={[s.parent, { borderBottomColor: colors.border }]}
            onPress={() => toggle("report")}
          >
            <Text style={[s.parentText, { color: colors.text }]}>รายงาน</Text>
            <Ionicons
              name={open.report ? "chevron-up" : "chevron-forward"}
              size={18}
              color={colors.text}
            />
          </TouchableOpacity>
          {open.report && (
            <View style={s.childWrap}>
              <DrawerItem
                label="งานขนส่ง"
                icon="cube-outline"
                onPress={() => {}}
              />
              <DrawerItem
                label="รายได้และค่าใช้จ่าย"
                icon="cash-outline"
                onPress={() => {}}
              />
              <DrawerItem
                label="การใช้เชื้อเพลิงรายวัน"
                icon="flame-outline"
                onPress={() => {}}
              />
              <DrawerItem
                label="กำไรขาดทุนของรถ"
                icon="car-outline"
                onPress={() => {}}
              />
              <DrawerItem
                label="การใช้เชื้อเพลิงของรถ"
                icon="speedometer-outline"
                onPress={() => {}}
              />
              <DrawerItem
                label="งาน Booking"
                icon="calendar-outline"
                onPress={() => {}}
              />
              <DrawerItem
                label="ค่าใช้จ่ายรถร่วม"
                icon="car-outline"
                onPress={() => {}}
              />
              <DrawerItem
                label="เรียกเก็บเงินลูกค้า"
                icon="receipt-outline"
                onPress={() => {}}
              />
              <DrawerItem
                label="เวลาเข้าออกจุดขนส่ง"
                icon="time-outline"
                onPress={() => {}}
              />
            </View>
          )}

          {/* การเงิน */}
          <TouchableOpacity
            style={[s.parent, { borderBottomColor: colors.border }]}
            onPress={() => toggle("finance")}
          >
            <Text style={[s.parentText, { color: colors.text }]}>การเงิน</Text>
            <Ionicons
              name={open.finance ? "chevron-up" : "chevron-forward"}
              size={18}
              color={colors.text}
            />
          </TouchableOpacity>
          {open.finance && (
            <View style={s.childWrap}>
              <TouchableOpacity
                style={[
                  s.item,
                  {
                    borderBottomWidth: 1,
                    borderBottomColor: colors.border,
                    justifyContent: "space-between",
                  },
                ]}
                onPress={() => toggle("customer")}
              >
                <Text style={[s.itemText, { color: colors.text }]}>ลูกค้า</Text>
                <Ionicons
                  name={open.customer ? "chevron-up" : "chevron-forward"}
                  size={18}
                  color={colors.text}
                />
              </TouchableOpacity>

              {open.customer && (
                <View style={s.childWrap}>
                  <DrawerItem
                    label="ใบเสนอราคา"
                    icon="document-text-outline"
                    onPress={() => {}}
                  />
                  <DrawerItem
                    label="ใบวางบิล"
                    icon="file-tray-stacked-outline"
                    onPress={() => {}}
                  />
                  <DrawerItem
                    label="ใบเสร็จรับเงิน"
                    icon="receipt-outline"
                    onPress={() => {}}
                  />
                  <DrawerItem
                    label="ใบหัก ณ ที่จ่าย(ลูกค้า)"
                    icon="document-remove-outline"
                    onPress={() => {}}
                  />
                </View>
              )}
            </View>
          )}
        </View>
      </DrawerContentScrollView>

      {/* Logout */}
      <TouchableOpacity style={[s.logout, { borderColor: colors.border }]}>
        <Text style={{ color: "red", fontWeight: "700" }}>ออกจากระบบ</Text>
      </TouchableOpacity>
    </View>
  );
}

/* -------------------- MAIN DRAWER -------------------- */
function Main() {
  return (
    <Drawer.Navigator
      screenOptions={{ headerShown: false }}
      drawerContent={(props) => <CustomDrawerContent {...props} />}
    >
      <Drawer.Screen
        name="Tabs"
        component={Tabs}
        options={{ title: "เมนูหลัก" }}
      />
    </Drawer.Navigator>
  );
}

/* -------------------- ROOT STACK -------------------- */
export default function RootNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Main" component={Main} />
      <Stack.Screen name="SelectVDC" component={SelectVDC} />
      <Stack.Screen name="ProductModal" component={ProductModal} />
      <Stack.Screen name="PickPoint" component={PickPoint} />
      <Stack.Screen name="PickupPointScreen" component={PickupPointScreen} />
      <Stack.Screen name="AddProductScreen" component={AddProductScreen} />
      <Stack.Screen name="AddVehicleScreen" component={AddVehicleScreen} />
      <Stack.Screen name="VehicleListScreen" component={VehicleListScreen} />
      <Stack.Screen name="ProductPoint" component={ProductPoint} />
      <Stack.Screen name="ProductPointList" component={ProductPointList} />
      <Stack.Screen name="AddDriver" component={AddDriver} />
      <Stack.Screen name="DriverList" component={DriverList} />
      <Stack.Screen name="Examine" component={Examine} />
      <Stack.Screen
        name="DropoffPointScreen"
        component={DropoffPointScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="DeliverystatusScreen"
        component={DeliverystatusScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ExpenseScreen"
        component={ExpenseScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}

/* -------------------- STYLES -------------------- */
const s = StyleSheet.create({
  header: {
    paddingTop: 36,
    paddingBottom: 16,
    alignItems: "center",
    backgroundColor: "#C30092",
  },
  name: { color: "#000000ff", fontWeight: "700", fontSize: 18, marginTop: 6 },
  email: { color: "#000000ff", fontSize: 13, marginTop: 2, marginBottom: 4 },
  parent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#2a2a2a",
  },
  parentText: { fontSize: 15, fontWeight: "600" },
  childWrap: { paddingLeft: 20 },
  item: { flexDirection: "row", alignItems: "center", paddingVertical: 12 },
  itemText: { fontSize: 14 },
  logout: {
    borderTopWidth: 1,
    padding: 16,
    alignItems: "center",
  },
});
