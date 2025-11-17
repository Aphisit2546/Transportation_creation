import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Animated,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import MapView, { Marker } from "react-native-maps";
import GradientHeader from "../../components/GradientHeader";
import GradientButton from "../../components/GradientButton";
import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { useTheme } from "../../theme/ThemeContext";
import { useProductPoints } from "../../context/ProductPointContext";
import { usePickup } from "../../context/PickupContext";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

export default function ProductPoint({ navigation, route }) {
  const { colors } = useTheme();
  const { addProductPoint, updateProductPoint } = useProductPoints();
  const { updatePoint: updatePickupPoint, addPoint: addPickupPoint } =
    usePickup();

  const editPoint = route.params?.edit;
  const mode = route.params?.mode || "view";
  const type = route.params?.type || "ขึ้นสินค้า";
  const onUpdate = route.params?.onUpdate;

  const [pointName, setPointName] = useState(editPoint?.pointName || "");
  const [contactName, setContactName] = useState(editPoint?.contactName || "");
  const [phone, setPhone] = useState(
    editPoint?.phone ?? editPoint?.contactPhone ?? ""
  );
  const [note, setNote] = useState(editPoint?.note || "");
  const [address, setAddress] = useState(
    editPoint?.address || "ยังไม่ได้เลือกที่อยู่"
  );
  const [latitude, setLatitude] = useState(editPoint?.latitude || 13.7563);
  const [longitude, setLongitude] = useState(editPoint?.longitude || 100.5018);

  const [expanded, setExpanded] = useState(false);
  const animatedHeight = useRef(new Animated.Value(60)).current;

  useEffect(() => {
    Animated.timing(animatedHeight, {
      toValue: expanded ? 500 : 60,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [expanded]);

  // ✅ ดึงที่อยู่จากพิกัด
  const fetchAddressFromCoords = async (lat, lon) => {
    try {
      const [addr] = await Location.reverseGeocodeAsync({
        latitude: lat,
        longitude: lon,
      });
      if (addr) {
        setAddress(
          `${addr.name || ""} ${addr.street || ""}, ${addr.city || ""}, ${
            addr.region || ""
          }`
        );
      }
    } catch (e) {
      console.log("Reverse geocode error:", e);
    }
  };

  // ✅ หา location ปัจจุบัน
  const handleLocate = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("ต้องอนุญาตการเข้าถึง Location");
      return;
    }
    let loc = await Location.getCurrentPositionAsync({});
    setLatitude(loc.coords.latitude);
    setLongitude(loc.coords.longitude);
    fetchAddressFromCoords(loc.coords.latitude, loc.coords.longitude);
  };

  // ✅ เมื่อแตะบนแผนที่
  const handleMapPress = async (e) => {
    const { latitude, longitude } = e.nativeEvent.coordinate;
    setLatitude(latitude);
    setLongitude(longitude);
    fetchAddressFromCoords(latitude, longitude);
  };

  // ✅ บันทึกข้อมูล
  const handleSave = () => {
    if (!pointName) {
      Alert.alert("กรุณากรอกชื่อจุดสินค้า");
      return;
    }

    const newPoint = {
      id: editPoint?.id || Date.now().toString(),
      pointName,
      contactName,
      phone,
      contactPhone: phone, // รองรับชื่อฟิลด์ทั้งเก่าและใหม่
      note,
      address,
      latitude,
      longitude,
      type,
    };

    if (editPoint) {
      updateProductPoint(newPoint);
      // ✅ ถ้ามีจุดนี้อยู่ใน PickupContext ให้ sync ทันที
      updatePickupPoint(editPoint.id, {
        name: pointName,
        contactName,
        contactPhone: phone,
        note,
        address,
        latitude,
        longitude,
      });
    } else {
      // ✅ เพิ่มเฉพาะใน ProductPointContext เท่านั้น
      addProductPoint(newPoint);
    }

    if (onUpdate && typeof onUpdate === "function") {
      onUpdate(newPoint);
    }

    navigation.goBack();
  };

  // 🎨 สีตามประเภท (ตอนนี้ใช้โทนน้ำเงิน)
  const markerColor = "#007BFF";
  const searchBtnColor = "#007BFF";

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <GradientHeader
        title={editPoint ? "แก้ไขจุดสินค้า" : "สร้างจุดสินค้าใหม่"}
        canGoBack
        navigation={navigation}
      />

      {/* 🗺️ แผนที่เต็มจอ */}
      <MapView
        style={{ flex: 1 }}
        region={{
          latitude,
          longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
        onPress={handleMapPress}
      >
        <Marker coordinate={{ latitude, longitude }} pinColor={markerColor} />
      </MapView>

      {/* 📍 ปุ่ม Locate */}
      <TouchableOpacity
        style={[
          s.locateBtn,
          {
            bottom: expanded ? 420 : 80,
            backgroundColor: searchBtnColor,
          },
        ]}
        onPress={handleLocate}
      >
        <Ionicons name="locate" size={22} color="#fff" />
      </TouchableOpacity>

      {/* 📋 Bottom Sheet */}
      <Animated.View
        style={[
          s.formBox,
          { backgroundColor: colors.card, height: animatedHeight },
        ]}
      >
        <TouchableOpacity
          style={s.toggleBar}
          onPress={() => setExpanded(!expanded)}
        >
          <Ionicons
            name={expanded ? "chevron-down" : "chevron-up"}
            size={20}
            color={colors.text}
          />
        </TouchableOpacity>

        {expanded && (
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            keyboardVerticalOffset={80}
          >
            <KeyboardAwareScrollView
              contentContainerStyle={{ padding: 16 }}
              enableOnAndroid={true}
              extraScrollHeight={100}
              keyboardShouldPersistTaps="handled"
            >
              {/* lat / lng */}
              <View style={s.row}>
                <View style={{ flex: 1, marginRight: 6 }}>
                  <Text style={[s.label, { color: colors.text }]}>
                    Latitude
                  </Text>
                  <TextInput
                    style={[
                      s.input,
                      { borderColor: colors.border, color: colors.text },
                    ]}
                    value={latitude.toString()}
                    onChangeText={(t) => setLatitude(parseFloat(t) || 0)}
                    keyboardType="numeric"
                  />
                </View>
                <View style={{ flex: 1, marginLeft: 6 }}>
                  <Text style={[s.label, { color: colors.text }]}>
                    Longitude
                  </Text>
                  <TextInput
                    style={[
                      s.input,
                      { borderColor: colors.border, color: colors.text },
                    ]}
                    value={longitude.toString()}
                    onChangeText={(t) => setLongitude(parseFloat(t) || 0)}
                    keyboardType="numeric"
                  />
                </View>
              </View>

              <TouchableOpacity
                style={[s.searchBtn, { backgroundColor: searchBtnColor }]}
                onPress={handleLocate}
              >
                <Text style={s.searchText}>ค้นหาที่อยู่</Text>
              </TouchableOpacity>

              {[
                {
                  label: "ชื่อจุดสินค้า",
                  value: pointName,
                  setter: setPointName,
                },
                { label: "จุดสังเกต", value: note, setter: setNote },
                {
                  label: "ชื่อผู้ติดต่อ",
                  value: contactName,
                  setter: setContactName,
                },
                {
                  label: "เบอร์โทรศัพท์",
                  value: phone,
                  setter: setPhone,
                  keyboardType: "phone-pad",
                },
              ].map((f, idx) => (
                <View key={idx}>
                  <Text style={[s.label, { color: colors.text }]}>
                    {f.label}
                  </Text>
                  <TextInput
                    style={[
                      s.input,
                      { borderColor: colors.border, color: colors.text },
                    ]}
                    value={f.value}
                    onChangeText={f.setter}
                    keyboardType={f.keyboardType || "default"}
                    placeholder={f.label}
                    placeholderTextColor={colors.subtext}
                  />
                </View>
              ))}

              <Text style={[s.label, { color: colors.text }]}>ที่อยู่</Text>
              <TextInput
                style={[
                  s.input,
                  {
                    borderColor: colors.border,
                    color: colors.text,
                    backgroundColor: "#e0e0e0",
                  },
                ]}
                value={address}
                editable={false}
              />

              <GradientButton
                label={editPoint ? "บันทึกการแก้ไข" : "สร้างจุดสินค้า"}
                onPress={handleSave}
                style={{ marginTop: 20 }}
              />
            </KeyboardAwareScrollView>
          </KeyboardAvoidingView>
        )}
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  locateBtn: {
    position: "absolute",
    right: 16,
    padding: 12,
    borderRadius: 30,
    elevation: 5,
  },
  formBox: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    overflow: "hidden",
  },
  toggleBar: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    justifyContent: "center",
  },
  row: { flexDirection: "row", marginBottom: 12 },
  label: { fontWeight: "600", marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  searchBtn: {
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 16,
  },
  searchText: { color: "#fff", fontWeight: "600" },
});
