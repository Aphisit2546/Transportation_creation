import React, { useState, useEffect } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  Image,
  TouchableOpacity,
  Text,
  Modal,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import GradientHeader from "../../components/GradientHeader";
import GradientButton from "../../components/GradientButton";
import { Field } from "../../components/Field";
import { useTheme } from "../../theme/ThemeContext";
import { useProducts } from "../../context/ProductContext";
import { Ionicons } from "@expo/vector-icons";
import { genId } from "../../utils/genId";


// ตัวเลือก
const productTypes = [
  "อาหารและเครื่องดื่ม",
  "สินค้าเกษตร",
  "สินค้าอุปโภคบริโภค",
  "วัสดุก่อสร้าง",
  "สินค้าอุตสาหกรรม",
  "สินค้าควบคุมอุณหภูมิ",
  "สินค้าอันตราย",
  "สินค้าขนาดใหญ่พิเศษ",
  "สินค้ากลุ่มถ่านหินและพลังงาน",
  "สินค้ากลุ่มพลาสติกและเคมิคอล",
  "เครื่องจักรกลหนัก",
  "สิ่งมีชีวิต",
  "ตู้คอนเทนเนอร์",
];

const unitTypes = [
  "ชิ้น",
  "กล่อง",
  "ลัง",
  "แพ็ค",
  "ขวด",
  "กระป๋อง",
  "ท่อ",
  "ตัว",
  "ชุด",
  "คัน",
  "อัน",
  "ถุง",
  "ก้อน",
  "แผ่น",
  "ผืน",
  "วง",
  "เส้น",
  "เล่ม",
];
const dimensionUnits = ["เซนติเมตร (cm)", "เมตร (m)", "นิ้ว (inch)", "ฟุต (foot)"];
const weightUnits = ["กิโลกรัม (กก.)", "กรัม (กรัม)", "ตัน (ตัน)"];

export default function ProductModal({ navigation, route }) {
  const { colors } = useTheme();
  const { addProduct, updateProduct } = useProducts();

  // รับ params จาก AddProductScreen
  const editMode = route?.params?.edit || false;
  const oldProduct = route?.params?.product || null;

  // states
  const [name, setName] = useState("");
  const [image, setImage] = useState(null);
  const [code, setCode] = useState("");
  const [category, setCategory] = useState("");
  const [unitType, setUnitType] = useState("");
  const [width, setWidth] = useState("");
  const [widthUnit, setWidthUnit] = useState("");
  const [length, setLength] = useState("");
  const [lengthUnit, setLengthUnit] = useState("");
  const [height, setHeight] = useState("");
  const [heightUnit, setHeightUnit] = useState("");
  const [weight, setWeight] = useState("");
  const [weightUnit, setWeightUnit] = useState("");

  // modal state
  const [modalVisible, setModalVisible] = useState(false);
  const [modalOptions, setModalOptions] = useState([]);
  const [modalSetter, setModalSetter] = useState(() => {});

  // โหลดค่าเดิมถ้าเป็นโหมดแก้ไข
  useEffect(() => {
    if (editMode && oldProduct) {
      setName(oldProduct.name);
      setImage(oldProduct.image);
      setCode(oldProduct.code);
      setCategory(oldProduct.category);
      setUnitType(oldProduct.unitType);

      // ✅ parse size "กว้าง×ยาว×สูง หน่วย"
      if (oldProduct.size) {
        const [dims, unit] = oldProduct.size.split(" ");
        if (dims) {
          const [w, l, h] = dims.split("×");
          setWidth(w || "");
          setLength(l || "");
          setHeight(h || "");
        }
        setWidthUnit(unit || "");
        setLengthUnit(unit || "");
        setHeightUnit(unit || "");
      }

      if (oldProduct.weight) {
        const [val, unit] = oldProduct.weight.split(" ");
        setWeight(val || "");
        setWeightUnit(unit || "");
      }
    }
  }, [editMode, oldProduct]);

  // เลือกรูป
  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
    });
    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const handleSave = () => {
    const product = {
      id: editMode ? oldProduct.id : genId(),
      name,
      image,
      code,
      category, // ✅ ใช้ category แทน type
      unitType,
      size: `${width}×${length}×${height} ${widthUnit || lengthUnit || heightUnit}`, // ✅ รวมขนาด
      weight: `${weight} ${weightUnit}`,
    };

    if (editMode) {
      updateProduct(product);
      Alert.alert("สำเร็จ", "แก้ไขสินค้าเรียบร้อยแล้ว");
    } else {
      addProduct(product);
      Alert.alert("สำเร็จ", "เพิ่มสินค้าเรียบร้อยแล้ว");
    }
    navigation.goBack();
  };

  const openModal = (options, setter) => {
    setModalOptions(options);
    setModalSetter(() => setter);
    setModalVisible(true);
  };

  const SelectBox = ({ label, value, onPress }) => (
    <TouchableOpacity
      style={[s.select, { borderColor: colors.border }]}
      onPress={onPress}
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

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <GradientHeader title={editMode ? "แก้ไขสินค้า" : "สร้างสินค้า"} canGoBack />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
        {/* รหัสสินค้า */}
        <Field
          label="รหัสสินค้า"
          placeholder="EF9999"
          value={code}
          onChangeText={setCode}
        />

        {/* ชื่อสินค้า */}
        <Field
          label="ชื่อสินค้า"
          placeholder="GPS Tracker"
          value={name}
          onChangeText={setName}
        />

        {/* รูปสินค้า */}
        <TouchableOpacity style={s.imageBox} onPress={pickImage}>
          {image ? (
            <Image source={{ uri: image }} style={s.image} />
          ) : (
            <Text style={{ color: colors.subtext }}>เพิ่มรูปสินค้า</Text>
          )}
        </TouchableOpacity>

        {/* ประเภทสินค้า */}
        <SelectBox
          label="ประเภทสินค้า"
          value={category}
          onPress={() => openModal(productTypes, setCategory)}
        />

        {/* หน่วยประเภทสินค้า */}
        <SelectBox
          label="หน่วยประเภทสินค้า"
          value={unitType}
          onPress={() => openModal(unitTypes, setUnitType)}
        />

        {/* Section: ขนาด & น้ำหนัก */}
        <Text style={[s.sectionTitle, { color: colors.text }]}>ขนาด & น้ำหนัก</Text>
        <View style={[s.card, { backgroundColor: colors.card }]}>
          {/* กว้าง */}
          <View style={s.row}>
            <View style={{ flex: 2 }}>
              <Field
                label="กว้าง"
                placeholder="ตัวเลขเท่านั้น"
                value={width}
                onChangeText={setWidth}
                keyboardType="numeric"
              />
            </View>
            <View style={{ flex: 1 }}>
              <SelectBox
                label="หน่วย"
                value={widthUnit}
                onPress={() => openModal(dimensionUnits, setWidthUnit)}
              />
            </View>
          </View>

          {/* ยาว */}
          <View style={s.row}>
            <View style={{ flex: 2 }}>
              <Field
                label="ยาว"
                placeholder="ตัวเลขเท่านั้น"
                value={length}
                onChangeText={setLength}
                keyboardType="numeric"
              />
            </View>
            <View style={{ flex: 1 }}>
              <SelectBox
                label="หน่วย"
                value={lengthUnit}
                onPress={() => openModal(dimensionUnits, setLengthUnit)}
              />
            </View>
          </View>

          {/* สูง */}
          <View style={s.row}>
            <View style={{ flex: 2 }}>
              <Field
                label="สูง"
                placeholder="ตัวเลขเท่านั้น"
                value={height}
                onChangeText={setHeight}
                keyboardType="numeric"
              />
            </View>
            <View style={{ flex: 1 }}>
              <SelectBox
                label="หน่วย"
                value={heightUnit}
                onPress={() => openModal(dimensionUnits, setHeightUnit)}
              />
            </View>
          </View>

          {/* น้ำหนัก */}
          <View style={s.row}>
            <View style={{ flex: 2 }}>
              <Field
                label="น้ำหนัก"
                placeholder="ตัวเลขเท่านั้น"
                value={weight}
                onChangeText={setWeight}
                keyboardType="numeric"
              />
            </View>
            <View style={{ flex: 1 }}>
              <SelectBox
                label="หน่วย"
                value={weightUnit}
                onPress={() => openModal(weightUnits, setWeightUnit)}
              />
            </View>
          </View>
        </View>

        {/* ปุ่มบันทึก */}
        <GradientButton
          label="บันทึกรายการ"
          onPress={handleSave}
          style={{ marginTop: 20 }}
        />
      </ScrollView>

      {/* Modal สำหรับเลือก */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={s.modalOverlay}>
          <View style={[s.modalBox, { backgroundColor: colors.card }]}>
            <ScrollView>
              {modalOptions.map((item, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={s.option}
                  onPress={() => {
                    modalSetter(item);
                    setModalVisible(false);
                  }}
                >
                  <Text style={{ color: colors.text }}>{item}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <GradientButton
              label="ปิด"
              onPress={() => setModalVisible(false)}
              style={{ marginTop: 10 }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 8,
    marginTop: 16,
  },
  card: {
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 12,
    marginBottom: 12,
  },
  imageBox: {
    height: 150,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#ccc",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    backgroundColor: "#f9f9f9",
  },
  image: {
    width: "100%",
    height: "100%",
    borderRadius: 12,
  },
  select: {
    padding: 12,
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 12,
  },
  selectLabel: { fontSize: 12 },
  selectRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  selectValue: { fontSize: 14, fontWeight: "600" },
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
    maxHeight: "70%",
  },
  option: { padding: 14, borderBottomWidth: 1, borderColor: "#eee" },
});
