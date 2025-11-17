import React, { useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from "react-native";
import GradientHeader from "../../components/GradientHeader";
import GradientButton from "../../components/GradientButton";
import { useTheme } from "../../theme/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { useProductPoints } from "../../context/ProductPointContext";
import { usePickup } from "../../context/PickupContext";

export default function ProductPointList({ navigation, route }) {
  const { colors } = useTheme();
  const { productPoints = [], removeProductPoint } = useProductPoints();
  const { addPoint } = usePickup();

  const mode = route?.params?.mode || "view"; // select หรือ view
  const type = route?.params?.type || "ขึ้นสินค้า";
  const newCreated = route?.params?.newCreated || false;

  useEffect(() => {
    if (route.params?.newCreated) {
      console.log("✅ จุดใหม่ถูกสร้างแล้ว, โหลด list ใหม่");
      navigation.setParams({ newCreated: false });
    }
  }, [route.params?.newCreated]);

  const handleDelete = (id) => {
    Alert.alert("ยืนยันการลบ", "คุณต้องการลบจุดสินค้านี้ใช่หรือไม่?", [
      { text: "ยกเลิก", style: "cancel" },
      { text: "ลบ", style: "destructive", onPress: () => removeProductPoint(id) },
    ]);
  };

  const handleSelect = (item) => {
    const selected = {
      id: item.id,
      name: item.pointName,
      contactName: item.contactName,
      phone: item.phone ?? item.contactPhone ?? "",
      contactPhone: item.phone ?? item.contactPhone ?? "",
      note: item.note,
      address: item.address,
      latitude: item.latitude,
      longitude: item.longitude,
    };

    if (mode === "select") {
      addPoint(type, selected);
      navigation.goBack();
    } else {
      navigation.navigate("PickPoint", { selectedPoint: selected, type });
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <GradientHeader
        title={mode === "select" ? "เลือกจุดสินค้า" : "รายการจุดสินค้า"}
        canGoBack
        navigation={navigation}
      />

      <ScrollView
        style={{ flex: 1, padding: 14 }}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {!Array.isArray(productPoints) || productPoints.length === 0 ? (
          <View style={s.emptyContainer}>
            <View style={s.iconCircle}>
              <Ionicons
                name="location-outline"
                size={55}
                color={colors.accent}
              />
            </View>

            <Text style={[s.emptyTitle, { color: colors.text }]}>
              ยังไม่มีจุดสินค้า
            </Text>
            <Text style={[s.emptySubtitle, { color: colors.subtext }]}>
              เพิ่มจุดสินค้าใหม่ เพื่อเริ่มต้นใช้งานระบบ
            </Text>

            <GradientButton
              label="สร้างจุดสินค้าใหม่"
              onPress={() =>
                navigation.navigate("ProductPoint", {
                  fromList: true,
                  mode,
                  type,
                })
              }
              style={{ marginTop: 25, width: "70%" }}
            />
          </View>
        ) : (
          productPoints.map((item, index) => (
            <View
              key={item.id || index}
              style={[
                s.card,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View style={s.row}>
                <Ionicons name="location" size={20} color={colors.accent} />
                <View style={{ flex: 1, marginLeft: 8 }}>
                  <Text style={[s.name, { color: colors.text }]}>
                    {item.pointName || "ไม่ระบุชื่อ"}
                  </Text>
                  <Text style={[s.address, { color: colors.subtext }]}>
                    {item.address || "-"}
                  </Text>
                </View>
                {mode !== "select" && (
                  <TouchableOpacity onPress={() => handleDelete(item.id)}>
                    <Ionicons name="trash-outline" size={20} color="#ff4444" />
                  </TouchableOpacity>
                )}
              </View>

              <View style={s.btnRow}>
                <TouchableOpacity
                  style={[s.smallBtn, { borderColor: colors.accent }]}
                  onPress={() =>
                    navigation.navigate("ProductPoint", {
                      edit: item,
                      fromList: true,
                      mode,
                      type,
                    })
                  }
                >
                  <Ionicons
                    name="create-outline"
                    size={18}
                    color={colors.accent}
                  />
                  <Text style={[s.smallBtnText, { color: colors.accent }]}>
                    แก้ไข
                  </Text>
                </TouchableOpacity>

                {mode === "select" && (
                  <TouchableOpacity
                    style={[s.smallBtn, { borderColor: "green" }]}
                    onPress={() => handleSelect(item)}
                  >
                    <Ionicons
                      name="checkmark-circle-outline"
                      size={18}
                      color="green"
                    />
                    <Text style={[s.smallBtnText, { color: "green" }]}>
                      เลือก
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {Array.isArray(productPoints) && productPoints.length > 0 && (
        <View style={s.footer}>
          <GradientButton
            label="สร้างจุดสินค้าใหม่"
            onPress={() =>
              navigation.navigate("ProductPoint", {
                fromList: true,
                mode,
                type,
              })
            }
          />
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 130,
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
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },
  row: { flexDirection: "row", alignItems: "center" },
  name: { fontWeight: "700", fontSize: 15 },
  address: { fontSize: 13, marginTop: 4 },
  btnRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 8,
  },
  smallBtn: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 4,
    paddingHorizontal: 10,
    marginLeft: 10,
  },
  smallBtnText: { fontSize: 13, fontWeight: "600", marginLeft: 4 },
  footer: {
    position: "absolute",
    bottom: 15,
    left: 15,
    right: 15,
  },
});
