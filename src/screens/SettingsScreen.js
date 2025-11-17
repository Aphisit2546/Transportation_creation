import React, { useState } from "react";
import {
  View,
  Text,
  Switch,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import GradientHeader from "../components/GradientHeader";
import { useTheme } from "../theme/ThemeContext";
import { Ionicons } from "@expo/vector-icons";

export default function SettingsScreen({ navigation }) {
  const { dark, toggleTheme, colors } = useTheme();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const Section = ({ title, children }) => (
    <View style={s.section}>
      <Text style={[s.sectionTitle, { color: colors.subtext }]}>{title}</Text>
      <View style={[s.card, { backgroundColor: colors.card }]}>{children}</View>
    </View>
  );

  const Item = ({ label, icon, onPress }) => (
    <TouchableOpacity style={s.item} onPress={onPress}>
      <View style={s.itemLeft}>
        <Ionicons name={icon} size={20} color={colors.accent} style={s.icon} />
        <Text style={[s.itemText, { color: colors.text }]}>{label}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.subtext} />
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <GradientHeader title="Settings" curved />

      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingBottom: "30%" }}
        showsVerticalScrollIndicator={false}
      >
        {/* Theme */}
        <Section title="การแสดงผล">
          <View style={s.item}>
            <View style={s.itemLeft}>
              <Ionicons
                name="moon"
                size={20}
                color={colors.accent}
                style={s.icon}
              />
              <Text style={[s.itemText, { color: colors.text }]}>
                Dark Mode
              </Text>
            </View>
            <Switch value={dark} onValueChange={toggleTheme} />
          </View>

          <View style={s.item}>
            <View style={s.itemLeft}>
              <Ionicons
                name="notifications-outline"
                size={20}
                color={colors.accent}
                style={s.icon}
              />
              <Text style={[s.itemText, { color: colors.text }]}>
                การแจ้งเตือน
              </Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={(val) => setNotificationsEnabled(val)}
            />
          </View>
        </Section>

        {/* ที่อยู่ */}
        <Section title="ที่อยู่">
          <Item
            label="สร้างจุดสินค้า"
            icon="add-circle-outline"
            onPress={() => navigation.navigate("ProductPoint")}
          />
          <Item
            label="รายการจุดสินค้า"
            icon="list-outline"
            onPress={() => navigation.navigate("ProductPointList")}
          />
        </Section>

        {/* รถ */}
        <Section title="รถ">
          <Item
            label="สร้างข้อมูลรถ"
            icon="add-circle-outline"
            onPress={() => navigation.navigate("AddVehicleScreen")}
          />
          <Item
            label="รายการรถ"
            icon="car-outline"
            onPress={() => navigation.navigate("VehicleListScreen")}
          />
        </Section>

        {/* ✅ คนขับ */}
        <Section title="คนขับ">
          <Item
            label="เพิ่มคนขับ"
            icon="person-add-outline"
            onPress={() => navigation.navigate("AddDriver")}
          />
          <Item
            label="รายการคนขับ"
            icon="people-outline"
            onPress={() => navigation.navigate("DriverList")}
          />
        </Section>

        {/* ✅ กลุ่มรถ */}
        <Section title="กลุ่มรถ">
          <Item label="เพิ่มกลุ่มรถ" icon="layers-outline" />
          <Item label="รายการกลุ่มรถ" icon="list-outline" />
        </Section>

        {/* สินค้า */}
        <Section title="สินค้า">
          <Item
            label="สร้างสินค้า"
            icon="cube-outline"
            onPress={() => navigation.navigate("ProductModal")}
          />
          <Item
            label="รายการสินค้า"
            icon="list-outline"
            onPress={() => navigation.navigate("AddProductScreen")}
          />
        </Section>

        {/* งาน / ขนส่ง */}
        <Section title="งาน / ขนส่ง">
          <Item label="รหัสงาน" icon="briefcase-outline" />
          <Item label="จุดขนส่ง" icon="navigate-outline" />
          <Item label="รายการสินค้า" icon="cube-outline" />
          <Item label="รายการค่าใช้จ่าย" icon="cash-outline" />
          <Item label="รายการเอเยนต์" icon="people-outline" />
          <Item label="รายการประเภทงาน" icon="list-outline" />
          <Item label="กิจการลูกค้า" icon="business-outline" />
        </Section>

        {/* รายการโปรด */}
        <Section title="รายการโปรด">
          <Item label="งานที่สั่งประจำ" icon="star-outline" />
          <Item label="ค่าใช้จ่ายที่ใช้ประจำ" icon="repeat-outline" />
        </Section>

        {/* เอกสาร */}
        <Section title="ตั้งค่าเอกสาร">
          <Item label="หัวกระดาษเงิน" icon="document-text-outline" />
          <Item label="ท้ายกระดาษเงิน" icon="document-outline" />
          <Item label="ตั้งค่าเอกสารเริ่มต้น" icon="settings-outline" />
          <Item label="ตั้งค่าวันเริ่ม" icon="calendar-outline" />
        </Section>

        {/* การเงิน */}
        <Section title="การเงิน">
          <Item label="ธนาคาร" icon="card-outline" />
        </Section>

        {/* อื่น ๆ */}
        <Section title="อื่น ๆ">
          <Item label="สำรองข้อมูล" icon="cloud-upload-outline" />
          <Item label="เกี่ยวกับแอป" icon="information-circle-outline" />
        </Section>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  section: {
    marginTop: 20,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 6,
    textTransform: "uppercase",
  },
  card: {
    borderRadius: 12,
    overflow: "hidden",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderColor: "#333",
  },
  itemLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  itemText: {
    fontSize: 16,
    fontWeight: "500",
  },
  icon: {
    marginLeft: 12,
  },
});




