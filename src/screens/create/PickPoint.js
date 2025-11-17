import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from "react-native";
import MapView, { Marker, Polyline } from "react-native-maps";
import { Ionicons } from "@expo/vector-icons";
import GradientHeader from "../../components/GradientHeader";
import GradientButton from "../../components/GradientButton";
import { useTheme } from "../../theme/ThemeContext";
import { usePickup } from "../../context/PickupContext";

export default function PickPoint({ navigation }) {
  const { points, removePoint, addPoint } = usePickup();
  const { colors, dark } = useTheme();
  const mapRef = useRef(null);

  const [expanded, setExpanded] = useState(true);
  const slideAnim = useRef(new Animated.Value(1)).current; // 1 = ขยาย, 0 = ย่อ
  const [routeCoords, setRouteCoords] = useState([]); // เส้นทาง

  // ✅ ดึงเส้นทางจาก OSRM
  const fetchRoute = async () => {
    if (points.length < 2) {
      setRouteCoords([]);
      return;
    }

    const coords = points
      .filter((p) => p.latitude && p.longitude)
      .map((p) => `${p.longitude},${p.latitude}`)
      .join(";");

    try {
      const res = await fetch(
        `https://router.project-osrm.org/route/v1/driving/${coords}?geometries=geojson&overview=full`
      );
      const data = await res.json();

      if (data.routes?.length) {
        const route = data.routes[0].geometry.coordinates.map((c) => ({
          latitude: c[1],
          longitude: c[0],
        }));
        setRouteCoords(route);
      } else {
        setRouteCoords([]);
      }
    } catch (err) {
      console.log("OSRM fetch error:", err);
      setRouteCoords([]);
    }
  };

  // ✅ อัปเดตแผนที่และเส้นทุกครั้งที่ points เปลี่ยน
  useEffect(() => {
    if (points.length > 0 && mapRef.current) {
      const coords = points
        .filter((p) => p.latitude && p.longitude)
        .map((p) => ({ latitude: p.latitude, longitude: p.longitude }));

      if (coords.length > 0) {
        setTimeout(() => {
          mapRef.current?.fitToCoordinates(coords, {
            edgePadding: { top: 50, right: 100, bottom: 100, left: 90 },
            animated: true,
          });
        }, 300);
      }
    }

    fetchRoute();
  }, [points]);

  const toggleList = () => {
    Animated.timing(slideAnim, {
      toValue: expanded ? 0 : 1,
      duration: 300,
      useNativeDriver: false,
    }).start(() => setExpanded(!expanded));
  };

  const listHeight = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [60, 350], // ย่อ = 60px, ขยาย = 350px
  });

  // ✅ ฟังก์ชันเพิ่มจุด (กันซ้ำ) — ไปเลือกจาก ProductPointList โหมด select
  const handleAddPoint = (type) => {
    const newId = `${type}-${Date.now()}`;
    const existing = points.find((p) => p.id === newId);
    if (existing) return;

    navigation.navigate("ProductPointList", {
      mode: "select",
      type,
    });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <GradientHeader
        title="เลือกจุดขึ้น-ลงสินค้า"
        canGoBack
        navigation={navigation}
      />

      {/* แผนที่ */}
      <MapView
        ref={mapRef}
        style={{ flex: 1 }}
        initialRegion={{
          latitude: 13.7563,
          longitude: 100.5018,
          latitudeDelta: 0.15,
          longitudeDelta: 0.15,
        }}
      >
        {/* จุด marker */}
        {points.map((p, idx) =>
          p.latitude && p.longitude ? (
            <Marker
              key={p.id}
              coordinate={{ latitude: p.latitude, longitude: p.longitude }}
              title={`จุด${idx + 1} ${p.type}`}
              description={p.address || "ยังไม่มีที่อยู่"}
              pinColor={p.type === "ขึ้นสินค้า" ? "green" : "red"}
            />
          ) : null
        )}

        {/* เส้นทาง */}
        {routeCoords.length > 0 && (
          <Polyline
            coordinates={routeCoords}
            strokeColor="#007bff"
            strokeWidth={5}
          />
        )}
      </MapView>

      {/* แถบล่าง */}
      <Animated.View
        style={[s.list, { backgroundColor: colors.card, height: listHeight }]}
      >
        {/* ปุ่ม toggle ▲/▼ */}
        <TouchableOpacity onPress={toggleList} style={s.toggleBtn}>
          <Ionicons
            name={expanded ? "chevron-down" : "chevron-up"}
            size={22}
            color={colors.text}
          />
        </TouchableOpacity>

        {/* รายการจุด */}
        {expanded && (
          <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
            {points.length === 0 && (
              <Text
                style={{
                  color: colors.subtext,
                  textAlign: "center",
                  marginBottom: 12,
                }}
              >
                ยังไม่มีจุด โปรดเพิ่มจุดขึ้น/ลงสินค้า
              </Text>
            )}

            {points.map((p, idx) => (
              <View
                key={p.id}
                style={[s.card, { backgroundColor: dark ? "#222" : "#fff" }]}
              >
                {/* 🔒 เปลี่ยนเป็น View เฉย ๆ — ไม่ให้แตะเพื่อแก้ไขแล้ว */}
                <View style={{ flex: 1 }}>
                  <Text style={[s.cardTitle, { color: colors.text }]}>
                    จุด{idx + 1} {p.type}
                  </Text>
                  <Text style={[s.cardSub, { color: colors.subtext }]}>
                    {p.name && p.name.trim() !== ""
                      ? p.name
                      : p.latitude
                      ? `เลือกแล้ว (${p.latitude.toFixed(
                          4
                        )}, ${p.longitude.toFixed(4)})`
                      : "ยังไม่เลือกตำแหน่ง"}
                  </Text>
                  {p.address && (
                    <Text
                      style={[
                        s.cardSub,
                        { color: colors.subtext, fontSize: 11, marginTop: 2 },
                      ]}
                    >
                      {p.address}
                    </Text>
                  )}
                </View>

                {/* ปุ่มดินสอ → ไปหน้าจัดการรายละเอียดจุด */}
                <TouchableOpacity
                  onPress={() => {
                    if (p.type === "ขึ้นสินค้า") {
                      navigation.navigate("PickupPointScreen", {
                        point: p,
                        index: idx + 1,
                      });
                    } else {
                      navigation.navigate("DropoffPointScreen", {
                        point: p,
                        index: idx + 1,
                      });
                    }
                  }}
                  style={[s.iconBtn, { backgroundColor: colors.accent }]}
                >
                  <Ionicons name="pencil" size={20} color="#fff" />
                </TouchableOpacity>

                {/* ปุ่มลบ */}
                <TouchableOpacity
                  onPress={() => removePoint(p.id)}
                  style={[s.iconBtn, { backgroundColor: "#ff4444" }]}
                >
                  <Ionicons name="trash" size={20} color="#fff" />
                </TouchableOpacity>
              </View>
            ))}

            {/* ปุ่มเพิ่มจุด */}
            <View style={s.row}>
              {/* ปุ่มเพิ่มจุดขึ้นสินค้า */}
              <TouchableOpacity
                style={[s.btn, { backgroundColor: "#28a745" }]}
                onPress={() => handleAddPoint("ขึ้นสินค้า")}
              >
                <Ionicons name="arrow-up-circle" size={20} color="#fff" />
                <Text style={s.btnText}>เพิ่มจุดขึ้นสินค้า</Text>
              </TouchableOpacity>

              {/* ปุ่มเพิ่มจุดลงสินค้า */}
              <TouchableOpacity
                style={[s.btn, { backgroundColor: "#FF3B30" }]}
                onPress={() => handleAddPoint("ลงสินค้า")}
              >
                <Ionicons name="arrow-down-circle" size={20} color="#fff" />
                <Text style={s.btnText}>เพิ่มจุดลงสินค้า</Text>
              </TouchableOpacity>
            </View>

            <GradientButton
              label="ถัดไป"
              onPress={() => navigation.navigate("SelectVDC")}
              style={{ marginTop: 20 }}
            />
          </ScrollView>
        )}
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  list: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    shadowColor: "#000000ff",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
    overflow: "hidden",
  },
  toggleBtn: { alignItems: "center", paddingVertical: 6 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  cardTitle: { fontSize: 15, fontWeight: "600" },
  cardSub: { fontSize: 12, marginTop: 2 },
  iconBtn: { marginLeft: 8, padding: 8, borderRadius: 8 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
    gap: 8,
  },
  btn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    borderRadius: 10,
  },
  btnText: { color: "#fff", marginLeft: 6, fontWeight: "600" },
});
