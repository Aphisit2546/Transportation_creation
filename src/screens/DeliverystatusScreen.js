import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  TextInput,
} from "react-native";
import { useTheme } from "../theme/ThemeContext";
import GradientHeader from "../components/GradientHeader";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

// ✅ Context
import { usePickup } from "../context/PickupContext";
import { useVehicles } from "../context/VehicleContext";
import { useDriver } from "../context/DriverContext";
import { useCustomer } from "../context/CustomerContext";

import MapView, { Marker, Polyline } from "react-native-maps";

import { useJob } from "../context/JobContext";

export default function DeliverystatusScreen({ navigation }) {
  const { colors } = useTheme();

  const { points, pickupInfo, pickups } = usePickup();
  const { vehicles } = useVehicles();
  const { drivers } = useDriver();
  const { customer, updateCustomer } = useCustomer();

  // ✅ ตัวแปรและ state สำหรับแผนที่
  const mapRef = useRef(null);
  const [routeCoords, setRouteCoords] = useState([]);
  const [distanceKm, setDistanceKm] = useState(0);

  // ✅ ดึงเส้นทางจาก OSRM (แบบถนนจริง)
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

        // ✅ ฟิตกล้องให้เห็นทั้งเส้น
        if (route.length > 0) {
          setTimeout(() => {
            if (mapRef.current) {
              try {
                mapRef.current.fitToCoordinates(route, {
                  edgePadding: { top: 50, right: 50, bottom: 50, left: 50 },
                  animated: true,
                });
              } catch (err) {
                console.log("⚠️ fitToCoordinates error:", err.message);
              }
            }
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

  // ✅ อัปเดตเส้นทางเมื่อมีการเปลี่ยนจุด
  useEffect(() => {
    let isMounted = true; // ✅ ป้องกันเรียก fetchRoute หลัง unmount

    if (points.length > 0 && isMounted) {
      setTimeout(() => {
        if (isMounted) fetchRoute();
      }, 400);
    }

    return () => {
      isMounted = false; // ✅ cleanup ก่อน component ถูก unmount
    };
  }, [points]);

  const vehicle =
    vehicles.find((v) => v.license === customer?.vehicle?.license) ||
    vehicles[0] ||
    {};

  const driver =
    drivers.find(
      (d) =>
        d.fullname === customer?.driver?.name ||
        d.name === customer?.driver?.name ||
        d.nickname === customer?.driver?.name
    ) ||
    drivers[0] ||
    {};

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
    coDrivers, // ✅ คนขับร่วม
  } = customer;

  // ✅ รวม = น้ำมันที่ได้รับ * ราคาต่อลิตร
  const totalCost = (Number(fuelReceive || 0) * Number(fuelPrice || 0)).toFixed(
    2
  );

  // ✅ ฟังก์ชันสุ่มรหัสงาน (AA1234567)
  const { jobCode } = useJob(); // ✅ ดึงรหัสงานจาก Context

  // ✅ State สำหรับโหมดแก้ไข
  const [editMode, setEditMode] = useState({
    note: false,
    special: false,
    fuel: false,
  });

  const [form, setForm] = useState({
    jobType: jobType || "",
    bookingNo: bookingNo || "",
    stockCode: stockCode || "",
    noteForDriver: noteForDriver || "",
    distance: distance?.toString() || "",
    fuel: fuel?.toString() || "",
    fuelUsed: customer?.fuelUsed?.toString() || "",
    advance: advance?.toString() || "",
    fuelReceive: fuelReceive?.toString() || "",
    fuelPrice: fuelPrice?.toString() || "",
  });

  const handleChange = (key, val) =>
    setForm((prev) => ({ ...prev, [key]: val }));

  const handleSave = (section) => {
    const payload = {
      ...customer,
      jobType: form.jobType?.trim?.() ?? "",
      bookingNo: form.bookingNo ?? "",
      stockCode: form.stockCode ?? "",
      noteForDriver: form.noteForDriver ?? "",
      distance: Number(form.distance) || 0,
      fuel: Number(form.fuel) || 0,
      fuelUsed: Number(form.fuelUsed) || 0,
      advance: Number(form.advance) || 0,
      fuelReceive: Number(form.fuelReceive) || 0,
      fuelPrice: Number(form.fuelPrice) || 0,
    };
    updateCustomer(payload);

    // ✅ อัปเดต form ทันที เป็น string เพื่อให้กลับเข้าโหมดแก้ไข/แสดงผลแล้วเห็นค่าล่าสุด
    setForm((prev) => ({
      ...prev,
      jobType: payload.jobType,
      bookingNo: payload.bookingNo,
      stockCode: payload.stockCode,
      noteForDriver: payload.noteForDriver,
      distance: String(payload.distance ?? ""),
      fuel: String(payload.fuel ?? ""),
      fuelUsed: String(payload.fuelUsed ?? ""),
      advance: String(payload.advance ?? ""),
      fuelReceive: String(payload.fuelReceive ?? ""),
      fuelPrice: String(payload.fuelPrice ?? ""),
    }));
    setEditMode((prev) => ({ ...prev, [section]: false }));
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <GradientHeader
        title="สถานะการจัดส่ง"
        canGoBack
        navigation={navigation}
      />

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {/* ✅ Timeline แบบมีสถานะเปลี่ยนสี (เวอร์ชันสวยสมบูรณ์) */}
        <View
          style={{
            marginVertical: 20,
            alignItems: "center",
          }}
        >
          {/* 🔹 เส้นแนวนอน (อยู่หลัง icon) */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
              position: "relative",
              paddingHorizontal: 16,
              marginBottom: 10,
            }}
          >
            {/* เส้นแนวนอนหลังไอคอน */}
            <View
              style={{
                position: "absolute",
                top: 26,
                left: 45,
                right: 45,
                height: 3,
                borderRadius: 3,
                backgroundColor:
                  colors.background === "#000"
                    ? "rgba(255,255,255,0.12)"
                    : "rgba(0,0,0,0.1)",
              }}
            />

            {/* ✅ ตรวจสอบสถานะการรับทราบงาน */}
            {(() => {
              const acknowledged = !!pickupInfo?.acknowledged; // ← สมมติสถานะจาก context

              const getColor = (type, pointType) => {
                if (!acknowledged) return "#C0C0C0"; // ยังไม่รับทราบ = เทา
                if (type === "ack") return "#FFD700"; // เหลือง
                if (type === "status") return "#00BFFF"; // ฟ้า
                if (type === "point")
                  return pointType === "ขึ้นสินค้า" ? "#1DB954" : "#FF3B30";
                return "#C0C0C0";
              };

              return (
                <>
                  {/* 🟡 รับทราบงาน */}
                  <TimelineItem
                    icon="time-outline"
                    label="รับทราบงาน"
                    color={getColor("ack")}
                  />

                  {/* 📍 จุดขึ้น-ลง */}
                  {points.map((p, idx) => (
                    <TimelineItem
                      key={idx}
                      icon="location-outline"
                      label={`จุด${idx + 1}`}
                      color={getColor("point", p.type)}
                    />
                  ))}

                  {/* 🚩 สถานะ */}
                  <TimelineItem
                    icon="flag-outline"
                    label="สถานะ"
                    color={getColor("status")}
                  />
                </>
              );
            })()}
          </View>

          {/* 🔹 Legend ด้านล่าง (สถานะงาน) */}
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              justifyContent: "center",
              marginTop: 12,
              gap: 10,
            }}
          >
            {[
              { color: "#FFD700", label: "รับทราบงาน" },
              { color: "#C0C0C0", label: "ยังไม่เริ่ม" },
              { color: "#00BFFF", label: "กำลังดำเนินการ" },
              { color: "#1DB954", label: "สำเร็จ" },
              { color: "#FF3B30", label: "เข้าสาย" },
              { color: "#007AFF", label: "ตรงเวลา" },
            ].map((item, idx) => (
              <View
                key={idx}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  backgroundColor:
                    colors.background === "#000"
                      ? "rgba(255,255,255,0.06)"
                      : "rgba(0,0,0,0.05)",
                  borderRadius: 8,
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                }}
              >
                <View
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: 3,
                    backgroundColor: item.color,
                    marginRight: 6,
                  }}
                />
                <Text
                  style={{
                    color: colors.text,
                    fontSize: 12,
                    fontWeight: "500",
                  }}
                >
                  {item.label}
                </Text>
              </View>
            ))}
          </View>
        </View>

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
              style={{
                width: "100%",
                height: 320,
              }}
              initialRegion={{
                latitude: points?.[0]?.latitude || 13.736717,
                longitude: points?.[0]?.longitude || 100.523186,
                latitudeDelta: 0.3,
                longitudeDelta: 0.3,
              }}
            >
              {/* 🔹 Marker แต่ละจุด */}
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

              {/* ✅ เส้นทางถนนจริง */}
              {routeCoords.length > 0 && (
                <Polyline
                  coordinates={routeCoords}
                  strokeColor="#007AFF"
                  strokeWidth={6}
                />
              )}
            </MapView>
          </View>

          {/* 🔹 ส่วนแสดงข้อมูลระยะทาง */}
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
                    color: colors.text,
                    fontSize: 14,
                    textAlign: "center",
                    fontWeight: "700",
                  }}
                >
                  ระยะทางที่วิ่งจริง: 0.00 กม.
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

        {/* 📄 งานขนส่ง */}
        <Section
          title="งานขนส่ง"
          icon="document-text-outline"
          rightValue={jobCode}
          colors={colors}
        >
          <Row label="บริษัทลูกค้า" value={company || "-"} colors={colors} />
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

          <Row label="ผู้สร้างงาน" value="EyeFleet" colors={colors} />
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
                pickups={pickups}
              />
            ))
          ) : (
            <Text style={{ color: colors.subtext }}>
              ยังไม่ได้เริ่มดำเนินการ
            </Text>
          )}
        </Section>

        {/* 🚚 ข้อมูลรถ */}
        <Section title="ข้อมูลรถ" icon="car-outline" colors={colors}>
          <View style={s.rowBox}>
            <Image
              source={
                vehicle.images?.front
                  ? { uri: vehicle.images.front }
                  : vehicle.carImage
                  ? vehicle.carImage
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

        {/* 👤 ข้อมูลคนขับ */}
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

        {/* 👥 คนขับร่วม */}
        {coDrivers && coDrivers.length > 0 && (
          <Section
            title="ข้อมูลคนขับร่วม"
            icon="people-outline"
            colors={colors}
          >
            {coDrivers.map((cd, idx) => {
              const coDriver =
                drivers.find(
                  (d) =>
                    d.fullname === cd.driver ||
                    d.name === cd.driver ||
                    d.nickname === cd.driver
                ) || {};
              return (
                <View key={idx} style={[s.rowBox, { marginBottom: 10 }]}>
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

        {/* 📝 หมายเหตุงานขนส่ง (แก้ไขได้) */}
        <EditableSection
          title="หมายเหตุงานขนส่ง"
          icon="clipboard-outline"
          modeKey="note"
          editMode={editMode}
          setEditMode={setEditMode}
          form={form}
          setForm={setForm}
          handleChange={handleChange}
          handleSave={handleSave}
          jobType={jobType}
          bookingNo={bookingNo}
          stockCode={stockCode}
          noteForDriver={noteForDriver}
          colors={colors}
        />

        {/* 📌 หมายเหตุเฉพาะ (แก้ไขได้) */}
        <EditableSection
          title="หมายเหตุเฉพาะ"
          icon="speedometer-outline"
          modeKey="special"
          editMode={editMode}
          setEditMode={setEditMode}
          form={form}
          setForm={setForm}
          handleChange={handleChange}
          handleSave={handleSave}
          distance={distance}
          fuel={fuel}
          fuelUsed={customer?.fuelUsed}
          advance={advance}
          colors={colors}
        />

        {/* ⛽ หมายเหตุเชื้อเพลิงที่ได้รับ (แก้ไขได้) */}
        <EditableSection
          title="หมายเหตุเชื้อเพลิงที่ได้รับ"
          icon="flame-outline"
          modeKey="fuel"
          editMode={editMode}
          setEditMode={setEditMode}
          form={form}
          setForm={setForm}
          handleChange={handleChange}
          handleSave={handleSave}
          fuelReceive={fuelReceive}
          fuelPrice={fuelPrice}
          totalCost={totalCost}
          colors={colors}
        />

        {/* 💰 รายได้และค่าใช้จ่าย */}
        <Section
          title="รายได้และค่าใช้จ่าย"
          icon="cash-outline"
          colors={colors}
          rightElement={
            <TouchableOpacity
              onPress={() => navigation.navigate("ExpenseScreen")}
            >
              <LinearGradient
                colors={["#FF7A00", "#C30092"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={s.gradientBtn}
              >
                <Text style={s.gradientBtnText}>ระบุค่าใช้จ่ายงานขนส่ง</Text>
              </LinearGradient>
            </TouchableOpacity>
          }
        >
          <Row label="รายได้ค่าเที่ยว" value="0.00 บาท" colors={colors} />
          <Row label="กำไร" value="0.00 บาท" colors={colors} />
          <Row label="เบิกล่วงหน้า" value="0.00 บาท" colors={colors} />
          <Row label="ค่าใช้จ่าย" value="0.00 บาท" colors={colors} />
        </Section>
      </ScrollView>
    </View>
  );
}

/* 🔹 Field สำหรับ TextInput */
function Field({
  label,
  value,
  onChange,
  keyboardType = "default",
  multiline,
}) {
  const { colors } = useTheme();
  return (
    <View style={{ marginBottom: 8 }}>
      <Text style={[s.label, { color: colors.subtext, marginBottom: 4 }]}>
        {label}
      </Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        multiline={multiline}
        keyboardType={keyboardType}
        style={[
          s.input,
          {
            color: colors.text,
            borderColor: colors.border,
            backgroundColor: colors.background === "#000" ? "#111" : "#fff",
          },
        ]}
      />
    </View>
  );
}

/* 🔹 Section ที่แก้ไขได้ */
function EditableSection({
  title,
  icon,
  modeKey,
  editMode,
  setEditMode, // ✅ รับเข้ามา
  handleSave,
  form,
  setForm, // ✅ รับเข้ามา
  handleChange,
  colors,
  ...values
}) {
  const [showDropdown, setShowDropdown] = useState(false);
  // ✅ เพิ่ม setEditMode จาก React.useState ของข้างบน (ส่งมาผ่าน props)
  const [_, forceUpdate] = useState(0); // ใช้ trigger render กรณี state object เดิมไม่ trigger

  // ✅ ตัวเลือกประเภทงาน (มึงเพิ่มเองได้ภายหลัง)
  const jobTypeOptions = [
    "ขนส่งภายในประเทศ",
    "ขนส่งระหว่างจังหวัด",
    "ขนส่งระหว่างประเทศ",
  ];

  // ✅ เวลาเข้าหน้าแก้ไข ให้ดึง “เลขเดิม” จาก values (ซึ่งมาจาก customer) ลง form ก่อน
  const primeFormForSection = () => {
    if (modeKey === "note") {
      setForm((prev) => ({
        ...prev,
        jobType: values.jobType ?? "",
        bookingNo: values.bookingNo ?? "",
        stockCode: values.stockCode ?? "",
        noteForDriver: values.noteForDriver ?? "",
      }));
    } else if (modeKey === "special") {
      setForm((prev) => ({
        ...prev,
        distance: values.distance != null ? String(values.distance) : "",
        fuel: values.fuel != null ? String(values.fuel) : "",
        fuelUsed: values.fuelUsed != null ? String(values.fuelUsed) : "",
        advance: values.advance != null ? String(values.advance) : "",
      }));
    } else if (modeKey === "fuel") {
      setForm((prev) => ({
        ...prev,
        fuelReceive:
          values.fuelReceive != null ? String(values.fuelReceive) : "",
        fuelPrice: values.fuelPrice != null ? String(values.fuelPrice) : "",
      }));
    }
  };

  const toggleEdit = () => {
    if (editMode[modeKey]) {
      // กด "บันทึก"
      handleSave(modeKey);
    } else {
      // กด "แก้ไข"
      primeFormForSection(); // ✅ เติมค่าปัจจุบันลงช่องก่อน
      setEditMode((prev) => ({ ...prev, [modeKey]: true })); // ✅ ห้าม mutate object ตรงๆ
    }
  };

  return (
    <Section
      title={title}
      icon={icon}
      colors={colors}
      rightElement={
        <TouchableOpacity onPress={toggleEdit}>
          <Text style={{ color: colors.accent, fontWeight: "600" }}>
            {editMode[modeKey] ? "บันทึก" : "แก้ไข"}
          </Text>
        </TouchableOpacity>
      }
    >
      {editMode[modeKey] ? (
        modeKey === "note" ? (
          <>
            {/* 🔹 ประเภทงาน (ลิสต์ให้เลือก) */}
            <View style={{ marginBottom: 8 }}>
              <Text
                style={[s.label, { color: colors.subtext, marginBottom: 4 }]}
              >
                ประเภทงาน
              </Text>
              <TouchableOpacity
                onPress={() => setShowDropdown(!showDropdown)}
                style={[
                  s.input,
                  {
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    backgroundColor:
                      colors.background === "#000" ? "#111" : "#fff",
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text style={{ color: colors.text }}>
                  {form.jobType || "เลือกประเภทงาน"}
                </Text>
                <Ionicons
                  name={showDropdown ? "chevron-up" : "chevron-down"}
                  size={18}
                  color={colors.text}
                />
              </TouchableOpacity>

              {showDropdown && (
                <View
                  style={{
                    borderWidth: 1,
                    borderColor: colors.border,
                    borderRadius: 8,
                    marginTop: 4,
                    backgroundColor:
                      colors.background === "#000" ? "#111" : "#fff",
                  }}
                >
                  {jobTypeOptions.map((opt, i) => (
                    <TouchableOpacity
                      key={i}
                      onPress={() => {
                        handleChange("jobType", opt);
                        setShowDropdown(false);
                      }}
                      style={{
                        paddingVertical: 8,
                        paddingHorizontal: 10,
                        borderBottomWidth:
                          i !== jobTypeOptions.length - 1 ? 1 : 0,
                        borderBottomColor: colors.border,
                      }}
                    >
                      <Text
                        style={{
                          color:
                            form.jobType === opt ? colors.accent : colors.text,
                          fontWeight: form.jobType === opt ? "700" : "400",
                        }}
                      >
                        {opt}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
            <Field
              label="Booking No."
              value={form.bookingNo}
              onChange={(t) => handleChange("bookingNo", t)}
            />
            <Field
              label="รหัสสต๊อก"
              value={form.stockCode}
              onChange={(t) => handleChange("stockCode", t)}
            />
            <Field
              label="หมายเหตุถึงคนขับ"
              value={form.noteForDriver}
              onChange={(t) => handleChange("noteForDriver", t)}
              multiline
            />
          </>
        ) : modeKey === "special" ? (
          <>
            <Field
              label="ระยะทาง (กม.)"
              value={form.distance}
              onChange={(t) => handleChange("distance", t)}
              keyboardType="numeric"
            />
            <Field
              label="น้ำมัน (ลิตร)"
              value={form.fuel}
              onChange={(t) => handleChange("fuel", t)}
              keyboardType="numeric"
            />
            <Field
              label="น้ำมันที่ใช้จริง (ลิตร)"
              value={form.fuelUsed}
              onChange={(t) => handleChange("fuelUsed", t)}
              keyboardType="numeric"
            />

            <Field
              label="เงินแอดวานซ์ (บาท)"
              value={form.advance}
              onChange={(t) => handleChange("advance", t)}
              keyboardType="numeric"
            />
          </>
        ) : (
          <>
            <Field
              label="น้ำมัน (ลิตร)"
              value={form.fuelReceive}
              onChange={(t) => handleChange("fuelReceive", t)}
              keyboardType="numeric"
            />
            <Field
              label="ลิตรละ (บาท)"
              value={form.fuelPrice}
              onChange={(t) => handleChange("fuelPrice", t)}
              keyboardType="numeric"
            />
          </>
        )
      ) : modeKey === "note" ? (
        <>
          <Row
            label="ประเภทงาน"
            value={values.jobType || "-"}
            colors={colors}
          />
          <Row
            label="Booking No."
            value={values.bookingNo || "-"}
            colors={colors}
          />
          <Row
            label="รหัสสต๊อก"
            value={values.stockCode || "-"}
            colors={colors}
          />
          <Row
            label="หมายเหตุถึงคนขับ"
            value={values.noteForDriver || "-"}
            colors={colors}
          />
        </>
      ) : modeKey === "special" ? (
        <>
          <Row
            label="ระยะทาง"
            value={`${values.distance || 0} กม.`}
            colors={colors}
          />
          <Row
            label="น้ำมัน"
            value={`${values.fuel || 0} ลิตร`}
            colors={colors}
          />
          <Row
            label="น้ำมันที่ใช้จริง"
            value={`${values.fuelUsed || 0} ลิตร`}
            colors={colors}
          />

          <Row
            label="เงินแอดวานซ์"
            value={`${values.advance || 0} บาท`}
            colors={colors}
          />
        </>
      ) : (
        <>
          <Row
            label="น้ำมัน"
            value={`${values.fuelReceive || 0} ลิตร`}
            colors={colors}
          />
          <Row
            label="ลิตรละ"
            value={`${values.fuelPrice || 0} บาท`}
            colors={colors}
          />
          <Row
            label="รวม"
            value={`${values.totalCost || 0} บาท`}
            colors={colors}
          />
        </>
      )}
    </Section>
  );
}

/* 🔹 Row */
function Row({ label, value, colors }) {
  return (
    <View style={s.row}>
      <Text style={[s.label, { color: colors.subtext }]}>{label}</Text>
      <Text style={[s.value, { color: colors.text }]}>{value}</Text>
    </View>
  );
}

/* 🔹 TimelineItem */
function TimelineItem({ icon, label, color }) {
  const { colors } = useTheme();
  return (
    <View
      style={{
        alignItems: "center",
        flex: 1,
        zIndex: 10,
      }}
    >
      <View
        style={{
          width: 50,
          height: 50,
          borderRadius: 25,
          backgroundColor:
            colors.background === "#000" ? "rgba(255,255,255,0.08)" : "#FFFFFF",
          justifyContent: "center",
          alignItems: "center",
          borderWidth: 2.2,
          borderColor: color,
          shadowColor: color,
          shadowOpacity: 0.4,
          shadowOffset: { width: 0, height: 3 },
          shadowRadius: 5,
          elevation: 4,
        }}
      >
        <Ionicons name={icon} size={22} color={color} />
      </View>
      <Text
        style={{
          marginTop: 6,
          fontSize: 12,
          color: colors.text,
          fontWeight: "600",
          textAlign: "center",
        }}
      >
        {label}
      </Text>
    </View>
  );
}

/* 🔹 Section */
function Section({ title, icon, rightValue, rightElement, children, colors }) {
  return (
    <View
      style={[
        s.card,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View style={s.cardHeader}>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Ionicons name={icon} size={20} color={colors.accent} />
          <Text style={[s.cardTitle, { color: colors.text }]}>{title}</Text>
        </View>
        {rightElement
          ? rightElement
          : rightValue && (
              <Text style={[s.jobCode, { color: colors.text }]}>
                {rightValue}
              </Text>
            )}
      </View>
      <View style={{ marginTop: 8 }}>{children}</View>
    </View>
  );
}

/* 🔹 PointRow */
function PointRow({ index, point, info, colors, pickups }) {
  const [showDetail, setShowDetail] = useState(false);
  const products = pickups[point.id]?.products || [];

  return (
    <View style={[s.pointBox, { borderColor: colors.border }]}>
      <View style={s.pointHeader}>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Ionicons
            name="location-outline"
            size={18}
            color={point.type === "ขึ้นสินค้า" ? "green" : "red"}
            style={{ marginRight: 6 }}
          />
          <Text
            style={[s.detailText, { color: colors.text, fontWeight: "700" }]}
          >
            จุด {index} {point.type}
          </Text>
        </View>
        <TouchableOpacity onPress={() => setShowDetail(!showDetail)}>
          <Ionicons
            name={showDetail ? "chevron-up" : "chevron-down"}
            size={18}
            color={colors.text}
          />
        </TouchableOpacity>
      </View>

      {showDetail && (
        <View style={{ marginTop: 6 }}>
          <Row label="ชื่อจุด" value={point.name || "-"} colors={colors} />

          {/* ✅ วันเวลา */}
          <Row
            label="วัน/เวลา"
            value={
              point.type === "ขึ้นสินค้า"
                ? info?.pickupDatetime
                  ? new Date(info.pickupDatetime).toLocaleString()
                  : "00/00/0000 00:00"
                : info?.dropoffDatetime
                ? new Date(info.dropoffDatetime).toLocaleString()
                : "00/00/0000 00:00"
            }
            colors={colors}
          />

          {/* ✅ ผู้จ่าย / ผู้รับ */}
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

          {/* ✅ เบอร์โทร */}
          <Row
            label="เบอร์โทร"
            value={
              point.type === "ขึ้นสินค้า"
                ? info?.senderPhone || "-"
                : info?.receiverPhone || "-"
            }
            colors={colors}
          />

          <Row label="จุดสังเกต" value={point.note || "-"} colors={colors} />
          <Row label="ที่อยู่" value={point.address || "-"} colors={colors} />

          {/* ✅ รายการสินค้า */}
          <View style={{ marginTop: 10 }}>
            <Text
              style={{ color: colors.text, fontWeight: "700", marginBottom: 6 }}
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
                          : { uri: "https://placehold.co/60x60" }
                      }
                      style={{
                        width: 60,
                        height: 60,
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
  timeline: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  timelineItem: { alignItems: "center", flex: 1 },
  timelineText: { fontSize: 12, marginTop: 4 },
  card: { borderWidth: 1, borderRadius: 10, padding: 12, marginBottom: 16 },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  cardTitle: { fontSize: 16, fontWeight: "700", marginLeft: 6 },
  jobCode: { fontSize: 14, fontWeight: "700" },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  label: { fontSize: 14 },
  value: { fontSize: 14, fontWeight: "600" },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 14,
  },
  rowBox: { flexDirection: "row", alignItems: "center" },
  image: { width: 80, height: 80, borderRadius: 8, resizeMode: "cover" },
  detailText: { fontSize: 14 },
  pointBox: { borderWidth: 1, borderRadius: 8, padding: 8, marginBottom: 10 },
  pointHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  gradientBtn: {
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  gradientBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 13,
    textAlign: "center",
  },
});
