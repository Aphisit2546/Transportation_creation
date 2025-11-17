import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import GradientHeader from "../../components/GradientHeader";
import GradientButton from "../../components/GradientButton";
import { useTheme } from "../../theme/ThemeContext";
import { useProducts } from "../../context/ProductContext";
import { usePickup } from "../../context/PickupContext";

export default function AddProductScreen({ navigation, route }) {
  const { colors, dark } = useTheme();
  const { products, removeProduct } = useProducts();
  const { addProductToPickup } = usePickup();

  const { pointId } = route.params || {};

  const handleDelete = (id) => {
    Alert.alert("ยืนยันการลบ", "คุณต้องการลบสินค้านี้ใช่หรือไม่?", [
      { text: "ยกเลิก", style: "cancel" },
      { text: "ลบ", style: "destructive", onPress: () => removeProduct(id) },
    ]);
  };

  const handleAddToPickup = (product) => {
    if (!pointId) {
      Alert.alert("ผิดพลาด", "ไม่พบข้อมูลจุดขึ้นสินค้า");
      return;
    }
    addProductToPickup(pointId, { ...product, qty: 1 });
    Alert.alert("สำเร็จ", `เพิ่ม ${product.name} ไปยังจุดขึ้นสินค้าแล้ว`);
    navigation.goBack();
  };

  const hasProducts = products.length > 0;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <GradientHeader title="รายการสินค้า" canGoBack />

      {/* ✅ ถ้าไม่มีสินค้าเลย */}
      {!hasProducts ? (
        <View style={s.emptyContainer}>
          <View style={s.iconCircle}>
            <Ionicons name="cube-outline" size={55} color={colors.accent} />
          </View>
          <Text style={[s.emptyTitle, { color: colors.text }]}>
            ยังไม่มีสินค้าในระบบ
          </Text>
          <Text style={[s.emptySubtitle, { color: colors.subtext }]}>
            เพิ่มข้อมูลสินค้าใหม่เพื่อเริ่มต้นการใช้งาน
          </Text>

          <GradientButton
            label="สร้างสินค้าใหม่"
            onPress={() => navigation.navigate("ProductModal")}
            style={{ marginTop: 25, width: "70%" }}
          />
        </View>
      ) : (
        <>
          {/* ✅ แสดงรายการสินค้า */}
          <ScrollView
            contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          >
            {products.map((p, idx) => (
              <View
                key={`${p.id}-${idx}`}
                style={[
                  s.card,
                  { backgroundColor: dark ? "#222" : colors.card },
                ]}
              >
                {/* รูปสินค้า */}
                {p.image ? (
                  <Image source={{ uri: p.image }} style={s.image} />
                ) : (
                  <View
                    style={[
                      s.image,
                      {
                        backgroundColor: "#ddd",
                        justifyContent: "center",
                        alignItems: "center",
                      },
                    ]}
                  >
                    <Ionicons
                      name="image-outline"
                      size={28}
                      color={colors.subtext}
                    />
                  </View>
                )}

                {/* ข้อมูลสินค้า */}
                <View style={{ flex: 1, paddingHorizontal: 10 }}>
                  <Text style={[s.name, { color: colors.text }]}>{p.name}</Text>
                  <Text style={[s.sub, { color: colors.subtext }]}>
                    รหัสสินค้า: {p.code}
                  </Text>
                  <Text style={[s.sub, { color: colors.subtext }]}>
                    ประเภท: {p.category || "-"}
                  </Text>
                  <Text style={[s.sub, { color: colors.subtext }]}>
                    ขนาด: {p.size || "-"}
                  </Text>
                  <Text style={[s.sub, { color: colors.subtext }]}>
                    น้ำหนัก: {p.weight || "-"}
                  </Text>
                  <Text style={[s.sub, { color: colors.subtext }]}>
                    หน่วย: {p.unitType || "-"}
                  </Text>
                </View>

                {/* ปุ่ม action */}
                <View style={{ flexDirection: "column", gap: 10 }}>
                  <TouchableOpacity
                    style={[s.iconBtn, { backgroundColor: "#33CC33" }]}
                    onPress={() => handleAddToPickup(p)}
                  >
                    <Ionicons
                      name="add-circle-outline"
                      size={18}
                      color="#fff"
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[s.iconBtn, { backgroundColor: colors.accent }]}
                    onPress={() =>
                      navigation.navigate("ProductModal", {
                        product: p,
                        edit: true,
                      })
                    }
                  >
                    <Ionicons name="pencil" size={18} color="#fff" />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[s.iconBtn, { backgroundColor: "#ff4444" }]}
                    onPress={() => handleDelete(p.id)}
                  >
                    <Ionicons name="trash" size={18} color="#fff" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </ScrollView>

          {/* ✅ ปุ่มสร้างสินค้าใหม่ (เฉพาะตอนมีข้อมูลแล้ว) */}
          <View style={s.footer}>
            <GradientButton
              label="สร้างสินค้าใหม่"
              onPress={() => navigation.navigate("ProductModal")}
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
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  image: {
    width: 70,
    height: 70,
    borderRadius: 8,
  },
  name: { fontSize: 15, fontWeight: "700" },
  sub: { fontSize: 12, marginTop: 2 },
  iconBtn: {
    padding: 8,
    borderRadius: 8,
  },
  footer: {
    position: "absolute",
    bottom: 15,
    left: 15,
    right: 15,
  },
});
