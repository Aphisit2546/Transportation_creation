import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Platform,
  Modal,
} from "react-native";
import MapView, { Marker } from "react-native-maps";
import GradientHeader from "../../components/GradientHeader";
import GradientButton from "../../components/GradientButton";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../theme/ThemeContext";
import { usePickup } from "../../context/PickupContext";
import DateTimePicker from "@react-native-community/datetimepicker";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import * as Location from "expo-location";

export default function PickupPointScreen({ route, navigation }) {
  const { point, index } = route.params;
  const { colors } = useTheme();
  const { pickups, updateProductQty, removeProductFromPickup, savePickupInfo } =
    usePickup();

  const pointId = point.id;
  const pickup = pickups[pointId] || { products: [] };
  const products = pickup.products || [];

  // ✅ ฟอร์มเฉพาะ "จุดขึ้นสินค้า"
  const [form, setForm] = useState({
    senderName: pickups[pointId]?.senderName || "", // ชื่อผู้จ่ายสินค้า
    senderPhone: pickups[pointId]?.senderPhone || "", // เบอร์ผู้จ่ายสินค้า
    pickupDatetime: pickups[pointId]?.pickupDatetime || "", // วันเวลาขึ้นสินค้า
    pickupAddress: pickups[pointId]?.pickupAddress || "", // ที่อยู่ตามระบบ
  });

  const [tempDate, setTempDate] = useState(new Date());
  const [modalVisible, setModalVisible] = useState(false);
  const [pickerVisible, setPickerVisible] = useState(false);

  // ✅ ดึงที่อยู่จากพิกัด
  useEffect(() => {
    if (point.latitude && point.longitude) {
      (async () => {
        try {
          const [addr] = await Location.reverseGeocodeAsync({
            latitude: point.latitude,
            longitude: point.longitude,
          });
          if (addr) {
            const formatted = `${addr.name || ""} ${addr.street || ""}, ${
              addr.city || ""
            }, ${addr.region || ""}`;
            setForm((prev) => ({ ...prev, pickupAddress: formatted }));
          }
        } catch (e) {
          console.log("Reverse geocode error:", e);
        }
      })();
    }
  }, [point.latitude, point.longitude]);

  const openDateTimePicker = () => {
    setTempDate(form.pickupDatetime ? new Date(form.pickupDatetime) : new Date());
    if (Platform.OS === "ios") setModalVisible(true);
    else setPickerVisible(true);
  };

  const handleSave = () => {
    savePickupInfo(pointId, {
      senderName: form.senderName,
      senderPhone: form.senderPhone,
      pickupDatetime: form.pickupDatetime,
      pickupAddress: form.pickupAddress,
      products,
    });
    navigation.goBack();
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <GradientHeader title={`จุด ${index} ขึ้นสินค้า`} canGoBack />

      {/* Map */}
      <MapView
        style={{ height: 200 }}
        initialRegion={{
          latitude: point.latitude || 13.7563,
          longitude: point.longitude || 100.5018,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
      >
        {point.latitude && point.longitude && (
          <Marker
            coordinate={{
              latitude: point.latitude,
              longitude: point.longitude,
            }}
            pinColor="green"
            title={`จุด ${index} ขึ้นสินค้า`}
          />
        )}
      </MapView>

      {/* Form */}
      <ScrollView style={s.form} contentContainerStyle={{ paddingBottom: 24 }}>
        <View style={[s.infoBox, { backgroundColor: colors.card }]}>
          <Text style={[s.infoText, { color: colors.text }]}>
            Latitude: {point.latitude || "-"}
          </Text>
          <Text style={[s.infoText, { color: colors.text }]}>
            Longitude: {point.longitude || "-"}
          </Text>
        </View>

        {/* ชื่อผู้จ่ายสินค้า */}
        <Text style={[s.label, { color: colors.text }]}>ชื่อผู้จ่ายสินค้า</Text>
        <TextInput
          placeholder="กรอกชื่อผู้จ่ายสินค้า"
          placeholderTextColor={colors.subtext}
          style={[
            s.input,
            {
              borderColor: colors.border,
              color: colors.text,
              backgroundColor: colors.inputBg,
            },
          ]}
          value={form.senderName}
          onChangeText={(t) => setForm({ ...form, senderName: t })}
        />

        {/* วันเวลา ขึ้นสินค้า */}
        <Text style={[s.label, { color: colors.text }]}>วัน-เวลา ขึ้นสินค้า</Text>
        <View style={s.row}>
          <TouchableOpacity
            style={[
              s.input,
              { flex: 1, borderColor: colors.border, justifyContent: "center" },
            ]}
            onPress={openDateTimePicker}
          >
            <Text
              style={{
                color: form.pickupDatetime ? colors.text : colors.subtext,
              }}
            >
              {form.pickupDatetime
                ? new Date(form.pickupDatetime).toLocaleString()
                : "เลือกวัน/เวลา"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={openDateTimePicker}>
            <Ionicons name="calendar" size={30} color={colors.accent} />
          </TouchableOpacity>
        </View>

        {/* เบอร์โทร */}
        <Text style={[s.label, { color: colors.text }]}>เบอร์โทรศัพท์</Text>
        <TextInput
          placeholder="กรอกเบอร์โทรศัพท์"
          placeholderTextColor={colors.subtext}
          style={[
            s.input,
            {
              borderColor: colors.border,
              color: colors.text,
              backgroundColor: colors.inputBg,
            },
          ]}
          value={form.senderPhone}
          onChangeText={(t) => setForm({ ...form, senderPhone: t })}
          keyboardType="phone-pad"
        />

        {/* ที่อยู่ */}
        <Text style={[s.label, { color: colors.text }]}>ที่อยู่ (ตามระบบแผนที่)</Text>
        <TextInput
          placeholder="ยังไม่ได้เลือกที่อยู่"
          placeholderTextColor={colors.subtext}
          style={[
            s.input,
            {
              borderColor: colors.border,
              color: colors.text,
              backgroundColor: colors.inputBg,
            },
          ]}
          value={form.pickupAddress}
          editable={false}
        />

        {/* รายการสินค้า */}
        <Text style={[s.sectionTitle, { color: colors.text }]}>สินค้า</Text>
        {products.length === 0 ? (
          <Text
            style={{
              color: colors.subtext,
              textAlign: "center",
              marginBottom: 12,
            }}
          >
            ยังไม่มีสินค้า โปรดเพิ่ม
          </Text>
        ) : (
          products.map((p, idx) => (
            <View
              key={`${p.id}-${idx}`}
              style={[s.productCard, { backgroundColor: colors.card }]}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginBottom: 8,
                }}
              >
                {p.image ? (
                  <Image source={{ uri: p.image }} style={s.productImage} />
                ) : (
                  <View
                    style={[
                      s.productImage,
                      {
                        backgroundColor: "#ddd",
                        alignItems: "center",
                        justifyContent: "center",
                      },
                    ]}
                  >
                    <Ionicons name="image-outline" size={40} color={colors.subtext} />
                  </View>
                )}
                <View style={{ marginLeft: 10 }}>
                  <Text
                    style={{
                      color: colors.text,
                      fontWeight: "600",
                      fontSize: 15,
                    }}
                  >
                    {p.name}
                  </Text>
                  <Text style={{ color: colors.subtext, fontSize: 13 }}>
                    รหัสสินค้า {p.code}
                  </Text>
                </View>
              </View>

              <View style={s.rowBetween}>
                <View style={s.qtyRow}>
                  <TouchableOpacity
                    style={[s.qtyBtn, { borderColor: colors.border }]}
                    onPress={() => {
                      if (p.qty > 1) updateProductQty(pointId, p.id, p.qty - 1);
                    }}
                  >
                    <Text style={{ fontSize: 18, color: colors.text }}>-</Text>
                  </TouchableOpacity>

                  <View style={s.qtyBox}>
                    <Text
                      style={{
                        fontSize: 16,
                        fontWeight: "600",
                        color: colors.text,
                      }}
                    >
                      {p.qty}
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={[s.qtyBtn, { borderColor: colors.accent }]}
                    onPress={() => updateProductQty(pointId, p.id, p.qty + 1)}
                  >
                    <Text style={{ fontSize: 18, color: colors.accent }}>+</Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  onPress={() => removeProductFromPickup(pointId, p.id)}
                  style={s.deleteBtn}
                >
                  <Ionicons name="trash" size={22} color="#ff4444" />
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}

        {/* ปุ่มเพิ่มสินค้า */}
        <View style={s.row}>
          <TouchableOpacity
            style={[s.btn, { backgroundColor: "#3e3e3eff" }]}
            onPress={() => navigation.navigate("AddProductScreen", { pointId })}
          >
            <Ionicons name="add" size={18} color="#fff" />
            <Text style={s.btnText}>เพิ่มสินค้า</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[s.btn, { backgroundColor: "#C30092" }]}
            onPress={() => navigation.navigate("ProductModal")}
          >
            <Ionicons name="cube" size={18} color="#fff" />
            <Text style={s.btnText}>สร้างสินค้า</Text>
          </TouchableOpacity>
        </View>

        <GradientButton label="บันทึก" onPress={handleSave} style={{ marginTop: 15 }} />
      </ScrollView>

      {/* iOS DateTime Picker */}
      {Platform.OS === "ios" && (
        <Modal visible={modalVisible} transparent animationType="slide">
          <View style={s.modalOverlay}>
            <View style={[s.modalBox, { backgroundColor: colors.card }]}>
              <Text style={[s.modalTitle, { color: colors.text }]}>เลือกวันเวลา</Text>
              <DateTimePicker
                value={tempDate}
                mode="datetime"
                display="inline"
                is24Hour={true}
                themeVariant="dark"
                onChange={(event, selectedDate) => {
                  if (selectedDate) setTempDate(selectedDate);
                }}
              />
              <View style={s.modalActions}>
                <TouchableOpacity
                  style={[s.modalBtn, { backgroundColor: colors.border }]}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={{ color: colors.text }}>ยกเลิก</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[s.modalBtn, { backgroundColor: colors.accent }]}
                  onPress={() => {
                    setForm({ ...form, pickupDatetime: tempDate.toISOString() });
                    setModalVisible(false);
                  }}
                >
                  <Text style={{ color: "#fff" }}>ยืนยัน</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}

      {/* Android Picker */}
      {Platform.OS === "android" && (
        <DateTimePickerModal
          isVisible={pickerVisible}
          mode="datetime"
          is24Hour={true}
          isDarkModeEnabled={true}
          date={tempDate}
          onConfirm={(date) => {
            setTempDate(date);
            setForm({ ...form, pickupDatetime: date.toISOString() });
            setPickerVisible(false);
          }}
          onCancel={() => setPickerVisible(false)}
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  form: { flex: 1, padding: 16 },
  infoBox: { borderRadius: 8, padding: 10, marginBottom: 12 },
  infoText: { fontSize: 14, marginBottom: 2 },
  label: { fontWeight: "600", fontSize: 15, marginBottom: 6 },
  input: { borderWidth: 1, borderRadius: 10, padding: 10, marginBottom: 14 },
  row: { flexDirection: "row", alignItems: "center", marginBottom: 14 },
  btn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 12,
    marginHorizontal: 4,
  },
  btnText: { color: "#fff", marginLeft: 8, fontWeight: "600", fontSize: 15 },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 8,
    marginTop: 16,
  },
  productCard: {
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  productImage: { width: 60, height: 60, borderRadius: 8 },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  qtyRow: { flexDirection: "row", alignItems: "center" },
  qtyBtn: {
    width: 36,
    height: 36,
    borderWidth: 1.5,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  qtyBox: {
    minWidth: 40,
    marginHorizontal: 8,
    borderWidth: 1.5,
    borderRadius: 6,
    borderColor: "#6d6d6dff",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  deleteBtn: { padding: 6, borderRadius: 6, backgroundColor: "#f8d7da" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalBox: {
    width: "85%",
    borderRadius: 12,
    padding: 16,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 10,
    textAlign: "center",
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 12,
    gap: 10,
  },
  modalBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 6,
  },
});
