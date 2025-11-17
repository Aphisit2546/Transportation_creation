import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import GradientHeader from "../../components/GradientHeader";
import GradientButton from "../../components/GradientButton";
import { useTheme } from "../../theme/ThemeContext";
import { useDriver } from "../../context/DriverContext";

export default function DriverList({ navigation }) {
  const { colors } = useTheme();
  const { drivers, removeDriver } = useDriver();

  const handleDelete = (id) => {
    Alert.alert("ยืนยันการลบ", "คุณต้องการลบคนขับนี้ใช่หรือไม่?", [
      { text: "ยกเลิก", style: "cancel" },
      { text: "ลบ", style: "destructive", onPress: () => removeDriver(id) },
    ]);
  };

  const hasDrivers = drivers.length > 0;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <GradientHeader title="รายการคนขับ" canGoBack />

      {/* ✅ ถ้ายังไม่มีข้อมูลคนขับ */}
      {!hasDrivers ? (
        <View style={s.emptyContainer}>
          <View style={s.iconCircle}>
            <Ionicons
              name="person-circle-outline"
              size={60}
              color={colors.accent}
            />
          </View>
          <Text style={[s.emptyTitle, { color: colors.text }]}>
            ยังไม่มีข้อมูลคนขับ
          </Text>
          <Text style={[s.emptySubtitle, { color: colors.subtext }]}>
            เพิ่มข้อมูลคนขับใหม่ เพื่อเริ่มต้นการใช้งาน
          </Text>

          <GradientButton
            label="เพิ่มคนขับใหม่"
            onPress={() => navigation.navigate("AddDriver")}
            style={{ marginTop: 25, width: "70%" }}
          />
        </View>
      ) : (
        <>
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          >
            {drivers.map((d) => (
              <View
                key={d.id}
                style={[
                  s.card,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                {/* รูปโปรไฟล์ / ใบขับขี่ */}
                <View style={s.imageBox}>
                  {d.image ? (
                    <Image source={{ uri: d.image }} style={s.image} />
                  ) : (
                    <Ionicons
                      name="person-circle-outline"
                      size={64}
                      color={colors.subtext}
                    />
                  )}
                </View>

                {/* รายละเอียด */}
                <View style={{ flex: 1 }}>
                  <Text style={[s.name, { color: colors.text }]}>
                    {d.fullname || "ไม่ระบุชื่อ"}
                  </Text>
                  {d.nickname ? (
                    <Text style={{ color: colors.subtext, fontSize: 13 }}>
                      ({d.nickname})
                    </Text>
                  ) : null}
                  <Text style={{ color: colors.subtext, fontSize: 13 }}>
                    เบอร์โทรศัพท์ : {d.phone || "-"}
                  </Text>
                  <Text style={{ color: colors.subtext, fontSize: 13 }}>
                    รหัสคนขับ : {d.empId || "-"}
                  </Text>
                  {d.vehicle ? (
                    <Text style={{ color: colors.accent, fontSize: 13 }}>
                      รถที่ขับ : {d.vehicle}
                    </Text>
                  ) : (
                    <Text style={{ color: colors.subtext, fontSize: 13 }}>
                      รถที่ขับ : ยังไม่ได้ผูกกับรถ
                    </Text>
                  )}
                </View>

                {/* ปุ่มแก้ไข / ลบ */}
                <View style={s.actions}>
                  <TouchableOpacity
                    style={[s.iconBtn, { backgroundColor: colors.accent }]}
                    onPress={() =>
                      navigation.navigate("AddDriver", { edit: d })
                    }
                  >
                    <Ionicons name="pencil" size={18} color="#fff" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[s.iconBtn, { backgroundColor: "#ff4444" }]}
                    onPress={() => handleDelete(d.id)}
                  >
                    <Ionicons name="trash" size={18} color="#fff" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </ScrollView>

          {/* ✅ ปุ่มเพิ่มคนขับใหม่ (เฉพาะตอนมีข้อมูลแล้ว) */}
          <View style={s.footer}>
            <GradientButton
              label="เพิ่มคนขับใหม่"
              onPress={() => navigation.navigate("AddDriver")}
            />
          </View>
        </>
      )}
    </View>
  );
}

/* -------------------- STYLES -------------------- */
const s = StyleSheet.create({
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    marginTop: -50,
  },
  iconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 2,
    borderColor: "#ccc",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: "center",
    marginTop: 6,
  },
  card: {
    flexDirection: "row",
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    alignItems: "center",
  },
  imageBox: {
    width: 70,
    height: 70,
    borderRadius: 50,
    marginRight: 12,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#222",
  },
  image: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 2,
  },
  actions: {
    flexDirection: "row",
    marginLeft: 10,
  },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 6,
  },
  footer: {
    position: "absolute",
    bottom: 15,
    left: 15,
    right: 15,
  },
});
