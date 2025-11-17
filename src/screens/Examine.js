/* eslint-disable react-hooks/rules-of-hooks */
import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Modal,
} from "react-native";
import GradientHeader from "../components/GradientHeader";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "../theme/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import MapView, { Marker, Polyline } from "react-native-maps";

// ✅ ดึง Context
import { usePickup } from "../context/PickupContext";
import { useDriver } from "../context/DriverContext";
import { useVehicles } from "../context/VehicleContext";
import { useCustomer } from "../context/CustomerContext";

import { useJobs } from "../context/JobsContext";

export default function Examine({ navigation }) {
  const { colors } = useTheme();
  const { points, pickups, pickupInfo } = usePickup();
  const { drivers } = useDriver();
  const { vehicles } = useVehicles();
  const { customer } = useCustomer();
  const { addJob } = useJobs();

  const {
    company,
    jobType,
    bookingNo,
    stockCode,
    noteForDriver,
    distance,
    fuel,
    advance,
    fuelReceive,
    fuelPrice,
  } = customer;

  const vehicle =
    vehicles.find((v) => v.license === customer?.vehicle?.license) || {};
  const driver =
    drivers.find(
      (d) =>
        d.fullname === customer?.driver?.name ||
        d.name === customer?.driver?.name
    ) || {};

  const [successModal, setSuccessModal] = useState(false);

  // ✅ แผนที่เส้นทาง
  const mapRef = useRef(null);
  const [routeCoords, setRouteCoords] = useState([]);
  const [distanceKm, setDistanceKm] = useState(0);

  const fetchRoute = async () => {
    if (!Array.isArray(points) || points.length < 2) {
      setRouteCoords([]);
      setDistanceKm(0);
      return;
    }

    const validPoints = points.filter((p) => p.latitude && p.longitude);
    const coords = validPoints
      .map((p) => `${p.longitude},${p.latitude}`)
      .join(";");

    try {
      const res = await fetch(
        `https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=geojson`
      );
      const data = await res.json();

      if (data.routes?.length) {
        const route = data.routes[0].geometry.coordinates.map((c) => ({
          latitude: c[1],
          longitude: c[0],
        }));
        setRouteCoords(route);
        setDistanceKm(data.routes[0].distance / 1000);

        if (mapRef.current && route.length > 0) {
          setTimeout(() => {
            mapRef.current.fitToCoordinates(route, {
              edgePadding: { top: 50, right: 50, bottom: 50, left: 50 },
              animated: true,
            });
          }, 300);
        }
      } else {
        setRouteCoords([]);
        setDistanceKm(0);
      }
    } catch (err) {
      console.log("OSRM fetch error:", err);
      setRouteCoords([]);
      setDistanceKm(0);
    }
  };

  useEffect(() => {
    if (points.length > 0) {
      setTimeout(() => {
        fetchRoute();
      }, 400);
    }
  }, [points]);

  const buildJobPayload = () => ({
    code: bookingNo || `JOB-${Date.now()}`,
    company,
    jobType,
    bookingNo,
    stockCode,
    noteForDriver,
    distance,
    vehicle: customer?.vehicle?.license || "-",
    driverName: customer?.driver?.name || "-",
    coDriverName: customer?.coDrivers?.[0]?.driver || "",
    points,
    createdAt: new Date().toISOString(),
    status: "สร้างงานแล้ว",
  });

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <GradientHeader title="ตรวจสอบ" canGoBack navigation={navigation} />

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {/* 📌 ข้อมูลการบริการ */}
        <Section
          title="ข้อมูลการบริการ"
          icon="document-text-outline"
          colors={colors}
        >
          <Row label="บริษัทลูกค้า" value={company || "-"} colors={colors} />

          {/* ✅ วันเวลาเริ่ม */}
          <Row
            label="วันเวลาเริ่ม"
            value={(() => {
              const pickupDates = points
                .filter((p) => p.type === "ขึ้นสินค้า")
                .map((p) => pickupInfo[p.id]?.pickupDatetime)
                .filter(Boolean)
                .map((d) => new Date(d));
              if (pickupDates.length === 0) return "00/00/0000 00:00";
              const earliest = new Date(
                Math.min(...pickupDates.map((d) => d.getTime()))
              );
              return earliest.toLocaleString();
            })()}
            colors={colors}
          />

          {/* ✅ วันเวลาสิ้นสุด */}
          <Row
            label="วันเวลาสิ้นสุด"
            value={(() => {
              const dropoffDates = points
                .filter((p) => p.type === "ลงสินค้า")
                .map((p) => pickupInfo[p.id]?.dropoffDatetime)
                .filter(Boolean)
                .map((d) => new Date(d));
              if (dropoffDates.length === 0) return "00/00/0000 00:00";
              const latest = new Date(
                Math.max(...dropoffDates.map((d) => d.getTime()))
              );
              return latest.toLocaleString();
            })()}
            colors={colors}
          />

          <Text style={[s.muted, { color: colors.subtext }]}>
            รหัสงานจะถูกสร้างหลังจากยืนยัน
          </Text>
        </Section>

        {/* 🗺️ แผนที่เส้นทางขนส่ง */}
        <Section title="แผนที่เส้นทางขนส่ง" icon="map-outline" colors={colors}>
          <View
            style={{
              borderRadius: 12,
              overflow: "hidden",
              shadowColor: "#000",
              shadowOpacity: 0.15,
              shadowOffset: { width: 0, height: 2 },
              shadowRadius: 4,
              elevation: 4,
              marginBottom: 12,
            }}
          >
            <MapView
              ref={mapRef}
              style={{ width: "100%", height: 320 }}
              initialRegion={{
                latitude: points?.[0]?.latitude || 13.736717,
                longitude: points?.[0]?.longitude || 100.523186,
                latitudeDelta: 0.3,
                longitudeDelta: 0.3,
              }}
            >
              {Array.isArray(points) &&
                points.map(
                  (p, idx) =>
                    p.latitude &&
                    p.longitude && (
                      <Marker
                        key={p.id || idx}
                        coordinate={{
                          latitude: parseFloat(p.latitude),
                          longitude: parseFloat(p.longitude),
                        }}
                        title={`จุด ${idx + 1} ${p.type}`}
                        description={p.name || p.address || "-"}
                        pinColor={
                          p.type === "ขึ้นสินค้า" ? "#1DB954" : "#FF3B30"
                        }
                      />
                    )
                )}

              {routeCoords.length > 0 && (
                <Polyline
                  coordinates={routeCoords}
                  strokeColor="#007AFF"
                  strokeWidth={6}
                />
              )}
            </MapView>
          </View>

          <View
            style={{
              paddingVertical: 10,
              paddingHorizontal: 8,
              borderRadius: 10,
              backgroundColor:
                colors.background === "#000"
                  ? "rgba(255,255,255,0.05)"
                  : "#f9f9f9",
              borderWidth: 1,
              borderColor: colors.border,
            }}
          >
            {distanceKm > 0 ? (
              <>
                <Text
                  style={{
                    color: colors.text,
                    fontWeight: "700",
                    fontSize: 15,
                    textAlign: "center",
                  }}
                >
                  ระยะทางโดยประมาณ {distanceKm.toFixed(2)} กม.
                </Text>
                <Text
                  style={{
                    color: "red",
                    fontSize: 12,
                    marginTop: 6,
                    textAlign: "center",
                    fontStyle: "italic",
                  }}
                >
                  *ระยะทางและเส้นทางนี้เป็นการคาดการณ์จากเส้นทางถนนจริง*
                </Text>
              </>
            ) : (
              <Text
                style={{
                  color: colors.subtext,
                  fontStyle: "italic",
                  textAlign: "center",
                }}
              >
                ยังไม่มีพิกัดหรือจุดสินค้า ไม่สามารถคำนวณเส้รทางได้
              </Text>
            )}
          </View>
        </Section>

        {/* 📍 รายละเอียดงาน */}
        <Section title="รายละเอียดงาน" icon="location-outline" colors={colors}>
          {points.length > 0 ? (
            points.map((p, idx) => (
              <PointRow
                key={p.id}
                index={idx + 1}
                point={p}
                info={pickupInfo[p.id]}
                colors={colors}
              />
            ))
          ) : (
            <Text style={[s.muted, { color: colors.subtext }]}>
              ยังไม่ได้เริ่มดำเนินการ
            </Text>
          )}
        </Section>

        {/* 🚚 รถ */}
        <Section title="ข้อมูลรถ" icon="car-outline" colors={colors}>
          <View style={s.rowBox}>
            <Image
              source={
                vehicle.images?.front
                  ? { uri: vehicle.images.front }
                  : { uri: "https://placekitten.com/200/200" }
              }
              style={s.image}
            />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Row label="ชื่อรถ" value={vehicle.name || "-"} colors={colors} />
              <Row
                label="ป้ายทะเบียน"
                value={vehicle.license || "-"}
                colors={colors}
              />
              <Row
                label="ประเภทรถ"
                value={vehicle.vehicleCategory || "-"}
                colors={colors}
              />
              <Row label="รถ" value={vehicle.model || "-"} colors={colors} />
              <Row label="ประเภท" value={vehicle.type || "-"} colors={colors} />
              <Row label="น้ำมัน" value={vehicle.fuel || "-"} colors={colors} />
              <Row label="ก๊าซ" value={vehicle.gas || "-"} colors={colors} />
            </View>
          </View>
        </Section>

        {/* 👤 คนขับ */}
        <Section title="ข้อมูลคนขับ" icon="person-outline" colors={colors}>
          <View style={s.rowBox}>
            <Image
              source={
                driver.image
                  ? { uri: driver.image }
                  : { uri: "https://placekitten.com/200/200" }
              }
              style={s.image}
            />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Row
                label="ชื่อ-สกุล"
                value={driver.fullname || "-"}
                colors={colors}
              />
              <Row
                label="ชื่อเล่น"
                value={driver.nickname || "-"}
                colors={colors}
              />
              <Row
                label="เบอร์โทร"
                value={driver.phone || "-"}
                colors={colors}
              />
            </View>
          </View>
        </Section>

        {/* 👥 ข้อมูลคนขับร่วม */}
        {customer?.coDrivers && customer.coDrivers.length > 0 && (
          <Section
            title="ข้อมูลคนขับร่วม"
            icon="people-outline"
            colors={colors}
          >
            {customer.coDrivers.map((cd, idx) => {
              const coDriver =
                drivers.find(
                  (d) =>
                    d.fullname === cd.driver ||
                    d.name === cd.driver ||
                    d.nickname === cd.driver
                ) || {};
              return (
                <View key={idx} style={[s.rowBox, { marginBottom: 12 }]}>
                  <Image
                    source={
                      coDriver.image
                        ? { uri: coDriver.image }
                        : { uri: "https://placekitten.com/200/200" }
                    }
                    style={s.image}
                  />
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Row
                      label="ชื่อ-สกุล"
                      value={coDriver.fullname || cd.driver || "-"}
                      colors={colors}
                    />
                    <Row
                      label="ชื่อเล่น"
                      value={coDriver.nickname || "-"}
                      colors={colors}
                    />
                    <Row
                      label="เบอร์โทร"
                      value={coDriver.phone || "-"}
                      colors={colors}
                    />
                    <Row
                      label="บริษัท"
                      value={cd.company || "-"}
                      colors={colors}
                    />
                  </View>
                </View>
              );
            })}
          </Section>
        )}

        {/* 📝 หมายเหตุ */}
        <Section title="หมายเหตุ" icon="clipboard-outline" colors={colors}>
          <Row label="ประเภทงาน" value={jobType || "-"} colors={colors} />
          <Row
            label="Booking No./ชื่องาน"
            value={bookingNo || "-"}
            colors={colors}
          />
          <Row label="รหัสสต๊อก" value={stockCode || "-"} colors={colors} />
          <Row
            label="หมายเหตุถึงคนขับ"
            value={noteForDriver || "-"}
            colors={colors}
          />
        </Section>

        {/* ⛽ หมายเหตุเฉพาะ */}
        <Section
          title="หมายเหตุเฉพาะ"
          icon="speedometer-outline"
          colors={colors}
        >
          <Row label="ระยะทาง" value={`${distance || 0} กม.`} colors={colors} />
          <Row label="น้ำมัน" value={`${fuel || 0} ลิตร`} colors={colors} />
          <Row
            label="เงินแอดวานซ์"
            value={`${advance || 0} บาท`}
            colors={colors}
          />
        </Section>

        {/* ⛽ เชื้อเพลิงที่ได้รับ */}
        <Section
          title="เชื้อเพลิงที่ได้รับ"
          icon="flame-outline"
          colors={colors}
        >
          <Row
            label="น้ำมัน"
            value={`${fuelReceive || 0} ลิตร`}
            colors={colors}
          />
          <Row label="ลิตรละ" value={`${fuelPrice || 0} บาท`} colors={colors} />
        </Section>
      </ScrollView>

      {/* ปุ่มสร้างงานขนส่ง */}
      <TouchableOpacity
        style={{ margin: 30 }}
        activeOpacity={0.9}
        onPress={() => setSuccessModal(true)}
      >
        <LinearGradient
          colors={["#FF7A00", "#C30092"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={s.submitBtn}
        >
          <Text style={s.submitText}>สร้างงานขนส่ง</Text>
        </LinearGradient>
      </TouchableOpacity>

      {/* ✅ Modal แจ้งผลสำเร็จ */}
      <Modal transparent visible={successModal} animationType="fade">
        <View style={s.modalOverlay}>
          <View style={s.modalBox}>
            <Ionicons name="checkmark-circle" size={70} color="green" />
            <Text style={s.modalTitle}>สร้างงานสำเร็จ</Text>
            <Text style={s.modalText}>ต้องการระบุค่าใช้จ่าย</Text>

            <View style={s.modalBtnRow}>
              {/* ปุ่ม ภายหลัง */}
              <TouchableOpacity
                style={[s.modalBtn, { backgroundColor: "#f2f2f2" }]}
                onPress={() => {
                  const jobId = addJob(buildJobPayload());
                  setSuccessModal(false);
                  navigation.reset({
                    index: 1,
                    routes: [
                      { name: "Main" },
                      { name: "DeliverystatusScreen", params: { jobId } },
                    ],
                  });
                }}
              >
                <Text style={{ color: "#333", fontWeight: "600" }}>
                  ภายหลัง
                </Text>
              </TouchableOpacity>

              {/* ปุ่ม ระบุค่าใช้จ่าย */}
              <TouchableOpacity
                style={{ flex: 1, borderRadius: 10, overflow: "hidden" }}
                onPress={() => {
                  const jobId = addJob(buildJobPayload());
                  setSuccessModal(false);
                  navigation.reset({
                    index: 1,
                    routes: [
                      { name: "Main" },
                      { name: "ExpenseScreen", params: { jobId } },
                    ],
                  });
                }}
              >
                <LinearGradient
                  colors={["#FF7A00", "#C30092"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={s.modalBtn}
                >
                  <Text style={{ color: "#fff", fontWeight: "700" }}>
                    ระบุค่าใช้จ่าย
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

/* 🔹 Section Component */
function Section({ title, icon, children, colors }) {
  return (
    <View
      style={[
        s.card,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View style={s.cardHeader}>
        <Ionicons name={icon} size={20} color={colors.accent} />
        <Text style={[s.cardTitle, { color: colors.text }]}>{title}</Text>
      </View>
      <View style={{ marginTop: 4 }}>{children}</View>
    </View>
  );
}

/* 🔹 Row Component */
function Row({ label, value, colors }) {
  return (
    <View style={s.row}>
      <Text style={[s.label, { color: colors.subtext }]}>{label}</Text>
      <Text style={[s.value, { color: colors.text }]}>{value}</Text>
    </View>
  );
}

/* 🔹 PointRow */
function PointRow({ index, point, info, colors }) {
  const { pickups } = usePickup();
  const [showDetail, setShowDetail] = useState(false);
  const products = pickups[point.id]?.products || [];

  return (
    <View style={[s.pointBox, { borderColor: colors.border }]}>
      <View style={s.pointHeader}>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <View
            style={{
              width: 10,
              height: 10,
              borderRadius: 5,
              marginRight: 6,
              backgroundColor: point.type === "ขึ้นสินค้า" ? "green" : "red",
            }}
          />
          <Text style={[s.cardTitle, { color: colors.text }]}>
            จุด {index} {point.type}
          </Text>
        </View>
        <TouchableOpacity onPress={() => setShowDetail(!showDetail)}>
          <Ionicons
            name={showDetail ? "chevron-up" : "chevron-down"}
            size={20}
            color={colors.text}
          />
        </TouchableOpacity>
      </View>

      {showDetail && (
        <View style={{ marginTop: 8 }}>
          <Row label="ชื่อจุด" value={point.name || "-"} colors={colors} />
          <Row
            label="วัน/เวลา"
            value={
              info?.pickupDatetime || info?.dropoffDatetime
                ? new Date(
                    info?.pickupDatetime || info?.dropoffDatetime
                  ).toLocaleString()
                : "00/00/0000 00:00"
            }
            colors={colors}
          />
          <Row
            label={
              point.type === "ขึ้นสินค้า" ? "ผู้จ่ายสินค้า" : "ผู้รับสินค้า"
            }
            value={
              point.type === "ขึ้นสินค้า"
                ? info?.senderName || "-"
                : info?.receiverName || "-"
            }
            colors={colors}
          />
          <Row
            label="เบอร์โทรศัพท์"
            value={
              point.type === "ขึ้นสินค้า"
                ? info?.senderPhone || "-"
                : info?.receiverPhone || "-"
            }
            colors={colors}
          />
          <Row label="ที่อยู่" value={point.address || "-"} colors={colors} />

          {/* ✅ แสดงสินค้า */}
          <View style={{ marginTop: 10 }}>
            <Text
              style={{
                color: colors.text,
                fontWeight: "700",
                marginBottom: 6,
              }}
            >
              {point.type === "ขึ้นสินค้า"
                ? "รายการสินค้าที่ขึ้น"
                : "รายการสินค้าที่ลง"}
            </Text>

            {products.length > 0 ? (
              products.map((p, i) => {
                const unitName =
                  (typeof p.category === "object" && p.category?.unit) ||
                  p.unit ||
                  "หน่วย";

                const deliveredFromThisPickup = Object.values(
                  pickups || {}
                ).reduce((sum, entry) => {
                  const arr = entry?.products || [];
                  const add = arr
                    .filter(
                      (x) =>
                        x?.sourcePointId === point.id &&
                        ((x.id && p.id && x.id === p.id) ||
                          (x.code && p.code && x.code === p.code))
                    )
                    .reduce((s, x) => s + (Number(x.qty) || 0), 0);
                  return sum + add;
                }, 0);

                const pickedTotal =
                  (Number(p.qty) || 0) + deliveredFromThisPickup;

                return (
                  <View
                    key={i}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      backgroundColor: colors.card,
                      borderWidth: 1,
                      borderColor: colors.border,
                      borderRadius: 8,
                      padding: 8,
                      marginBottom: 6,
                    }}
                  >
                    <Image
                      source={
                        p.image
                          ? { uri: p.image }
                          : { uri: "https://placehold.co/70x70" }
                      }
                      style={{
                        width: 70,
                        height: 70,
                        borderRadius: 8,
                        marginRight: 10,
                        resizeMode: "cover",
                      }}
                    />
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          color: colors.text,
                          fontWeight: "600",
                          fontSize: 14,
                        }}
                      >
                        {p.name || "-"}
                      </Text>
                      <Text style={{ color: colors.subtext, fontSize: 13 }}>
                        รหัสสินค้า: {p.code || "-"}
                      </Text>
                      {point.type === "ขึ้นสินค้า" ? (
                        <>
                          <Text style={{ color: colors.subtext, fontSize: 13 }}>
                            จำนวนขึ้นสินค้า: {pickedTotal} {unitName}
                          </Text>
                          <Text style={{ color: colors.subtext, fontSize: 13 }}>
                            คงเหลือ: {p.qty || 0} {unitName}
                          </Text>
                        </>
                      ) : (
                        <Text style={{ color: colors.subtext, fontSize: 13 }}>
                          จำนวนลงสินค้า: {p.qty || 0} {unitName}
                        </Text>
                      )}
                    </View>
                  </View>
                );
              })
            ) : (
              <Text style={{ color: colors.subtext, fontStyle: "italic" }}>
                ไม่มีรายการสินค้า
              </Text>
            )}
          </View>
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  card: { borderRadius: 14, padding: 14, marginBottom: 16, borderWidth: 1 },
  cardHeader: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  cardTitle: { fontSize: 16, fontWeight: "700", marginLeft: 6 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  rowBox: { flexDirection: "row", alignItems: "center" },
  label: { fontSize: 14 },
  value: { fontSize: 14, fontWeight: "600" },
  muted: { fontSize: 12 },
  image: { width: 70, height: 70, borderRadius: 12, resizeMode: "cover" },
  submitBtn: { paddingVertical: 14, borderRadius: 30, alignItems: "center" },
  submitText: { color: "#fff", fontSize: 18, fontWeight: "700" },
  pointBox: { borderWidth: 1, borderRadius: 10, marginBottom: 10, padding: 10 },
  pointHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalBox: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    width: "80%",
    alignItems: "center",
  },
  modalTitle: { fontSize: 20, fontWeight: "700", marginVertical: 10 },
  modalText: { fontSize: 14, color: "#555", marginBottom: 20 },
  modalBtnRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    gap: 12,
  },
  modalBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
});
