import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Image,
  Modal,
} from "react-native";
import MapView, { Marker } from "react-native-maps";
import { Ionicons } from "@expo/vector-icons";
import GradientHeader from "../../components/GradientHeader";
import GradientButton from "../../components/GradientButton";
import { useTheme } from "../../theme/ThemeContext";
import { usePickup } from "../../context/PickupContext";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as Location from "expo-location";
import DateTimePickerModal from "react-native-modal-datetime-picker";

export default function DropoffPointScreen({ route, navigation }) {
  const { point, index } = route.params;
  const { colors } = useTheme();
  const {
    pickups,
    moveProductToDropoff,
    removeProductFromDropoff,
    savePickupInfo,
    points,
  } = usePickup();

  const pointId = point.id;
  const dropoffProducts = pickups[pointId]?.products || [];

  const getDisplayIndex = (pointIdArg) => {
    const i = points.findIndex((pt) => pt.id === pointIdArg);
    return i >= 0 ? i + 1 : "?";
  };

  const pickupPoints = points.filter((p) => p.type === "ขึ้นสินค้า");

  const [form, setForm] = useState({
    receiverName: pickups[pointId]?.receiverName || "",
    receiverPhone: pickups[pointId]?.receiverPhone || "",
    dropoffDatetime: pickups[pointId]?.dropoffDatetime || "",
    dropoffAddress: pickups[pointId]?.dropoffAddress || "",
  });

  const [tempDate, setTempDate] = useState(new Date());
  const [modalVisible, setModalVisible] = useState(false);
  const [pickerVisible, setPickerVisible] = useState(false);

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
            setForm((prev) => ({ ...prev, dropoffAddress: formatted }));
          }
        } catch (e) {
          console.log("Reverse geocode error:", e);
        }
      })();
    }
  }, [point.latitude, point.longitude]);

  const openDateTimePicker = () => {
    setTempDate(
      form.dropoffDatetime ? new Date(form.dropoffDatetime) : new Date()
    );
    if (Platform.OS === "ios") setModalVisible(true);
    else setPickerVisible(true);
  };

  const handleSave = () => {
    savePickupInfo(pointId, {
      receiverName: form.receiverName,
      receiverPhone: form.receiverPhone,
      dropoffDatetime: form.dropoffDatetime,
      dropoffAddress: form.dropoffAddress,
      products: dropoffProducts,
    });
    navigation.goBack();
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <GradientHeader title={`จุด ${index} ลงสินค้า`} canGoBack />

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
            pinColor="red"
            title={`จุด ${index} ลงสินค้า`}
          />
        )}
      </MapView>

      <ScrollView style={s.form} contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={[s.infoBox, { backgroundColor: colors.card }]}>
          <Text style={[s.infoText, { color: colors.text }]}>
            Latitude: {point.latitude || "-"}
          </Text>
          <Text style={[s.infoText, { color: colors.text }]}>
            Longitude: {point.longitude || "-"}
          </Text>
        </View>

        <Text style={[s.label, { color: colors.text }]}>ชื่อผู้รับสินค้า</Text>
        <TextInput
          style={[s.input, { borderColor: colors.border, color: colors.text }]}
          placeholder="กรอกชื่อผู้รับสินค้า"
          placeholderTextColor={colors.subtext}
          value={form.receiverName}
          onChangeText={(t) => setForm({ ...form, receiverName: t })}
        />

        <Text style={[s.label, { color: colors.text }]}>วัน-เวลาลงสินค้า</Text>
        <View style={s.row}>
          <TouchableOpacity
            style={[
              s.input,
              {
                flex: 1,
                justifyContent: "center",
                borderColor: colors.border,
                backgroundColor: colors.inputBg,
              },
            ]}
            onPress={openDateTimePicker}
          >
            <Text
              style={{
                color: form.dropoffDatetime ? colors.text : colors.subtext,
                fontSize: 14,
              }}
            >
              {form.dropoffDatetime
                ? new Date(form.dropoffDatetime).toLocaleString()
                : "เลือกวัน/เวลา"}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={openDateTimePicker}>
            <Ionicons name="calendar" size={26} color={colors.accent} />
          </TouchableOpacity>
        </View>

        <Text style={[s.label, { color: colors.text }]}>เบอร์โทรศัพท์</Text>
        <TextInput
          style={[s.input, { borderColor: colors.border, color: colors.text }]}
          placeholder="กรอกเบอร์โทรศัพท์"
          placeholderTextColor={colors.subtext}
          value={form.receiverPhone}
          onChangeText={(t) => setForm({ ...form, receiverPhone: t })}
          keyboardType="phone-pad"
        />

        <Text style={[s.label, { color: colors.text }]}>
          ที่อยู่ (ตามระบบแผนที่)
        </Text>
        <TextInput
          style={[s.input, { borderColor: colors.border, color: colors.text }]}
          placeholder="ยังไม่ได้เลือกที่อยู่"
          placeholderTextColor={colors.subtext}
          value={form.dropoffAddress}
          editable={false}
        />

        {/* ================== เลือกรายการสินค้าจัดส่ง ================== */}
        <Text style={[s.sectionTitle, { color: colors.text }]}>
          เลือกรายการสินค้าจัดส่ง
        </Text>

        {pickupPoints.length === 0 ? (
          <View style={[s.emptyBox, { borderColor: colors.border }]}>
            <Text style={{ color: colors.subtext }}>
              ยังไม่มีรายการขึ้นสินค้า
            </Text>
          </View>
        ) : (
          pickupPoints.map((pp, ppIdx) => {
            const products = pickups[pp.id]?.products || [];
            if (products.length === 0) return null;

            const displayIdx = getDisplayIndex(pp.id);

            return (
              <View key={`${pp.id}-${ppIdx}`} style={{ marginBottom: 16 }}>
                <Text
                  style={{
                    fontWeight: "500",
                    fontSize: 13,
                    marginBottom: 5,
                    color: colors.subtext,
                  }}
                >
                  สินค้าจากจุดที่ {displayIdx} (ขึ้นสินค้า)
                </Text>

                {products.map((p, idx) => {
                  // ✅ ใช้หลักการคำนวณจาก Examine.js
                  const deliveredFromThisPickup = Object.values(
                    pickups || {}
                  ).reduce((sum, entry) => {
                    const arr = entry?.products || [];
                    const add = arr
                      .filter(
                        (x) =>
                          x?.sourcePointId === pp.id &&
                          ((x.id && p.id && x.id === p.id) ||
                            (x.code && p.code && x.code === p.code))
                      )
                      .reduce((s, x) => s + (Number(x.qty) || 0), 0);
                    return sum + add;
                  }, 0);

                  const totalPicked =
                    (Number(p.qty) || 0) + deliveredFromThisPickup;
                  const remainingQty = Number(p.qty) || 0;

                  return (
                    <View
                      key={`${pp.id}-${p.id}-${idx}`}
                      style={[
                        s.productCard,
                        {
                          backgroundColor: colors.card,
                          borderColor: colors.border,
                        },
                      ]}
                    >
                      {p.image ? (
                        <Image
                          source={{ uri: p.image }}
                          style={s.productImage}
                        />
                      ) : (
                        <View style={s.productImagePlaceholder}>
                          <Ionicons
                            name="cube-outline"
                            size={28}
                            color={colors.subtext}
                          />
                        </View>
                      )}

                      <View style={{ flex: 1 }}>
                        <Text style={[s.productName, { color: colors.text }]}>
                          {p.name}
                        </Text>
                        <Text
                          style={[s.productDetail, { color: colors.subtext }]}
                        >
                          รหัส {p.code}
                        </Text>
                        <Text
                          style={[s.productDetail, { color: colors.subtext }]}
                        >
                          ประเภท {p.type ?? p.category ?? "-"}
                        </Text>
                        <Text
                          style={[s.productDetail, { color: colors.subtext }]}
                        >
                          น้ำหนัก {p.weight ?? "-"}
                        </Text>
                        <Text
                          style={[s.productDetail, { color: colors.subtext }]}
                        >
                          จำนวนขึ้นสินค้า: {totalPicked}
                        </Text>
                        <Text
                          style={[s.productDetail, { color: colors.subtext }]}
                        >
                          คงเหลือ: {remainingQty}
                        </Text>
                      </View>

                      <TouchableOpacity
                        style={[
                          s.addBtn,
                          {
                            backgroundColor:
                              remainingQty > 0 ? colors.accent : colors.border,
                          },
                        ]}
                        disabled={remainingQty === 0}
                        onPress={() =>
                          moveProductToDropoff(pp.id, pointId, {
                            ...p,
                            qty: 1,
                            sourcePointId: pp.id,
                            sourcePointName: `จุด ${displayIdx} (ขึ้นสินค้า)`,
                          })
                        }
                      >
                        <Ionicons name="add" size={22} color="#fff" />
                      </TouchableOpacity>
                    </View>
                  );
                })}
              </View>
            );
          })
        )}

        {/* ================== รายการสินค้าจัดส่ง ================== */}
        <Text style={[s.sectionTitle, { color: colors.text }]}>
          รายการสินค้าจัดส่ง
        </Text>
        {dropoffProducts.length === 0 ? (
          <View style={[s.emptyBox, { borderColor: colors.border }]}>
            <Text style={{ color: colors.subtext }}>ยังไม่มีรายการจัดส่ง</Text>
          </View>
        ) : (
          dropoffProducts.map((p, idx) => (
            <View
              key={`${p.id}-${idx}`}
              style={[
                s.productCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              {p.image ? (
                <Image source={{ uri: p.image }} style={s.productImage} />
              ) : (
                <View style={s.productImagePlaceholder}>
                  <Ionicons
                    name="cube-outline"
                    size={28}
                    color={colors.subtext}
                  />
                </View>
              )}

              <View style={{ flex: 1 }}>
                <Text style={[s.productName, { color: colors.text }]}>
                  {p.name}
                </Text>
                <Text style={[s.productDetail, { color: colors.subtext }]}>
                  รหัส {p.code}
                </Text>
                <Text style={[s.productDetail, { color: colors.subtext }]}>
                  ประเภท {p.category ?? p.type ?? "-"}
                </Text>
                <Text style={[s.productDetail, { color: colors.subtext }]}>
                  จำนวนลงสินค้า: {p.qty}
                </Text>
              </View>

              <TouchableOpacity
                onPress={() =>
                  removeProductFromDropoff(p.sourcePointId, pointId, p.id)
                }
              >
                <Ionicons name="trash" size={30} color="#ff4444" />
              </TouchableOpacity>
            </View>
          ))
        )}

        <GradientButton
          label="บันทึก"
          onPress={handleSave}
          style={{ marginTop: 20 }}
        />
      </ScrollView>

      {/* ================== PICKERS ================== */}
      {Platform.OS === "ios" && (
        <Modal visible={modalVisible} transparent animationType="slide">
          <View style={s.modalOverlay}>
            <View style={[s.modalBox, { backgroundColor: colors.card }]}>
              <Text style={[s.modalTitle, { color: colors.text }]}>
                เลือกวันเวลา
              </Text>
              <DateTimePicker
                value={tempDate}
                mode="datetime"
                display="inline"
                is24Hour={true}
                themeVariant="dark"
                onChange={(event, selectedDate) => {
                  if (selectedDate) setTempDate(selectedDate);
                }}
                style={{ marginVertical: 10 }}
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
                    setForm({
                      ...form,
                      dropoffDatetime: tempDate.toISOString(),
                    });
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

      {Platform.OS === "android" && (
        <DateTimePickerModal
          isVisible={pickerVisible}
          mode="datetime"
          is24Hour={true}
          isDarkModeEnabled={true}
          date={tempDate}
          onConfirm={(date) => {
            setTempDate(date);
            setForm({ ...form, dropoffDatetime: date.toISOString() });
            setPickerVisible(false);
          }}
          onCancel={() => setPickerVisible(false)}
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  form: { flex: 1, padding: 12 },
  infoBox: { borderRadius: 8, padding: 8, marginBottom: 8 },
  infoText: { fontSize: 13 },
  label: { fontWeight: "600", fontSize: 14, marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginBottom: 10,
    fontSize: 14,
  },
  row: { flexDirection: "row", alignItems: "center", marginBottom: 12, gap: 8 },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    marginTop: 12,
    marginBottom: 6,
  },
  emptyBox: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  productCard: {
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  productImage: { width: 55, height: 55, borderRadius: 6 },
  productImagePlaceholder: {
    width: 55,
    height: 55,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#666",
    alignItems: "center",
    justifyContent: "center",
  },
  productName: { fontWeight: "600", fontSize: 14 },
  productDetail: { fontSize: 12, lineHeight: 16 },
  addBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalBox: { width: "85%", borderRadius: 12, padding: 16 },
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
  modalBtn: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 6 },
});
