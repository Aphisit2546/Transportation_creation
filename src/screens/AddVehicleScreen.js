import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Modal,
  StyleSheet,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import GradientHeader from "../components/GradientHeader";
import GradientButton from "../components/GradientButton";
import { Field } from "../components/Field";
import { useTheme } from "../theme/ThemeContext";
import { useVehicles } from "../context/VehicleContext";
import { Ionicons } from "@expo/vector-icons";
import { IMAGES } from "../constants/images";

// ✅ จังหวัดไทยทั้งหมด
const provinces = [
  "กรุงเทพมหานคร",
  "กระบี่",
  "กาญจนบุรี",
  "กาฬสินธุ์",
  "กำแพงเพชร",
  "ขอนแก่น",
  "จันทบุรี",
  "ฉะเชิงเทรา",
  "ชลบุรี",
  "ชัยนาท",
  "ชัยภูมิ",
  "ชุมพร",
  "เชียงราย",
  "เชียงใหม่",
  "ตรัง",
  "ตราด",
  "ตาก",
  "นครนายก",
  "นครปฐม",
  "นครพนม",
  "นครราชสีมา",
  "นครศรีธรรมราช",
  "นครสวรรค์",
  "นนทบุรี",
  "นราธิวาส",
  "น่าน",
  "บึงกาฬ",
  "บุรีรัมย์",
  "ปทุมธานี",
  "ประจวบคีรีขันธ์",
  "ปราจีนบุรี",
  "ปัตตานี",
  "พระนครศรีอยุธยา",
  "พังงา",
  "พัทลุง",
  "พิจิตร",
  "พิษณุโลก",
  "เพชรบุรี",
  "เพชรบูรณ์",
  "แพร่",
  "ภูเก็ต",
  "มหาสารคาม",
  "มุกดาหาร",
  "แม่ฮ่องสอน",
  "ยโสธร",
  "ยะลา",
  "ร้อยเอ็ด",
  "ระนอง",
  "ระยอง",
  "ราชบุรี",
  "ลพบุรี",
  "ลำปาง",
  "ลำพูน",
  "เลย",
  "ศรีสะเกษ",
  "สกลนคร",
  "สงขลา",
  "สตูล",
  "สมุทรปราการ",
  "สมุทรสงคราม",
  "สมุทรสาคร",
  "สระแก้ว",
  "สระบุรี",
  "สิงห์บุรี",
  "สุโขทัย",
  "สุพรรณบุรี",
  "สุราษฎร์ธานี",
  "สุรินทร์",
  "หนองคาย",
  "หนองบัวลำภู",
  "อ่างทอง",
  "อำนาจเจริญ",
  "อุดรธานี",
  "อุตรดิตถ์",
  "อุทัยธานี",
  "อุบลราชธานี",
];

// ✅ ยี่ห้อรถยอดนิยม
const brands = [
  "Toyota",
  "Isuzu",
  "Honda",
  "Mitsubishi",
  "Mazda",
  "Nissan",
  "Ford",
  "Chevrolet",
  "Suzuki",
  "Hyundai",
  "Kia",
  "Mercedes-Benz",
  "BMW",
  "Volvo",
  "MG",
  "Peugeot",
  "Subaru",
  "Lexus",
  "Tesla",
];

// ✅ ประเภท / น้ำมัน / ก๊าซ
const vehicleTypes = ["เชื้อเพลิง", "รถไฟฟ้า"];
const fuels = ["ดีเซล", "เบนซิน"];
const gases = ["LPG", "NGV", "ไม่ได้ติด"];

export default function AddVehicleScreen({ navigation, route }) {
  const { colors } = useTheme();
  const { addVehicle, updateVehicle } = useVehicles();

  const [editVehicle, setEditVehicle] = useState(null);

  const [selectedTypeCar, setSelectedTypeCar] = useState("");
  const [selectedCar, setSelectedCar] = useState("");

  const [images, setImages] = useState({
    front: null,
    left: null,
    right: null,
    back: null,
  });

  const [form, setForm] = useState({
    name: "",
    license: "",
    province: "",
    brand: "",
    chassis: "",
    seats: "",
    width: "",
    length: "",
    height: "",
    weight: "",
    type: "",
    fuel: "",
    gas: "",
    vehicleCategory: "", // ✅ เก็บประเภทรถ
    model: "", // ✅ เก็บรุ่นรถ
  });

  // ✅ preload ข้อมูลเมื่อแก้ไข
  useEffect(() => {
    if (route.params?.vehicle) {
      const v = route.params.vehicle;
      setEditVehicle(v);

      setForm((prev) => ({
        ...prev, // กัน field อื่นหาย
        id: v.id,
        name: v.name || "",
        license: v.license || "",
        province: v.province || "",
        brand: v.brand || "",
        chassis: v.chassis || "",
        seats: v.seats || "",
        width: v.width || "",
        length: v.length || "",
        height: v.height || "",
        weight: v.weight || "",
        type: v.type || "",
        fuel: v.fuel || "",
        gas: v.gas || "",
        vehicleCategory: v.vehicleCategory || "", // ✅ โหลดประเภทรถ
        model: v.model || "", // ✅ โหลดรุ่นรถ
      }));

      setImages(
        v.images || {
          front: null,
          left: null,
          right: null,
          back: null,
        }
      );
      // ✅ sync state dropdown
      setSelectedTypeCar(v.vehicleCategory || "");
      setSelectedCar(v.model || "");
    }
  }, [route.params?.vehicle]);

  // Modal state
  const [modalVisible, setModalVisible] = useState(false);
  const [modalOptions, setModalOptions] = useState([]);
  const [modalSetter, setModalSetter] = useState(() => () => {});

  const openModal = (options, setter) => {
    setModalOptions(options);
    setModalSetter(() => setter);
    setModalVisible(true);
  };

  const pickImage = async (side) => {
    let result = await ImagePicker.launchImageLibraryAsync({ quality: 0.7 });
    if (!result.canceled) {
      setImages((prev) => ({ ...prev, [side]: result.assets[0].uri }));
    }
  };

  const handleSave = () => {
    const w = parseFloat(form.width) || 0;
    const l = parseFloat(form.length) || 0;
    const h = parseFloat(form.height) || 0;
    const volume = (w * l * h) / 1000000;

    const vehicle = {
      ...form,
      id: editVehicle ? form.id : Date.now(),
      volume: volume.toFixed(2),
      images,
    };

    if (editVehicle) {
      updateVehicle(vehicle);
      Alert.alert("สำเร็จ", "แก้ไขข้อมูลรถเรียบร้อยแล้ว");
    } else {
      addVehicle(vehicle);
      Alert.alert("สำเร็จ", "เพิ่มข้อมูลรถเรียบร้อยแล้ว");
    }

    navigation.goBack();
  };

  const SelectBox = ({ label, value, options, setter }) => (
    <TouchableOpacity
      style={[s.select, { borderColor: colors.border }]}
      onPress={() => openModal(options, setter)}
    >
      <Text style={[s.selectLabel, { color: colors.subtext }]}>{label}</Text>
      <View style={s.selectRow}>
        <Text style={[s.selectValue, { color: value ? colors.text : "#999" }]}>
          {value || "เลือก"}
        </Text>
        <Ionicons name="chevron-down" size={18} color={colors.subtext} />
      </View>
    </TouchableOpacity>
  );

  const carTypes = [
    "รถจักรยานยนต์ 2 ล้อ",
    "รถยนต์",
    "รถกระบะ 4 ล้อ",
    "รถบรรทุก 6 ล้อ",
    "รถบรรทุก 10 ล้อ",
    "รถบรรทุก 12 ล้อ",
    "รถบรรทุก 18 ล้อ",
    "รถบรรทุก 22 ล้อ",
    "หัวลาก",
    "หางพ่วง",
    "รถเครน",
    "รถตู้",
    "รถมินิบัส",
    "รถบัส 6 ล้อ",
    "รถบัส 8 ล้อ",
  ];

  const carOptionsMap = {
    "รถจักรยานยนต์ 2 ล้อ": [
      { name: "รถจักรยานยนต์ไฟฟ้า", image: IMAGES.motorcycleElectric },
      { name: "รถจักรยานยนต์เชื้อเพลิง", image: IMAGES.motorcycleOil },
    ],

    รถยนต์: [{ name: "รถเก๋ง", image: IMAGES.carSedan }],

    "รถกระบะ 4 ล้อ": [
      { name: "แบบไม่มีหลังคา", image: IMAGES.truck4NoRoof },
      { name: "แบบคอกเตี้ย", image: IMAGES.truck4LowBed },
      { name: "แบบจัมโบ้", image: IMAGES.truck4Jumbo },
      { name: "แบบตู้ทึบ", image: IMAGES.truck4Closed },
      { name: "แบบควบคุมอุณหภูมิ", image: IMAGES.truck4Temp },
      { name: "แบบดัมพ์", image: IMAGES.truck4Dump },
      { name: "แบบคอก", image: IMAGES.truck4Cage },
    ],

    "รถบรรทุก 6 ล้อ": [
      { name: "แบบเสริมข้าง", image: IMAGES.truck6Side },
      { name: "แบบควบคุมอุณหภูมิ", image: IMAGES.truck6Temp },
      { name: "แบบดัมพ์", image: IMAGES.truck6Dump },
      { name: "แบบพื้นเรียบ", image: IMAGES.truck6Flat },
      { name: "แบบคอก", image: IMAGES.truck6Cage },
      { name: "แบบตู้ทึบ", image: IMAGES.truck6Closed },
    ],

    "รถบรรทุก 10 ล้อ": [
      { name: "แบบดัมพ์", image: IMAGES.truck10Dump },
      { name: "แบบเสริมข้าง", image: IMAGES.truck10Side },
      { name: "แบบตู้ทึบ", image: IMAGES.truck10Closed },
      { name: "แบบพื้นเรียบ", image: IMAGES.truck10Flat },
      { name: "แบบควบคุมอุณหภูมิ", image: IMAGES.truck10Temp },
      { name: "แบบคอก", image: IMAGES.truck10Cage },
    ],

    "รถบรรทุก 12 ล้อ": [
      { name: "แบบดัมพ์", image: IMAGES.truck12Dump },
      { name: "แบบควบคุมอุณหภูมิ", image: IMAGES.truck12Temp },
      { name: "แบบคอก", image: IMAGES.truck12Cage },
      { name: "แบบตู้ทึบ", image: IMAGES.truck12Closed },
      { name: "แบบพื้นเรียบ", image: IMAGES.truck12Flat },
    ],

    "รถบรรทุก 18 ล้อ": [
      { name: "แบบดัมพ์", image: IMAGES.truck18Dump },
      { name: "แบบพ่วงพื้นเรียบ", image: IMAGES.truck18FlatTrailer },
      { name: "ตู้ควบคุมอุณหภูมิ 20 ฟุต", image: IMAGES.truck18Temp20 },
      { name: "แบบพ่วง", image: IMAGES.truck18Trailer },
      { name: "แบบดัมพ์ (alt)", image: IMAGES.truck18DumpAlt },
      { name: "คอนเทนเนอร์ 20 ฟุต", image: IMAGES.truck18Container20 },
      { name: "ตู้ควบคุมอุณหภูมิ 40 ฟุต", image: IMAGES.truck18Temp40 },
      { name: "คอนเทนเนอร์ 40 ฟุต", image: IMAGES.truck18Container40 },
    ],

    "รถบรรทุก 22 ล้อ": [
      { name: "คอนเทนเนอร์ 40 ฟุต", image: IMAGES.truck22Container40 },
      { name: "แบบพ่วง", image: IMAGES.truck22Trailer },
      { name: "แบบปูนผง", image: IMAGES.truck22Cement },
      { name: "คอนเทนเนอร์ 20 ฟุต", image: IMAGES.truck22Container20 },
      { name: "คอนเทนเนอร์เปิดข้าง", image: IMAGES.truck22OpenSide },
      { name: "แบบหางสาลี่", image: IMAGES.truck22LongTail },
      { name: "แบบดัมพ์", image: IMAGES.truck22Dump },
      { name: "แบบพื้นเรียบ", image: IMAGES.truck22Flat },
      { name: "แบบดัมพ์ (alt)", image: IMAGES.truck22DumpAlt },
      { name: "แบบพ่วงพื้นเรียบ", image: IMAGES.truck22FlatTrailer },
    ],

    หัวลาก: [
      { name: "หัวลาก 6 ล้อ", image: IMAGES.tractor6 },
      { name: "หัวลาก 10 ล้อ", image: IMAGES.tractor10 },
    ],

    หางพ่วง: [
      { name: "2 เพลา", image: IMAGES.trailer2Axle },
      { name: "3 เพลา พื้นเรียบ", image: IMAGES.trailer3AxleFlat },
      { name: "3 เพลา", image: IMAGES.trailer3Axle },
      { name: "3 เพลา ผ้าใบ", image: IMAGES.trailer3AxleCanvas },
      { name: "2 เพลา พื้นเรียบ", image: IMAGES.trailer2AxleFlat },
      { name: "2 เพลา คอก", image: IMAGES.trailer2AxleCage },
      { name: "2 เพลา คอนเทนเนอร์", image: IMAGES.trailer2AxleContainer },
      { name: "กึ่งพ่วงพื้นเรียบ", image: IMAGES.trailerFlatSemi },
      { name: "2 เพลา พื้นเรียบ (alt)", image: IMAGES.trailer2AxleFlatAlt },
      { name: "3 เพลา พื้นเรียบ (alt)", image: IMAGES.trailer3AxleFlatAlt },
      { name: "3 เพลา คอนเทนเนอร์", image: IMAGES.trailer3AxleContainer },
      { name: "3 เพลา คอก", image: IMAGES.trailer3AxleCage },
    ],

    รถเครน: [
      { name: "เครนตีนตะขาบ", image: IMAGES.craneCrawler },
      { name: "6 ล้อ ติดเครน", image: IMAGES.crane6 },
      { name: "10 ล้อ ติดเครน", image: IMAGES.crane10 },
      { name: "12 ล้อ ติดเครน", image: IMAGES.crane12 },
      { name: "เครน 4 ล้อ", image: IMAGES.crane4 },
    ],

    รถตู้: [
      { name: "6-10 ที่นั่ง", image: IMAGES.van610 },
      { name: "11-13 ที่นั่ง", image: IMAGES.van1113 },
    ],

    รถมินิบัส: [
      { name: "4 ล้อ", image: IMAGES.minibus4 },
      { name: "6 ล้อ", image: IMAGES.minibus6 },
    ],

    "รถบัส 6 ล้อ": [
      { name: "ไม่ปรับอากาศ", image: IMAGES.bus6NonAir },
      { name: "สองชั้น", image: IMAGES.bus6Double },
      { name: "ปรับอากาศ", image: IMAGES.bus6Air },
    ],

    "รถบัส 8 ล้อ": [
      { name: "ไม่ปรับอากาศ", image: IMAGES.bus8NonAir },
      { name: "สองชั้น", image: IMAGES.bus8Double },
      { name: "ปรับอากาศ", image: IMAGES.bus8Air },
    ],
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <GradientHeader
        title={editVehicle ? "แก้ไขข้อมูลรถ" : "สร้างข้อมูลรถ"}
        canGoBack
      />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 120 }}>
        {/* รูปรถ 4 ด้าน */}
        <Text
          style={{ color: colors.text, marginBottom: 8, fontWeight: "600" }}
        >
          รูปรถ
        </Text>
        <TouchableOpacity style={s.imageBox} onPress={() => pickImage("front")}>
          {images.front ? (
            <Image source={{ uri: images.front }} style={s.image} />
          ) : (
            <Text style={{ color: colors.subtext }}>อัพโหลดรูป ด้านหน้า</Text>
          )}
        </TouchableOpacity>
        <TouchableOpacity style={s.imageBox} onPress={() => pickImage("left")}>
          {images.left ? (
            <Image source={{ uri: images.left }} style={s.image} />
          ) : (
            <Text style={{ color: colors.subtext }}>อัพโหลดรูป ด้านซ้าย</Text>
          )}
        </TouchableOpacity>
        <TouchableOpacity style={s.imageBox} onPress={() => pickImage("right")}>
          {images.right ? (
            <Image source={{ uri: images.right }} style={s.image} />
          ) : (
            <Text style={{ color: colors.subtext }}>อัพโหลดรูป ด้านขวา</Text>
          )}
        </TouchableOpacity>
        <TouchableOpacity style={s.imageBox} onPress={() => pickImage("back")}>
          {images.back ? (
            <Image source={{ uri: images.back }} style={s.image} />
          ) : (
            <Text style={{ color: colors.subtext }}>
              อัพโหลดรูป ด้านหลัง (ทะเบียน)
            </Text>
          )}
        </TouchableOpacity>

        {/* ฟอร์มข้อมูลรถ */}
        <Field
          label="ชื่อรถ"
          value={form.name}
          onChangeText={(t) => setForm({ ...form, name: t })}
        />
        <Field
          label="เลขทะเบียน"
          value={form.license}
          onChangeText={(t) => setForm({ ...form, license: t })}
        />
        <SelectBox
          label="จังหวัด"
          value={form.province}
          options={provinces}
          setter={(v) => setForm({ ...form, province: v })}
        />
        <SelectBox
          label="ยี่ห้อรถ"
          value={form.brand}
          options={brands}
          setter={(v) => setForm({ ...form, brand: v })}
        />
        <Field
          label="เลขตัวรถ"
          value={form.chassis}
          onChangeText={(t) => setForm({ ...form, chassis: t })}
        />
        <Field
          label="จำนวนที่นั่ง"
          keyboardType="numeric"
          value={form.seats}
          onChangeText={(t) => setForm({ ...form, seats: t })}
        />
        <Field
          label="กว้าง (ซม.)"
          keyboardType="numeric"
          value={form.width}
          onChangeText={(t) => setForm({ ...form, width: t })}
        />
        <Field
          label="ยาว (ซม.)"
          keyboardType="numeric"
          value={form.length}
          onChangeText={(t) => setForm({ ...form, length: t })}
        />
        <Field
          label="สูง (ซม.)"
          keyboardType="numeric"
          value={form.height}
          onChangeText={(t) => setForm({ ...form, height: t })}
        />
        <Field
          label="ปริมาตรบรรจุ (ลบ.ม.)"
          value={(
            (form.width * form.length * form.height) / 1000000 || 0
          ).toFixed(2)}
          editable={false}
        />
        <Field
          label="น้ำหนักบรรทุก (กก.)"
          keyboardType="numeric"
          value={form.weight}
          onChangeText={(t) => setForm({ ...form, weight: t })}
        />

        <SelectBox
          label="ประเภทรถ"
          value={selectedTypeCar}
          options={Object.keys(carOptionsMap)}
          setter={(v) => {
            setSelectedTypeCar(v);
            setForm({ ...form, vehicleCategory: v }); // ✅ บันทึกลง form
          }}
        />

        {selectedTypeCar && carOptionsMap[selectedTypeCar] && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{
              marginTop: 8,
              paddingVertical: 4,
              gap: 12,
            }}
          >
            {carOptionsMap[selectedTypeCar].map((car, idx) => (
              <TouchableOpacity
                key={idx}
                style={[
                  s.carBox,
                  {
                    borderColor:
                      selectedCar === car.name ? colors.accent : colors.border,
                    backgroundColor:
                      selectedCar === car.name
                        ? colors.accent + "20"
                        : "transparent",
                  },
                ]}
                onPress={() => {
                  setSelectedCar(car.name);
                  setForm({ ...form, model: car.name }); // ✅ บันทึกลง form ด้วย
                }}
              >
                <Image
                  source={car.image}
                  style={{ width: 100, height: 80, resizeMode: "contain" }}
                />
                <Text
                  style={{
                    color: colors.text,
                    fontSize: 14,
                    textAlign: "center",
                    marginTop: 4,
                  }}
                >
                  {car.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        <SelectBox
          label="ประเภท"
          value={form.type}
          options={vehicleTypes}
          setter={(v) => setForm({ ...form, type: v })}
        />

        {form.type === "เชื้อเพลิง" && (
          <>
            <SelectBox
              label="น้ำมัน"
              value={form.fuel}
              options={fuels}
              setter={(v) => setForm({ ...form, fuel: v })}
            />
            <SelectBox
              label="ก๊าซ"
              value={form.gas}
              options={gases}
              setter={(v) => setForm({ ...form, gas: v })}
            />
          </>
        )}

        <GradientButton
          label={editVehicle ? "บันทึกการแก้ไข" : "สร้างข้อมูลรถ"}
          onPress={handleSave}
          style={{ marginTop: 20 }}
        />
      </ScrollView>

      {/* modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={s.modalOverlay}>
          <View style={[s.modalBox, { backgroundColor: colors.card }]}>
            <ScrollView>
              {modalOptions.map((item, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={s.optionItem}
                  onPress={() => {
                    modalSetter(item);
                    setModalVisible(false);
                  }}
                >
                  <Text style={{ color: colors.text }}>{item}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  
  carBox: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 8,
    alignItems: "center",
    justifyContent: "center",
    width: 120,
  },

  imageBox: {
    height: 140,
    borderWidth: 1,
    borderColor: "#444",
    borderRadius: 12,
    marginBottom: 12,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#222",
  },
  image: {
    width: "100%",
    height: "100%",
    borderRadius: 12,
  },
  select: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  selectLabel: { fontSize: 13, marginBottom: 4 },
  selectRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  selectValue: { fontSize: 16, fontWeight: "500" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalBox: {
    width: "80%",
    maxHeight: "60%",
    borderRadius: 12,
    padding: 16,
  },
  optionItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: "#333",
  },
});
