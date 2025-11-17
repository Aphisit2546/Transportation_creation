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
import GradientHeader from "../components/GradientHeader";
import GradientButton from "../components/GradientButton";
import { useTheme } from "../theme/ThemeContext";
import { useVehicles } from "../context/VehicleContext";

export default function VehicleListScreen({ navigation }) {
  const { colors } = useTheme();
  const { vehicles, removeVehicle } = useVehicles();

  const handleDelete = (id) => {
    Alert.alert("ยืนยันการลบ", "คุณต้องการลบรถคันนี้ใช่หรือไม่?", [
      { text: "ยกเลิก", style: "cancel" },
      { text: "ลบ", style: "destructive", onPress: () => removeVehicle(id) },
    ]);
  };

  const hasVehicles = vehicles.length > 0;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <GradientHeader title="รายการรถ" canGoBack />

      {/* ✅ ถ้าไม่มีข้อมูล */}
      {!hasVehicles ? (
        <View style={s.emptyContainer}>
          <View style={s.iconCircle}>
            <Ionicons
              name="car-sport-outline"
              size={55}
              color={colors.accent}
            />
          </View>
          <Text style={[s.emptyTitle, { color: colors.text }]}>
            ยังไม่มีข้อมูลรถ
          </Text>
          <Text style={[s.emptySubtitle, { color: colors.subtext }]}>
            เพิ่มข้อมูลรถใหม่ เพื่อเริ่มต้นการใช้งาน
          </Text>

          <GradientButton
            label="เพิ่มรถใหม่"
            onPress={() => navigation.navigate("AddVehicleScreen")}
            style={{ marginTop: 25, width: "70%" }}
          />
        </View>
      ) : (
        // ✅ ถ้ามีข้อมูลรถ
        <>
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          >
            {vehicles.map((v) => (
              <View
                key={v.id}
                style={[
                  s.card,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <View style={s.imageBox}>
                  {v.images?.front ? (
                    <Image source={{ uri: v.images.front }} style={s.image} />
                  ) : (
                    <Ionicons
                      name="car-outline"
                      size={48}
                      color={colors.subtext}
                    />
                  )}
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={[s.name, { color: colors.text }]}>
                    {v.name || "ไม่ระบุชื่อรถ"}
                  </Text>
                  <Text style={{ color: colors.subtext, fontSize: 13 }}>
                    {v.license || "ไม่มีทะเบียน"}
                  </Text>
                  <Text style={{ color: colors.subtext, fontSize: 13 }}>
                    {v.brand || "ไม่ระบุยี่ห้อ"}
                  </Text>
                </View>

                <View style={s.actions}>
                  <TouchableOpacity
                    style={[s.iconBtn, { backgroundColor: colors.accent }]}
                    onPress={() =>
                      navigation.navigate("AddVehicleScreen", { vehicle: v })
                    }
                  >
                    <Ionicons name="pencil" size={18} color="#fff" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[s.iconBtn, { backgroundColor: "#ff4444" }]}
                    onPress={() => handleDelete(v.id)}
                  >
                    <Ionicons name="trash" size={18} color="#fff" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </ScrollView>

          {/* ✅ ปุ่มเพิ่มรถใหม่ (เฉพาะตอนมีข้อมูลแล้ว) */}
          <View style={s.footer}>
            <GradientButton
              label="เพิ่มรถใหม่"
              onPress={() => navigation.navigate("AddVehicleScreen")}
            />
          </View>
        </>
      )}
    </View>
  );
}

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
    borderRadius: 10,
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
