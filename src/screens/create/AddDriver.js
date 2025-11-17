import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import GradientHeader from "../../components/GradientHeader";
import GradientButton from "../../components/GradientButton";
import { useTheme } from "../../theme/ThemeContext";
import { useDriver } from "../../context/DriverContext";
import { useVehicles } from "../../context/VehicleContext";

export default function AddDriver({ navigation, route }) {
  const { colors } = useTheme();
  const { addDriver, updateDriver } = useDriver();
  const { vehicles, addVehicle, updateVehicle, removeVehicle } = useVehicles();

  const editData = route?.params?.edit || null;

  const [image, setImage] = useState(editData?.image || null);
  const [licenseImage, setLicenseImage] = useState(
    editData?.licenseImage || null
  );
  const [empId, setEmpId] = useState(editData?.empId || "");
  const [fullname, setFullname] = useState(editData?.fullname || "");
  const [nickname, setNickname] = useState(editData?.nickname || "");
  const [phone, setPhone] = useState(editData?.phone || "");
  const [vehicle, setVehicle] = useState(editData?.vehicle || "");

  // 📷 เลือกรูปโปรไฟล์
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 4],
      quality: 0.7,
    });
    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  // 📷 เลือกรูปใบขับขี่
  const pickLicenseImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });
    if (!result.canceled) {
      setLicenseImage(result.assets[0].uri);
    }
  };

  // 💾 บันทึก
  const handleSave = () => {
    if (!empId || !fullname) {
      Alert.alert("ผิดพลาด", "กรอกข้อมูลให้ครบ");
      return;
    }

    const driverData = {
      id: editData ? editData.id : Date.now().toString(),
      image,
      licenseImage,
      empId,
      fullname,
      nickname,
      phone,
      vehicle,
    };

    if (editData) {
      updateDriver(driverData);
    } else {
      addDriver(driverData);
    }
    navigation.goBack();
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <GradientHeader
        title={editData ? "แก้ไขข้อมูลคนขับ" : "เพิ่มคนขับใหม่"}
        canGoBack
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        {/* Profile Section */}
        <View
          style={[
            s.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[s.sectionTitle, { color: colors.text }]}>
            ข้อมูลพื้นฐาน
          </Text>
          <Text style={[s.label, { color: colors.text }]}>รูปพนักงาน</Text>
          <TouchableOpacity style={s.imageBox} onPress={pickImage}>
            {image ? (
              <Image source={{ uri: image }} style={s.image} />
            ) : (
              <Ionicons
                name="camera-outline"
                size={32}
                color={colors.subtext}
              />
            )}
          </TouchableOpacity>

          <Text style={[s.label, { color: colors.text }]}>รหัสพนักงาน</Text>
          <TextInput
            value={empId}
            onChangeText={setEmpId}
            style={[
              s.input,
              { borderColor: colors.border, color: colors.text },
            ]}
            placeholder="กรอกรหัสพนักงาน"
            placeholderTextColor={colors.subtext}
          />

          <Text style={[s.label, { color: colors.text }]}>ชื่อ-สกุล</Text>
          <TextInput
            value={fullname}
            onChangeText={setFullname}
            style={[
              s.input,
              { borderColor: colors.border, color: colors.text },
            ]}
            placeholder="กรอกชื่อ-สกุล"
            placeholderTextColor={colors.subtext}
          />

          <Text style={[s.label, { color: colors.text }]}>ชื่อเล่น</Text>
          <TextInput
            value={nickname}
            onChangeText={setNickname}
            style={[
              s.input,
              { borderColor: colors.border, color: colors.text },
            ]}
            placeholder="กรอกชื่อเล่น"
            placeholderTextColor={colors.subtext}
          />

          <Text style={[s.label, { color: colors.text }]}>เบอร์โทรศัพท์</Text>
          <TextInput
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            style={[
              s.input,
              { borderColor: colors.border, color: colors.text },
            ]}
            placeholder="กรอกเบอร์โทรศัพท์"
            placeholderTextColor={colors.subtext}
          />
        </View>

        {/* License Section */}
        <View
          style={[
            s.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[s.sectionTitle, { color: colors.text }]}>
            เอกสารใบขับขี่
          </Text>
          <TouchableOpacity style={s.licenseBox} onPress={pickLicenseImage}>
            {licenseImage ? (
              <Image source={{ uri: licenseImage }} style={s.licenseImage} />
            ) : (
              <Ionicons
                name="document-text-outline"
                size={32}
                color={colors.subtext}
              />
            )}
          </TouchableOpacity>
        </View>

        {/* Vehicle Section */}
        <View
          style={[
            s.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[s.sectionTitle, { color: colors.text }]}>รถที่ขับ</Text>
          {vehicles.length === 0 ? (
            <Text style={{ color: colors.subtext, marginBottom: 8 }}>
              ยังไม่มีรถในระบบ
            </Text>
          ) : (
            vehicles.map((v) => (
              <TouchableOpacity
                key={v.id}
                onPress={() => setVehicle(v.name)}
                style={[
                  s.vehicleBtn,
                  {
                    borderColor: colors.border,
                    backgroundColor:
                      vehicle === v.name ? colors.accent : "transparent",
                  },
                ]}
              >
                <Text
                  style={{ color: vehicle === v.name ? "#fff" : colors.text }}
                >
                  {v.name}
                </Text>
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Save Button */}
        <GradientButton
          label={editData ? "บันทึกการแก้ไข" : "บันทึก"}
          onPress={handleSave}
          style={{ marginTop: 20 }}
        />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 12,
  },
  label: { fontSize: 14, fontWeight: "500", marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginBottom: 14,
    fontSize: 14,
  },
  imageBox: {
    width: 110,
    height: 110,
    borderWidth: 1,
    borderRadius: 10,
    marginBottom: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#222",
    alignSelf: "center",
  },
  image: { width: "100%", height: "100%", borderRadius: 10 },
  licenseBox: {
    width: "100%",
    height: 160,
    borderWidth: 1,
    borderRadius: 10,
    marginBottom: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#222",
  },
  licenseImage: { width: "100%", height: "100%", borderRadius: 10 },
  vehicleBtn: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    alignItems: "center",
  },
});
