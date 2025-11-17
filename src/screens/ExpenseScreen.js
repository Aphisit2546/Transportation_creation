/* eslint-disable react-hooks/rules-of-hooks */
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import GradientHeader from "../components/GradientHeader";
import GradientButton from "../components/GradientButton";
import { useTheme } from "../theme/ThemeContext";
import { useCustomer } from "../context/CustomerContext";
import { usePickup } from "../context/PickupContext";
import { useVehicles } from "../context/VehicleContext";
import { useDriver } from "../context/DriverContext";

import { useFuel } from "../context/FuelContext";

import { useJob } from "../context/JobContext";

import { useDriverExpense } from "../context/DriverExpenseContext";

import { useCoDriverExpense } from "../context/CoDriverExpenseContext";

import { useReturnOil } from "../context/ReturnOilContext";

import { useExpenseItem } from "../context/ExpenseItemContext";

import { useJointExpense } from "../context/JointExpenseContext";

import { useFinance } from "../context/FinanceContext";

import useForceBackToHome from "../hooks/useForceBackToHome";

import { Modal, Pressable, Alert } from "react-native";

import { Platform } from "react-native";
import DateTimePicker, {
  DateTimePickerAndroid,
} from "@react-native-community/datetimepicker";
import dayjs from "dayjs";
import "dayjs/locale/th";

// ✅ [แก้ไข] ย้าย Component ย่อยออกมาข้างนอก
const InfoRow = ({ label, value, colors }) =>
  value ? (
    <View style={s.infoRow}>
      <Text style={[s.infoLabel, { color: colors.subtext }]}>{label}</Text>
      <Text style={[s.infoValue, { color: colors.text }]}>{value}</Text>
    </View>
  ) : null;

const InputBox = ({
  label,
  value,
  onChangeText,
  placeholder,
  numeric,
  colors,
}) => (
  <View style={{ marginBottom: 14 }}>
    <Text style={[s.inputLabel, { color: colors.subtext }]}>{label}</Text>
    <TextInput
      style={[
        s.input,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          color: colors.text,
        },
      ]}
      placeholder={placeholder || ""}
      placeholderTextColor={colors.subtext}
      value={String(value)} // ใช้ String() เพื่อความปลอดภัย
      onChangeText={onChangeText}
      keyboardType={numeric ? "numeric" : "default"}
      returnKeyType="done"
    />
  </View>
);

const AddButton = ({ label, colors }) => (
  <TouchableOpacity
    style={[s.addBtn, { borderColor: colors.accent }]}
    activeOpacity={0.8}
  >
    <Ionicons name="add-circle-outline" size={18} color={colors.accent} />
    <Text style={[s.addText, { color: colors.accent }]}>{label}</Text>
  </TouchableOpacity>
);

const SectionHeader = ({ icon, title, colors }) => (
  <View style={s.sectionHeader}>
    <Ionicons name={icon} size={18} color={colors.text} />
    <Text style={[s.sectionTitle, { color: colors.text }]}>{title}</Text>
  </View>
);

// ✅ Modal Popup เพิ่มรายการเชื้อเพลิง
const FuelModal = ({ visible, onClose, onAdd, colors, editingItem }) => {
  const [chargeType, setChargeType] = useState("withhold");
  const [fuelType, setFuelType] = useState("oil");
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState({ type: null, visible: false });
  const [qty, setQty] = useState("");
  const [price, setPrice] = useState("");
  const total = qty && price ? (Number(qty) * Number(price)).toFixed(2) : "";

  useEffect(() => {
    if (editingItem) {
      setChargeType(editingItem.chargeType || "withhold");
      setFuelType(editingItem.fuelType || "oil");
      setQty(editingItem.qty?.toString() || "");
      setPrice(editingItem.price?.toString() || "");

      // ✅ รองรับรูปแบบวันที่ไทย เช่น "16/10/2568 14:45"
      let parsedDate = new Date();
      if (editingItem.date) {
        const parts = editingItem.date.trim().split(/[\/\s:]+/);
        if (parts.length >= 4) {
          const [d, m, y, h, min] = parts.map((x) => parseInt(x));
          const gregorianYear = y > 2400 ? y - 543 : y;
          parsedDate = new Date(gregorianYear, m - 1, d, h || 0, min || 0);
        } else {
          const temp = new Date(editingItem.date);
          if (!isNaN(temp)) parsedDate = temp;
        }
      }
      setDate(parsedDate);
    } else {
      resetForm();
    }
  }, [editingItem]);

  const resetForm = () => {
    setChargeType("withhold");
    setFuelType("oil");
    setQty("");
    setPrice("");
    setDate(new Date());
  };

  const handleAdd = () => {
    if (!qty || !price) {
      Alert.alert("กรอกข้อมูลไม่ครบ", "กรุณากรอกปริมาณและราคาต่อ ลิตร");
      return;
    }

    const data = {
      id: editingItem ? editingItem.id : Date.now(),
      chargeType,
      fuelType,
      date: dayjs(date).locale("th").format("DD/MM/YYYY HH:mm"), // ✅ format ชัดเจน
      qty,
      price,
      total,
    };

    onAdd(data);
    resetForm();
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={s.modalOverlay}>
        <View style={[s.modalBox, { backgroundColor: colors.card }]}>
          <View style={s.modalHeader}>
            <Text style={[s.modalTitle, { color: colors.text }]}>
              {editingItem ? "แก้ไขรายการเชื้อเพลิง" : "เพิ่มรายการเชื้อเพลิง"}
            </Text>

            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={22} color={colors.text} />
            </TouchableOpacity>
          </View>

          {/* หักสำรองจ่าย */}
          <View style={s.radioGroup}>
            <TouchableOpacity
              style={s.radioOption}
              onPress={() => setChargeType("withhold")}
            >
              <Ionicons
                name={
                  chargeType === "withhold"
                    ? "radio-button-on"
                    : "radio-button-off"
                }
                color={colors.accent}
                size={18}
              />
              <Text style={[s.radioLabel, { color: colors.text }]}>
                หักสำรองจ่าย
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={s.radioOption}
              onPress={() => setChargeType("noWithhold")}
            >
              <Ionicons
                name={
                  chargeType === "noWithhold"
                    ? "radio-button-on"
                    : "radio-button-off"
                }
                color={colors.accent}
                size={18}
              />
              <Text style={[s.radioLabel, { color: colors.text }]}>
                ไม่หักสำรองจ่าย
              </Text>
            </TouchableOpacity>
          </View>

          {/* ประเภทเชื้อเพลิง */}
          <View style={s.radioGroup}>
            <TouchableOpacity
              style={s.radioOption}
              onPress={() => setFuelType("oil")}
            >
              <Ionicons
                name={
                  fuelType === "oil" ? "radio-button-on" : "radio-button-off"
                }
                color={colors.accent}
                size={18}
              />
              <Text style={[s.radioLabel, { color: colors.text }]}>น้ำมัน</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={s.radioOption}
              onPress={() => setFuelType("lpg")}
            >
              <Ionicons
                name={
                  fuelType === "lpg" ? "radio-button-on" : "radio-button-off"
                }
                color={colors.accent}
                size={18}
              />
              <Text style={[s.radioLabel, { color: colors.text }]}>
                ก๊าซ LPG
              </Text>
            </TouchableOpacity>
          </View>

          {/* 🕓 วัน/เวลา แบบเดียวกับหน้า PickupPointScreen */}
          <View style={{ marginTop: 8, marginBottom: 14 }}>
            <Text style={[s.inputLabel, { color: colors.subtext }]}>
              วัน/เวลาที่เติม
            </Text>

            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: 6,
              }}
            >
              {/* ปุ่มเลือกวัน */}
              <TouchableOpacity
                onPress={() => {
                  if (Platform.OS === "android") {
                    DateTimePickerAndroid.open({
                      value: date,
                      mode: "date",
                      is24Hour: true,
                      onChange: (event, selectedDate) => {
                        if (selectedDate) setDate(selectedDate);
                      },
                    });
                  } else {
                    setShowPicker({ type: "date", visible: true });
                  }
                }}
                activeOpacity={0.85}
                style={[
                  s.input,
                  {
                    flex: 1,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    borderColor: colors.border,
                    backgroundColor: colors.card,
                    paddingVertical: 10,
                    marginRight: 8,
                  },
                ]}
              >
                <Ionicons
                  name="calendar-outline"
                  size={18}
                  color={colors.accent}
                  style={{ marginRight: 6 }}
                />
                <Text
                  style={{
                    color: colors.text,
                    fontWeight: "600",
                    fontSize: 13,
                  }}
                >
                  {dayjs(date).locale("th").format("DD/MM/YYYY")}
                </Text>
              </TouchableOpacity>

              {/* ปุ่มเลือกเวลา */}
              <TouchableOpacity
                onPress={() => {
                  if (Platform.OS === "android") {
                    DateTimePickerAndroid.open({
                      value: date,
                      mode: "time",
                      is24Hour: true,
                      onChange: (event, selectedDate) => {
                        if (selectedDate) setDate(selectedDate);
                      },
                    });
                  } else {
                    setShowPicker({ type: "time", visible: true });
                  }
                }}
                activeOpacity={0.85}
                style={[
                  s.input,
                  {
                    flex: 1,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    borderColor: colors.border,
                    backgroundColor: colors.card,
                    paddingVertical: 10,
                    marginLeft: 8,
                  },
                ]}
              >
                <Ionicons
                  name="time-outline"
                  size={18}
                  color={colors.accent}
                  style={{ marginRight: 6 }}
                />
                <Text
                  style={{
                    color: colors.text,
                    fontWeight: "600",
                    fontSize: 13,
                  }}
                >
                  {dayjs(date).locale("th").format("HH:mm น.")}
                </Text>
              </TouchableOpacity>
            </View>

            {/* ✅ iOS Picker แสดงตาม type พร้อมกล่องพื้นหลังและแถบปุ่ม */}
            {Platform.OS === "ios" && showPicker.visible && (
              <View
                style={{
                  marginTop: 10,
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: 12,
                  backgroundColor:
                    colors.background === "#000" ? "#222" : "#fff",
                  shadowColor: "#000",
                  shadowOpacity: 0.2,
                  shadowRadius: 4,
                  elevation: 3,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                    borderBottomWidth: 1,
                    borderColor: colors.border,
                  }}
                >
                  <TouchableOpacity
                    onPress={() =>
                      setShowPicker({ type: null, visible: false })
                    }
                  >
                    <Text style={{ color: "#FF7A00", fontWeight: "600" }}>
                      ยกเลิก
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() =>
                      setShowPicker({ type: null, visible: false })
                    }
                  >
                    <Text style={{ color: "#C30092", fontWeight: "700" }}>
                      ตกลง
                    </Text>
                  </TouchableOpacity>
                </View>

                <DateTimePicker
                  value={date}
                  mode={showPicker.type}
                  is24Hour={true}
                  display="spinner"
                  locale="th-TH"
                  textColor={colors.text} // ✅ เพิ่มสีตัวเลขตรงนี้ให้สว่างตาม theme
                  themeVariant={colors.background === "#000" ? "dark" : "light"} // ✅ ให้ตรง theme
                  onChange={(event, selectedDate) => {
                    if (selectedDate) setDate(selectedDate);
                  }}
                  style={{
                    backgroundColor:
                      colors.background === "#000" ? "#222" : "#fff",
                    borderRadius: 10,
                  }}
                />
              </View>
            )}
          </View>

          <InputBox
            label="ปริมาณ (ลิตร)"
            value={qty}
            onChangeText={setQty}
            numeric
            colors={colors}
          />
          <InputBox
            label="ราคา/ลิตร (บาท)"
            value={price}
            onChangeText={setPrice}
            numeric
            colors={colors}
          />
          <InputBox
            label="รวม (บาท)"
            value={total}
            onChangeText={() => {}}
            numeric
            colors={colors}
          />

          <View
            style={{ flexDirection: "row", justifyContent: "space-between" }}
          >
            <Pressable style={[s.resetBtn]} onPress={resetForm}>
              <Text style={{ color: colors.text, fontWeight: "600" }}>
                รีเซ็ต
              </Text>
            </Pressable>
            <LinearGradient
              colors={["#FF7A00", "#C30092"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={s.addFuelBtn}
            >
              <TouchableOpacity onPress={handleAdd}>
                <Text style={{ color: "#fff", fontWeight: "700" }}>
                  {editingItem ? "บันทึกการแก้ไข" : "เพิ่มรายการ"}
                </Text>
              </TouchableOpacity>
            </LinearGradient>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const DriverExpenseModal = ({
  visible,
  onClose,
  onAdd,
  colors,
  driverName,
  editingItem,
}) => {
  const [type, setType] = useState("income");
  const [category, setCategory] = useState("");
  const [customCategory, setCustomCategory] = useState("");
  const [amount, setAmount] = useState("");

  const categories = [
    "ทางด่วน",
    "ค่าเที่ยว",
    "รับตู้",
    "เบี้ยเลี้ยงพิเศษ",
    "อื่นๆ",
  ];

  useEffect(() => {
    if (editingItem) {
      // โหลดข้อมูลเก่าเข้าฟอร์ม
      setType(editingItem.type === "รายได้" ? "income" : "deduct");
      setCategory(editingItem.category || "");
      if (
        editingItem.category &&
        ![
          "ทางด่วน",
          "ค่าเที่ยว",
          "รับตู้",
          "เบี้ยเลี้ยงพิเศษ",
          "อื่นๆ",
        ].includes(editingItem.category)
      ) {
        setCategory("อื่นๆ");
        setCustomCategory(editingItem.category);
      }
      setAmount(editingItem.amount?.toString() || "");
    } else {
      // ถ้าไม่มี item (คือเพิ่มใหม่)
      setType("income");
      setCategory("");
      setCustomCategory("");
      setAmount("");
    }
  }, [editingItem]);

  const handleSubmit = () => {
    const finalType = type === "income" ? "รายได้" : "หักเงิน";
    const finalCategory = category === "อื่นๆ" ? customCategory : category;

    if (!finalCategory || !amount) {
      alert("กรุณากรอกข้อมูลให้ครบ");
      return;
    }

    const data = {
      id: editingItem ? editingItem.id : Date.now(),
      type: finalType,
      category: finalCategory,
      amount: parseFloat(amount) || 0,
      driver: driverName,
    };

    onAdd(data);

    setType("income");
    setCategory("");
    setCustomCategory("");
    setAmount("");
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={s.modalOverlay}>
        <View style={[s.modalBox, { backgroundColor: colors.card }]}>
          <View style={s.modalHeader}>
            <Text style={[s.modalTitle, { color: colors.text }]}>
              {editingItem
                ? "แก้ไขการเพิ่มรายการรายได้/รายหักคนขับ"
                : "เพิ่มรายการรายได้/รายหักคนขับ"}
            </Text>

            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={22} color={colors.text} />
            </TouchableOpacity>
          </View>

          {/* รายได้ / หักเงิน */}
          <View style={[s.radioGroup, { justifyContent: "space-evenly" }]}>
            <TouchableOpacity
              onPress={() => setType("income")}
              style={s.radioOption}
            >
              <Ionicons
                name={
                  type === "income" ? "radio-button-on" : "radio-button-off"
                }
                color={colors.accent}
                size={18}
              />
              <Text style={{ color: colors.text }}>รายได้</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setType("deduct")}
              style={s.radioOption}
            >
              <Ionicons
                name={
                  type === "deduct" ? "radio-button-on" : "radio-button-off"
                }
                color={colors.accent}
                size={18}
              />
              <Text style={{ color: colors.text }}>หักเงิน</Text>
            </TouchableOpacity>
          </View>

          <Text style={[s.inputLabel, { color: colors.subtext }]}>
            คนขับ : {driverName || "-"}
          </Text>

          <Text style={[s.inputLabel, { color: colors.subtext }]}>ประเภท</Text>
          {categories.map((c) => (
            <TouchableOpacity
              key={c}
              onPress={() => setCategory(c)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginVertical: 3,
              }}
            >
              <Ionicons
                name={category === c ? "radio-button-on" : "radio-button-off"}
                size={16}
                color={colors.accent}
              />
              <Text style={{ color: colors.text, marginLeft: 6 }}>{c}</Text>
            </TouchableOpacity>
          ))}

          {category === "อื่นๆ" && (
            <TextInput
              style={[
                s.input,
                { borderColor: colors.border, color: colors.text },
              ]}
              placeholder="กรอกประเภทอื่นๆ..."
              placeholderTextColor={colors.subtext}
              value={customCategory}
              onChangeText={setCustomCategory}
            />
          )}

          <InputBox
            label="จำนวนเงิน (บาท)"
            value={amount}
            onChangeText={setAmount}
            numeric
            colors={colors}
          />

          <View
            style={{ flexDirection: "row", justifyContent: "space-between" }}
          >
            <Pressable
              style={s.resetBtn}
              onPress={() => {
                setType("income");
                setCategory("");
                setCustomCategory("");
                setAmount("");
              }}
            >
              <Text style={{ color: colors.text, fontWeight: "600" }}>
                รีเซ็ต
              </Text>
            </Pressable>

            <LinearGradient
              colors={["#FF7A00", "#C30092"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={s.addFuelBtn}
            >
              <TouchableOpacity onPress={handleSubmit}>
                <Text style={{ color: "#fff", fontWeight: "700" }}>
                  {editingItem ? "บันทึกการแก้ไข" : "เพิ่มรายการ"}
                </Text>
              </TouchableOpacity>
            </LinearGradient>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const ExpenseModal = ({ visible, onClose, onAdd, colors, editingItem }) => {
  const [payer, setPayer] = useState("company"); // company | customer
  const [deduct, setDeduct] = useState("withhold"); // withhold | noWithhold
  const [category, setCategory] = useState("");
  const [customCategory, setCustomCategory] = useState("");
  const [price, setPrice] = useState("");
  const [note, setNote] = useState("");

  const categories = [
    "ทางด่วน",
    "ค่าเที่ยว",
    "รับตู้",
    "เบี้ยเลี้ยงพิเศษ",
    "อื่นๆ",
  ];

  useEffect(() => {
    if (editingItem) {
      setPayer(editingItem.payer);
      setDeduct(editingItem.deduct);
      setCategory(editingItem.category);
      setPrice(editingItem.price.toString());
      setNote(editingItem.note || "");
    } else {
      setPayer("company");
      setDeduct("withhold");
      setCategory("");
      setPrice("");
      setNote("");
    }
  }, [editingItem]);

  const handleAdd = () => {
    const finalCat = category === "อื่นๆ" ? customCategory : category;
    if (!finalCat || !price) {
      alert("กรุณากรอกข้อมูลให้ครบ");
      return;
    }
    onAdd({
      id: editingItem ? editingItem.id : Date.now(),
      payer,
      deduct,
      category: finalCat,
      price: parseFloat(price),
      note,
    });
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={s.modalOverlay}>
        <View style={[s.modalBox, { backgroundColor: colors.card }]}>
          <View style={s.modalHeader}>
            <Text style={[s.modalTitle, { color: colors.text }]}>
              {editingItem ? "แก้ไขรายการค่าใช้จ่าย" : "เพิ่มรายการค่าใช้จ่าย"}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={22} color={colors.text} />
            </TouchableOpacity>
          </View>

          {/* บริษัท / ลูกค้า */}
          <View style={[s.radioGroup, { justifyContent: "space-evenly" }]}>
            <TouchableOpacity
              onPress={() => setPayer("company")}
              style={s.radioOption}
            >
              <Ionicons
                name={
                  payer === "company" ? "radio-button-on" : "radio-button-off"
                }
                size={18}
                color={colors.accent}
              />
              <Text style={{ color: colors.text }}>ค่าใช้จ่ายบริษัท</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setPayer("customer")}
              style={s.radioOption}
            >
              <Ionicons
                name={
                  payer === "customer" ? "radio-button-on" : "radio-button-off"
                }
                size={18}
                color={colors.accent}
              />
              <Text style={{ color: colors.text }}>เรียกเก็บลูกค้า</Text>
            </TouchableOpacity>
          </View>

          {/* หักสำรอง / ไม่หัก */}
          <View style={[s.radioGroup, { justifyContent: "space-evenly" }]}>
            <TouchableOpacity
              onPress={() => setDeduct("withhold")}
              style={s.radioOption}
            >
              <Ionicons
                name={
                  deduct === "withhold" ? "radio-button-on" : "radio-button-off"
                }
                size={18}
                color={colors.accent}
              />
              <Text style={{ color: colors.text }}>หักจากสำรองจ่าย</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setDeduct("noWithhold")}
              style={s.radioOption}
            >
              <Ionicons
                name={
                  deduct === "noWithhold"
                    ? "radio-button-on"
                    : "radio-button-off"
                }
                size={18}
                color={colors.accent}
              />
              <Text style={{ color: colors.text }}>ไม่หักจากสำรองจ่าย</Text>
            </TouchableOpacity>
          </View>

          {/* ประเภทค่าใช้จ่าย */}
          <Text style={[s.inputLabel, { color: colors.subtext }]}>
            ประเภทค่าใช้จ่าย
          </Text>
          {categories.map((c) => (
            <TouchableOpacity
              key={c}
              onPress={() => setCategory(c)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginVertical: 3,
              }}
            >
              <Ionicons
                name={category === c ? "radio-button-on" : "radio-button-off"}
                size={16}
                color={colors.accent}
              />
              <Text style={{ color: colors.text, marginLeft: 6 }}>{c}</Text>
            </TouchableOpacity>
          ))}
          {category === "อื่นๆ" && (
            <TextInput
              style={[
                s.input,
                { borderColor: colors.border, color: colors.text },
              ]}
              placeholder="กรอกประเภทอื่นๆ..."
              placeholderTextColor={colors.subtext}
              value={customCategory}
              onChangeText={setCustomCategory}
            />
          )}

          <InputBox
            label="ราคา (บาท)"
            value={price}
            onChangeText={setPrice}
            numeric
            colors={colors}
          />
          <TextInput
            style={[
              s.input,
              {
                height: 70,
                borderColor: colors.border,
                color: colors.text,
                textAlignVertical: "top",
              },
            ]}
            placeholder="หมายเหตุ"
            placeholderTextColor={colors.subtext}
            multiline
            value={note}
            onChangeText={setNote}
          />

          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              marginTop: 10,
            }}
          >
            <Pressable
              style={s.resetBtn}
              onPress={() => {
                setPayer("company");
                setDeduct("withhold");
                setCategory("");
                setPrice("");
                setNote("");
              }}
            >
              <Text style={{ color: colors.text, fontWeight: "600" }}>
                รีเซ็ต
              </Text>
            </Pressable>
            <LinearGradient
              colors={["#FF7A00", "#C30092"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={s.addFuelBtn}
            >
              <TouchableOpacity onPress={handleAdd}>
                <Text style={{ color: "#fff", fontWeight: "700" }}>
                  {editingItem ? "บันทึกการแก้ไข" : "เพิ่มรายการ"}
                </Text>
              </TouchableOpacity>
            </LinearGradient>
          </View>
        </View>
      </View>
    </Modal>
  );
};

// ✅ Modal: เพิ่มรายการรถร่วม
const JointExpenseModal = ({
  visible,
  onClose,
  onAdd,
  colors,
  editingItem,
}) => {
  const [payer, setPayer] = useState("joint"); // joint | customer
  const [deduct, setDeduct] = useState("withhold"); // withhold | noWithhold
  const [category, setCategory] = useState("");
  const [customCategory, setCustomCategory] = useState("");
  const [price, setPrice] = useState("");

  const categories = [
    "ทางด่วน",
    "ค่าเที่ยว",
    "รับตู้",
    "เบี้ยเลี้ยงพิเศษ",
    "อื่นๆ",
  ];

  useEffect(() => {
    if (editingItem) {
      setPayer(editingItem.payer);
      setDeduct(editingItem.deduct);
      setCategory(editingItem.category);
      setPrice(editingItem.price.toString());
      if (editingItem.category && !categories.includes(editingItem.category)) {
        setCategory("อื่นๆ");
        setCustomCategory(editingItem.category);
      }
    } else {
      setPayer("joint");
      setDeduct("withhold");
      setCategory("");
      setCustomCategory("");
      setPrice("");
    }
  }, [editingItem]);

  const handleSubmit = () => {
    const finalCategory = category === "อื่นๆ" ? customCategory : category;
    if (!finalCategory || !price) {
      alert("กรุณากรอกข้อมูลให้ครบ");
      return;
    }

    const data = {
      id: editingItem ? editingItem.id : Date.now(),
      payer,
      deduct,
      category: finalCategory,
      price: parseFloat(price),
    };

    onAdd(data);
    onClose();
  };

  const resetForm = () => {
    setPayer("joint");
    setDeduct("withhold");
    setCategory("");
    setCustomCategory("");
    setPrice("");
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={s.modalOverlay}>
        <View style={[s.modalBox, { backgroundColor: colors.card }]}>
          {/* Header */}
          <View style={s.modalHeader}>
            <Text style={[s.modalTitle, { color: colors.text }]}>
              {editingItem ? "แก้ไขรายการรถร่วม" : "เพิ่มรายการรถร่วม"}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={22} color={colors.text} />
            </TouchableOpacity>
          </View>

          {/* ผู้จ่าย */}
          <View style={[s.radioGroup, { justifyContent: "space-evenly" }]}>
            <TouchableOpacity
              onPress={() => setPayer("joint")}
              style={s.radioOption}
            >
              <Ionicons
                name={
                  payer === "joint" ? "radio-button-on" : "radio-button-off"
                }
                color={colors.accent}
                size={18}
              />
              <Text style={{ color: colors.text }}>ค่าใช้จ่ายรถร่วม</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setPayer("customer")}
              style={s.radioOption}
            >
              <Ionicons
                name={
                  payer === "customer" ? "radio-button-on" : "radio-button-off"
                }
                color={colors.accent}
                size={18}
              />
              <Text style={{ color: colors.text }}>เรียกเก็บลูกค้า</Text>
            </TouchableOpacity>
          </View>

          {/* หัก / ไม่หัก */}
          <View style={[s.radioGroup, { justifyContent: "space-evenly" }]}>
            <TouchableOpacity
              onPress={() => setDeduct("withhold")}
              style={s.radioOption}
            >
              <Ionicons
                name={
                  deduct === "withhold" ? "radio-button-on" : "radio-button-off"
                }
                color={colors.accent}
                size={18}
              />
              <Text style={{ color: colors.text }}>หักจากสำรองจ่าย</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setDeduct("noWithhold")}
              style={s.radioOption}
            >
              <Ionicons
                name={
                  deduct === "noWithhold"
                    ? "radio-button-on"
                    : "radio-button-off"
                }
                color={colors.accent}
                size={18}
              />
              <Text style={{ color: colors.text }}>ไม่หักจากสำรองจ่าย</Text>
            </TouchableOpacity>
          </View>

          {/* ประเภทค่าใช้จ่าย */}
          <Text style={[s.inputLabel, { color: colors.subtext }]}>
            ค่าใช้จ่าย
          </Text>
          {categories.map((c) => (
            <TouchableOpacity
              key={c}
              onPress={() => setCategory(c)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginVertical: 3,
              }}
            >
              <Ionicons
                name={category === c ? "radio-button-on" : "radio-button-off"}
                size={16}
                color={colors.accent}
              />
              <Text style={{ color: colors.text, marginLeft: 6 }}>{c}</Text>
            </TouchableOpacity>
          ))}

          {category === "อื่นๆ" && (
            <TextInput
              style={[
                s.input,
                { borderColor: colors.border, color: colors.text },
              ]}
              placeholder="กรอกประเภทอื่นๆ..."
              placeholderTextColor={colors.subtext}
              value={customCategory}
              onChangeText={setCustomCategory}
            />
          )}

          {/* จำนวนเงิน */}
          <InputBox
            label="จำนวนเงิน (บาท)"
            value={price}
            onChangeText={setPrice}
            numeric
            colors={colors}
          />

          {/* ปุ่มล่าง */}
          <View
            style={{ flexDirection: "row", justifyContent: "space-between" }}
          >
            <Pressable style={s.resetBtn} onPress={resetForm}>
              <Text style={{ color: colors.text, fontWeight: "600" }}>
                รีเซ็ต
              </Text>
            </Pressable>

            <LinearGradient
              colors={["#FF7A00", "#C30092"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={s.addFuelBtn}
            >
              <TouchableOpacity onPress={handleSubmit}>
                <Text style={{ color: "#fff", fontWeight: "700" }}>
                  {editingItem ? "บันทึกการแก้ไข" : "เพิ่มรายการ"}
                </Text>
              </TouchableOpacity>
            </LinearGradient>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default function ExpenseScreen({ navigation }) {
  const { colors } = useTheme();
  const { customer } = useCustomer();
  const { pickups, points, pickupInfo } = usePickup();
  const { vehicles } = useVehicles();
  const { drivers } = useDriver();

  const {
    driverExpenseList,
    addDriverExpense,
    updateDriverExpense,
    removeDriverExpense,
  } = useDriverExpense();

  const [showDriverModal, setShowDriverModal] = useState(false);
  const [editingDriverExpense, setEditingDriverExpense] = useState(null);

  const {
    coDriverExpenseList,
    addCoDriverExpense,
    updateCoDriverExpense,
    removeCoDriverExpense,
  } = useCoDriverExpense();

  const [showCoDriverModal, setShowCoDriverModal] = useState(false);
  const [editingCoDriverExpense, setEditingCoDriverExpense] = useState(null);

  const { jobCode } = useJob(); // ✅ ดึงรหัสงานจาก Context (คงอยู่ตลอด)

  // ✅ เพิ่ม state สำหรับระบบรายการเชื้อเพลิง
  const { fuelList, addFuel, removeFuel } = useFuel();
  const [showFuelModal, setShowFuelModal] = useState(false);
  const [editingFuel, setEditingFuel] = useState(null);

  const addFuelItem = (item) => {
    addFuel(item);
    setEditingFuel(null);
    setShowFuelModal(false);
  };

  const removeFuelItem = (id) => {
    removeFuel(id);
  };

  const [fuel, setFuel] = useState({ expected: "", used: "", received: "" });
  const { finance, setFinance } = useFinance();

  const [oilReturn, setOilReturn] = useState({
    expected: "",
    volume: "",
    price: "",
    remain: "",
    used: "",
    driverOil: "",
    total: "",
  });

  // ✅ เก็บข้อมูลน้ำมันคืนของแต่ละคน
  const { returnOil, setReturnOil } = useReturnOil();

  const { expenseItems, addExpenseItem, updateExpenseItem, removeExpenseItem } =
    useExpenseItem();
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);

  const {
    jointExpenses,
    addJointExpense,
    updateJointExpense,
    removeJointExpense,
  } = useJointExpense();

  const [showJointModal, setShowJointModal] = useState(false);
  const [editingJointExpense, setEditingJointExpense] = useState(null);

  const startDate = (() => {
    const pickupDates = points
      ?.filter((p) => p.type === "ขึ้นสินค้า")
      ?.map((p) => pickupInfo[p.id]?.pickupDatetime)
      ?.filter(Boolean)
      ?.map((d) => new Date(d));
    if (!pickupDates?.length) return "-";
    const earliest = new Date(Math.min(...pickupDates.map((d) => d.getTime())));
    return earliest.toLocaleString();
  })();

  const endDate = (() => {
    const dropoffDates = points
      ?.filter((p) => p.type === "ลงสินค้า")
      ?.map((p) => pickupInfo[p.id]?.dropoffDatetime)
      ?.filter(Boolean)
      ?.map((d) => new Date(d));
    if (!dropoffDates?.length) return "-";
    const latest = new Date(Math.max(...dropoffDates.map((d) => d.getTime())));
    return latest.toLocaleString();
  })();

  const distance = customer?.distance || pickupInfo?.distance || "-";
  const fuelExpected =
    customer?.fuel || pickupInfo?.fuel || fuel.expected || "-";
  const fuelUsedValue =
    customer?.fuelUsed || pickupInfo?.fuelUsed || fuel.used || "-";
  const fuelReceivedValue =
    customer?.fuelReceive || pickupInfo?.fuelReceive || fuel.received || "-";
  const advanceValue =
    customer?.advance || pickupInfo?.advance || finance.advance || "-";

  const coDriver = customer?.coDrivers?.[0]?.driver || "";

  // ✅ ดึงข้อมูลน้ำมันจาก context ทุกหน้า (SelectVDC / Delivery / Expense)
  const fuelExpectedNum = Number(
    customer?.fuel || pickupInfo?.fuel || fuel.expected || 0
  );
  const fuelReceivedNum = Number(
    customer?.fuelReceive || pickupInfo?.fuelReceive || fuel.received || 0
  );
  const fuelUsedNum = Number(
    customer?.fuelUsed || pickupInfo?.fuelUsed || fuel.used || 0
  );

  // ✅ ราคาซื้อคืน (ตอนนี้ยังไม่มีข้อมูล ดึงค่า 0 ไปก่อน)
  const fuelPriceNum = Number(oilReturn.price || 0);

  // จำนวนคงเหลือ = ปริมาณน้ำมัน (ที่ได้รับ) - ที่ใช้ไป
  const fuelRemainNum = Math.max(fuelReceivedNum - fuelUsedNum, 0);

  // ✅ รวมข้อมูลไว้ใน object เดียว เพื่อให้ UI ใช้ง่ายและเชื่อมทุกหน้า
  const oilSummary = {
    expected: fuelExpectedNum.toString(),
    volume: fuelReceivedNum.toString(),
    price: fuelPriceNum.toString(),
    remain: fuelRemainNum.toString(),
    used: fuelUsedNum.toString(),
    driverOil: oilReturn.driverOil || "",
    total: oilReturn.total || "",
  };

  // ✅ ฟังก์ชันคำนวณสรุปการเงิน
  const calculateSummary = () => {
    const income = Number(finance.income || 0); // รายได้
    const advance = Number(finance.advance || 0); // เบิกล่วงหน้า

    // 🛢️ รวมยอดเชื้อเพลิง (ยอดเงิน)
    const totalOil = fuelList
      .filter((f) => f.fuelType === "oil")
      .reduce((sum, f) => sum + Number(f.total || 0), 0);
    const totalLPG = fuelList
      .filter((f) => f.fuelType === "lpg")
      .reduce((sum, f) => sum + Number(f.total || 0), 0);

    // ✅ [แก้ไข] เพิ่มการคำนวณปริมาณเชื้อเพลิง (ลิตร)
    const totalOilQty = fuelList
      .filter((f) => f.fuelType === "oil")
      .reduce((sum, f) => sum + Number(f.qty || 0), 0);
    const totalLPGQty = fuelList
      .filter((f) => f.fuelType === "lpg")
      .reduce((sum, f) => sum + Number(f.qty || 0), 0);

    // ✅ คนขับหลัก (รายได้ - รายหัก = ยอดสุทธิ)
    const driverIncome = driverExpenseList
      .filter((d) => d.driver === customer?.driver?.name && d.type === "รายได้")
      .reduce((sum, d) => sum + Number(d.amount || 0), 0);
    const driverDeduct = driverExpenseList
      .filter(
        (d) => d.driver === customer?.driver?.name && d.type === "หักเงิน"
      )
      .reduce((sum, d) => sum + Number(d.amount || 0), 0);
    const totalDriver = driverIncome - driverDeduct;

    // ✅ คนขับร่วม (รายได้ - รายหัก = ยอดสุทธิ)
    const coIncome = coDriverExpenseList
      .filter((d) => d.type === "รายได้")
      .reduce((sum, d) => sum + Number(d.amount || 0), 0);
    const coDeduct = coDriverExpenseList
      .filter((d) => d.type === "หักเงิน")
      .reduce((sum, d) => sum + Number(d.amount || 0), 0);
    const totalCoDriver = coIncome - coDeduct;

    // ✅ ค่าใช้จ่ายบริษัท + ลูกค้า
    const companyExpense = expenseItems
      .filter((e) => e.payer === "company")
      .reduce((sum, e) => sum + Number(e.price || 0), 0);
    const customerExpense = expenseItems
      .filter((e) => e.payer === "customer")
      .reduce((sum, e) => sum + Number(e.price || 0), 0);

    // ✅ คำนวณยอดเบิกที่ใช้ไป (Total Advance Used) ตามเงื่อนไข
    const totalAdvanceUsed =
      // 1. รวมยอดเชื้อเพลิงที่ "หักสำรองจ่าย"
      fuelList
        .filter((f) => f.chargeType === "withhold")
        .reduce((sum, f) => sum + Number(f.total || 0), 0) +
      // 2. รวมค่าใช้จ่ายบริษัทที่ "หักสำรองจ่าย"
      expenseItems
        .filter((e) => e.payer === "company" && e.deduct === "withhold")
        .reduce((sum, e) => sum + Number(e.price || 0), 0) +
      // 3. รวมค่าใช้จ่ายลูกค้าที่ "หักสำรองจ่าย"
      expenseItems
        .filter((e) => e.payer === "customer" && e.deduct === "withhold")
        .reduce((sum, e) => sum + Number(e.price || 0), 0);

    // ✅ คงเหลือ = เบิกล่วงหน้า - ยอดเบิกที่ใช้ไป
    const remaining = advance - totalAdvanceUsed;

    // ✅ รวมค่าใช้จ่ายทั้งหมด
    const totalExpense =
      totalOil + totalLPG + companyExpense + totalDriver + totalCoDriver;

    // ✅ กำไร/ขาดทุน = รายได้ - ค่าใช้จ่ายทั้งหมด
    const profit = income - totalExpense;

    return {
      income,
      advance,
      totalOil,
      totalLPG,
      totalOilQty, // ✅ [จุดที่แก้ไข] เพิ่มค่านี้ใน object ที่ return
      totalLPGQty, // ✅ [จุดที่แก้ไข] เพิ่มค่านี้ใน object ที่ return
      companyExpense,
      customerExpense,
      totalDriver,
      totalCoDriver,
      totalAdvanceUsed,
      remaining,
      totalExpense,
      profit,
    };
  };

  // ✅ เรียกคำนวณ
  const summary = calculateSummary();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <GradientHeader title="การเงิน" canGoBack navigation={navigation} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 16, paddingBottom: 140 }}
      >
        {/* ──────────────── 1. ข้อมูลงาน ──────────────── */}
        <View
          style={[
            s.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <SectionHeader
            icon="document-text-outline"
            title="ข้อมูลงาน"
            colors={colors}
          />

          <View style={s.rowBetween}>
            <TextInput
              style={[
                s.jobInput,
                { color: colors.text, borderColor: colors.border },
              ]}
              value={jobCode}
              editable={false}
            />

            <TouchableOpacity
              onPress={() => navigation.navigate("DeliverystatusScreen")}
              activeOpacity={0.9}
              style={s.gradientWrapper}
            >
              <LinearGradient
                colors={["#FF7A00", "#C30092"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={s.jobGradient}
              >
                <Ionicons name="car-outline" color="#fff" size={18} />
                <Text style={s.jobBtnText}>งานขนส่ง</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          <InfoRow
            label="Booking No."
            value={customer?.bookingNo || "-"}
            colors={colors}
          />
          <InfoRow
            label="ประเภทงาน"
            value={customer?.jobType || "-"}
            colors={colors}
          />
          <InfoRow
            label="ลูกค้า"
            value={customer?.company || "-"}
            colors={colors}
          />
          <InfoRow
            label="ทะเบียน"
            value={customer?.vehicle?.license || "-"}
            colors={colors}
          />
          <InfoRow
            label="คนขับหลัก"
            value={customer?.driver?.name || "-"}
            colors={colors}
          />
          {coDriver ? (
            <InfoRow label="คนขับร่วม" value={coDriver} colors={colors} />
          ) : null}
          <InfoRow label="วันเวลาเริ่ม" value={startDate} colors={colors} />
          <InfoRow label="วันเวลาสิ้นสุด" value={endDate} colors={colors} />

          <View style={{ marginTop: 8 }}>
            {points?.map((p, idx) => (
              <View key={idx} style={s.pointRow}>
                <View
                  style={[
                    s.colorDot,
                    {
                      backgroundColor:
                        p.type === "ขึ้นสินค้า" ? "green" : "red",
                    },
                  ]}
                />
                <Text style={[s.pointLabel, { color: colors.subtext }]}>
                  จุดที่ {idx + 1} {p.type}
                </Text>
                <Text
                  style={[s.pointName, { color: colors.text }]}
                  numberOfLines={1}
                >
                  {p.name || "-"}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* ──────────────── 2. ข้อมูลการเดินทาง ──────────────── */}
        <View
          style={[
            s.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <SectionHeader
            icon="map-outline"
            title="ข้อมูลการเดินทาง"
            colors={colors}
          />
          <InfoRow
            label="ระยะทาง (กม.)"
            value={`${distance} กม.`}
            colors={colors}
          />
          <InfoRow
            label="น้ำมันคาดการณ์"
            value={`${fuelExpected} ลิตร`}
            colors={colors}
          />
          <InfoRow
            label="น้ำมันใช้จริง"
            value={`${fuelUsedValue} ลิตร`}
            colors={colors}
          />
          <InfoRow
            label="น้ำมันที่ได้รับ"
            value={`${fuelReceivedValue} ลิตร`}
            colors={colors}
          />
          <InfoRow
            label="เงินแอดวานซ์"
            value={`${advanceValue} บาท`}
            colors={colors}
          />
        </View>

        {/* ──────────────── 3. รายการโปรด ──────────────── */}
        <View
          style={[
            s.formCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <SectionHeader
            icon="star-outline"
            title="รายการโปรด"
            colors={colors}
          />
          <InputBox
            label="เลือกรายการโปรด"
            value=""
            placeholder="เลือกรายการ..."
            colors={colors}
          />
          <GradientButton
            label="บันทึกรายการโปรด"
            style={{ marginBottom: 4 }}
          />
        </View>

        {/* ──────────────── 3.1 รายได้ / เบิกล่วงหน้า ──────────────── */}
        <View
          style={[
            s.formCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <SectionHeader
            icon="cash-outline"
            title="ข้อมูลรายได้"
            colors={colors}
          />
          <InputBox
            label="รายได้ค่าเที่ยว/ค่าขนส่ง"
            value={finance.income}
            onChangeText={(v) => setFinance({ ...finance, income: v })}
            numeric
            colors={colors}
          />
          <InputBox
            label="เบิกล่วงหน้า/สำรองจ่าย/เงินแอดวานซ์"
            value={finance.advance}
            onChangeText={(v) => setFinance({ ...finance, advance: v })}
            numeric
            colors={colors}
          />
        </View>

        {/* ──────────────── 3.1 รายการเชื้อเพลิง (อัปเกรดเต็มระบบ) ──────────────── */}
        <View
          style={[
            s.formCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          {/* 🔥 ส่วนหัว + ปุ่มบวกสีเดียวกับปุ่มอื่น */}
          <View style={[s.sectionHeader, { justifyContent: "space-between" }]}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Ionicons name="flame-outline" size={18} color={colors.text} />
              <Text
                style={[s.sectionTitle, { color: colors.text, marginLeft: 6 }]}
              >
                รายการเชื้อเพลิง
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => setShowFuelModal(true)}
              activeOpacity={0.8}
            >
              <Ionicons
                name="add-circle-outline" // ✅ เหมือนปุ่มอื่นในหน้า
                size={22}
                color={colors.accent} // ✅ ใช้สี accent เดียวกัน
              />
            </TouchableOpacity>
          </View>

          {/* 🔽 แสดงรายการเชื้อเพลิง */}
          {fuelList.length === 0 ? (
            <Text
              style={{
                color: colors.subtext,
                textAlign: "center",
                marginVertical: 12,
              }}
            >
              ยังไม่มีรายการเชื้อเพลิง
            </Text>
          ) : (
            fuelList.map((f, idx) => (
              <View
                key={f.id}
                style={[
                  s.fuelItem,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                {/* 🔹 ข้อมูลหลัก */}
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      s.fuelTitle,
                      {
                        color: colors.text,
                        fontWeight: "700",
                        marginBottom: 2,
                      },
                    ]}
                  >
                    {idx + 1}. {f.fuelType === "oil" ? "น้ำมัน" : "ก๊าซ LPG"}
                  </Text>
                  <Text style={[s.fuelDetail, { color: colors.subtext }]}>
                    {f.date}
                  </Text>
                  <Text
                    style={[
                      s.fuelDetail,
                      {
                        color: f.chargeType === "withhold" ? "red" : "green",
                        fontWeight: "600",
                      },
                    ]}
                  >
                    {f.chargeType === "withhold"
                      ? "หักสำรองจ่าย"
                      : "ไม่หักสำรองจ่าย"}
                  </Text>

                  <Text style={[s.fuelDetail, { color: colors.subtext }]}>
                    {f.qty} ลิตร × {f.price}฿/ลิตร
                  </Text>
                  <Text
                    style={[
                      s.fuelTotal,
                      {
                        color: f.chargeType === "withhold" ? "red" : "green",
                        fontWeight: "700",
                        marginTop: 4,
                      },
                    ]}
                  >
                    รวม {f.total} บาท
                  </Text>
                </View>

                {/* 🔹 ปุ่มแก้ไข / ลบ */}
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <TouchableOpacity
                    onPress={() => {
                      setEditingFuel(f); // ✅ เก็บ item ที่จะถูกแก้
                      setShowFuelModal(true); // ✅ เปิด modal เดิม
                    }}
                  >
                    <Ionicons
                      name="pencil-outline"
                      size={20}
                      color={colors.accent}
                    />
                  </TouchableOpacity>

                  <TouchableOpacity onPress={() => removeFuelItem(f.id)}>
                    <Ionicons name="trash-outline" size={20} color="red" />
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>

        {/* ──────────────── 3.2 รายการคนขับ ──────────────── */}
        {/* ✅ กล่อง: รายการคนขับหลัก */}
        <View
          style={[
            s.driverCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={s.driverRow}>
            <View
              style={{ flexDirection: "row", alignItems: "center", flex: 1 }}
            >
              <Ionicons name="person-outline" size={18} color={colors.text} />
              <Text
                style={[
                  s.driverLabel,
                  { color: colors.text, marginLeft: 6, fontWeight: "600" },
                ]}
              >
                รายการคนขับหลัก :
              </Text>
              <Text
                style={[
                  s.driverName,
                  { color: colors.accent, flexShrink: 1, fontWeight: "700" },
                ]}
              >
                {customer?.driver?.name || "-"}
              </Text>
            </View>

            {/* ปุ่มบวก */}
            <TouchableOpacity
              onPress={() => setShowDriverModal(true)}
              activeOpacity={0.8}
            >
              <Ionicons
                name="add-circle-outline"
                size={22}
                color={colors.accent}
              />
            </TouchableOpacity>
          </View>
          {/* 🔥 รายการคนขับหลัก */}
          <View style={{ marginTop: 10 }}>
            {driverExpenseList.filter(
              (e) => e.driver === customer?.driver?.name
            ).length === 0 ? (
              <Text
                style={{
                  color: colors.subtext,
                  textAlign: "center",
                  marginVertical: 12,
                  fontSize: 13,
                }}
              >
                ยังไม่มีรายการคนขับหลัก
              </Text>
            ) : (
              driverExpenseList
                .filter((e) => e.driver === customer?.driver?.name)
                .map((item, idx) => (
                  <View
                    key={item.id}
                    style={[
                      s.fuelItem,
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.border,
                        marginTop: 2, // ✅ เพิ่มระยะห่างแต่ละรายการ
                      },
                    ]}
                  >
                    {/* 🔹 ข้อมูลรายการ */}
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[
                          s.fuelTitle,
                          {
                            color: item.type === "รายได้" ? "green" : "red",
                            fontWeight: "700",
                            marginBottom: 2,
                          },
                        ]}
                      >
                        {idx + 1}. [{item.type}] {item.category}
                      </Text>

                      <Text style={[s.fuelDetail, { color: colors.subtext }]}>
                        คนขับ: {item.driver || "-"}
                      </Text>

                      <Text
                        style={[
                          s.fuelDetail,
                          {
                            color: item.type === "รายได้" ? "green" : "red",
                            fontWeight: "700",
                          },
                        ]}
                      >
                        จำนวนเงิน: {item.amount} บาท
                      </Text>
                    </View>

                    {/* 🔹 ปุ่มแก้ไข / ลบ */}
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 12,
                      }}
                    >
                      <TouchableOpacity
                        onPress={() => {
                          setShowDriverModal(true);
                          setEditingDriverExpense(item);
                        }}
                      >
                        <Ionicons
                          name="pencil-outline"
                          size={20}
                          color={colors.accent}
                        />
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={() => removeDriverExpense(item.id)}
                      >
                        <Ionicons name="trash-outline" size={20} color="red" />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))
            )}
          </View>
        </View>

        {/* ✅ กล่อง: รายการคนขับร่วม */}
        {customer?.coDrivers?.length > 0 && (
          <View
            style={[
              s.driverCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={s.driverRow}>
              <View
                style={{ flexDirection: "row", alignItems: "center", flex: 1 }}
              >
                <Ionicons name="people-outline" size={18} color={colors.text} />
                <Text
                  style={[
                    s.driverLabel,
                    { color: colors.text, marginLeft: 6, fontWeight: "600" },
                  ]}
                >
                  รายการคนขับร่วม :
                </Text>
                <Text
                  style={[
                    s.driverName,
                    { color: colors.accent, flexShrink: 1, fontWeight: "700" },
                  ]}
                >
                  {customer.coDrivers[0]?.driver || "-"}
                </Text>
              </View>

              {/* ปุ่มบวก */}
              <TouchableOpacity
                onPress={() => setShowCoDriverModal(true)}
                activeOpacity={0.8}
              >
                <Ionicons
                  name="add-circle-outline"
                  size={22}
                  color={colors.accent}
                />
              </TouchableOpacity>
            </View>

            {/* 🔥 รายการคนขับร่วม */}
            <View style={{ marginTop: 10 }}>
              {coDriverExpenseList.filter(
                (e) => e.driver === customer.coDrivers[0]?.driver
              ).length === 0 ? (
                <Text
                  style={{
                    color: colors.subtext,
                    textAlign: "center",
                    marginVertical: 12,
                    fontSize: 13,
                  }}
                >
                  ยังไม่มีรายการคนขับร่วม
                </Text>
              ) : (
                coDriverExpenseList
                  .filter((e) => e.driver === customer.coDrivers[0]?.driver)
                  .map((item, idx) => (
                    <View
                      key={item.id}
                      style={[
                        s.fuelItem,
                        {
                          backgroundColor: colors.card,
                          borderColor: colors.border,
                          marginTop: 2,
                        },
                      ]}
                    >
                      <View style={{ flex: 1 }}>
                        <Text
                          style={[
                            s.fuelTitle,
                            {
                              color: item.type === "รายได้" ? "green" : "red",
                              fontWeight: "700",
                              marginBottom: 2,
                            },
                          ]}
                        >
                          {idx + 1}. [{item.type}] {item.category}
                        </Text>

                        <Text style={[s.fuelDetail, { color: colors.subtext }]}>
                          คนขับ: {item.driver || "-"}
                        </Text>

                        <Text
                          style={[
                            s.fuelDetail,
                            {
                              color: item.type === "รายได้" ? "green" : "red",
                              fontWeight: "700",
                            },
                          ]}
                        >
                          จำนวนเงิน: {item.amount} บาท
                        </Text>
                      </View>

                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          gap: 12,
                        }}
                      >
                        <TouchableOpacity
                          onPress={() => {
                            setShowCoDriverModal(true);
                            setEditingCoDriverExpense(item);
                          }}
                        >
                          <Ionicons
                            name="pencil-outline"
                            size={20}
                            color={colors.accent}
                          />
                        </TouchableOpacity>

                        <TouchableOpacity
                          onPress={() => removeCoDriverExpense(item.id)}
                        >
                          <Ionicons
                            name="trash-outline"
                            size={20}
                            color="red"
                          />
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))
              )}
            </View>
          </View>
        )}

        {/* ──────────────── 3.3 รับ / ซื้อคืน - จ่ายเพิ่ม น้ำมัน ──────────────── */}
        <View
          style={[
            s.formCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <SectionHeader
            icon="water-outline"
            title="รับ / ซื้อคืน - จ่ายเพิ่ม น้ำมัน"
            colors={colors}
          />

          {/* ✅ แสดงแบบ InfoRow เพราะข้อมูลมาจากหลายหน้าและเชื่อมกัน */}
          <InfoRow
            label="ปริมาณที่คาดการณ์ (ลิตร)"
            value={`${oilSummary.expected} ลิตร`}
            colors={colors}
          />
          <InfoRow
            label="ปริมาณน้ำมัน (ลิตร)"
            value={`${oilSummary.volume} ลิตร`}
            colors={colors}
          />
          <View style={s.infoRow}>
            <Text style={[s.infoLabel, { color: colors.subtext }]}>
              ราคาซื้อคืน (บาท/ลิตร)
            </Text>
            <Text
              style={[
                s.infoValue,
                {
                  color:
                    Number(oilSummary.price) === 0
                      ? "green" // 💚 สีเขียวเมื่อเป็น 0
                      : colors.text,
                  fontWeight: "600",
                },
              ]}
            >
              {`${oilSummary.price || 0} บาท`}
            </Text>
          </View>
          <InfoRow
            label="ที่ใช้ไป"
            value={`${oilSummary.used} ลิตร`}
            colors={colors}
          />
          <InfoRow
            label="จำนวนคงเหลือ"
            value={`${oilSummary.remain} ลิตร`}
            colors={colors}
          />

          {/* ──────────────── 💧 รับซื้อน้ำมันคืน ──────────────── */}
          <View style={{ marginTop: 10 }}>
            {/* ✅ กล่อง: คนขับหลัก */}
            <View
              style={[
                s.returnOilBox,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View style={s.returnHeaderRow}>
                <Ionicons name="person-outline" size={18} color={colors.text} />
                <Text style={[s.returnTitle, { color: colors.text }]}>
                  รับซื้อน้ำมันคืน คนขับหลัก :
                </Text>
                <Text
                  style={[s.returnDriverName, { color: colors.text }]}
                  numberOfLines={1}
                >
                  {customer?.driver?.name || "-"}
                </Text>
              </View>

              <View style={s.returnInputGroup}>
                <InputBox
                  label="น้ำมัน (ลิตร)"
                  value={returnOil.mainDriver.liter}
                  onChangeText={(v) => {
                    const num = Number(v) || 0;
                    const coValue = Number(returnOil.coDriver.liter) || 0;

                    if (num > fuelRemainNum) {
                      alert("ปริมาณน้ำมันคืนเกินจำนวนคงเหลือ!");
                      return;
                    }
                    if (num + coValue > fuelRemainNum) {
                      alert("รวมทั้งหมดเกินจำนวนคงเหลือ!");
                      return;
                    }

                    setReturnOil({
                      ...returnOil,
                      mainDriver: { ...returnOil.mainDriver, liter: v },
                    });
                  }}
                  numeric
                  colors={colors}
                />

                <View style={[s.infoRow, { marginTop: 4 }]}>
                  <Text style={[s.infoLabel, { color: colors.subtext }]}>
                    ยอดจ่ายเพิ่ม (บาท)
                  </Text>
                  <Text
                    style={[s.infoValue, { color: "green", fontWeight: "700" }]}
                  >{`${returnOil.mainDriver.total || 0} บาท`}</Text>
                </View>
              </View>
            </View>

            {/* ✅ กล่อง: คนขับร่วม */}
            {customer?.coDrivers?.length > 0 && (
              <View
                style={[
                  s.returnOilBox,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <View style={s.returnHeaderRow}>
                  <Ionicons
                    name="people-outline"
                    size={18}
                    color={colors.text}
                  />
                  <Text style={[s.returnTitle, { color: colors.text }]}>
                    รับซื้อน้ำมันคืน คนขับร่วม :
                  </Text>
                  <Text
                    style={[s.returnDriverName, { color: colors.text }]}
                    numberOfLines={1}
                  >
                    {customer.coDrivers[0]?.driver || "-"}
                  </Text>
                </View>

                <View style={s.returnInputGroup}>
                  <InputBox
                    label="น้ำมัน (ลิตร)"
                    value={returnOil.coDriver.liter}
                    onChangeText={(v) => {
                      const num = Number(v) || 0;
                      const mainValue = Number(returnOil.mainDriver.liter) || 0;

                      if (num > fuelRemainNum) {
                        alert("ปริมาณน้ำมันคืนเกินจำนวนคงเหลือ!");
                        return;
                      }
                      if (num + mainValue > fuelRemainNum) {
                        alert("รวมทั้งหมดเกินจำนวนคงเหลือ!");
                        return;
                      }

                      setReturnOil({
                        ...returnOil,
                        coDriver: { ...returnOil.coDriver, liter: v },
                      });
                    }}
                    numeric
                    colors={colors}
                  />

                  <View style={[s.infoRow, { marginTop: 4 }]}>
                    <Text style={[s.infoLabel, { color: colors.subtext }]}>
                      ยอดจ่ายเพิ่ม (บาท)
                    </Text>
                    <Text
                      style={[
                        s.infoValue,
                        { color: "green", fontWeight: "700" },
                      ]}
                    >{`${returnOil.coDriver.total || 0} บาท`}</Text>
                  </View>
                </View>
              </View>
            )}
          </View>
        </View>

        {/* ──────────────── 3.4 รายการค่าใช้จ่าย ──────────────── */}
        <View
          style={[
            s.formCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={[s.sectionHeader, { justifyContent: "space-between" }]}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Ionicons name="receipt-outline" size={18} color={colors.text} />
              <Text
                style={[s.sectionTitle, { color: colors.text, marginLeft: 6 }]}
              >
                รายการค่าใช้จ่าย
              </Text>
            </View>
            <TouchableOpacity onPress={() => setShowExpenseModal(true)}>
              <Ionicons
                name="add-circle-outline"
                size={22}
                color={colors.accent}
              />
            </TouchableOpacity>
          </View>

          {expenseItems.length === 0 ? (
            <Text
              style={{
                color: colors.subtext,
                textAlign: "center",
                marginVertical: 12,
              }}
            >
              ยังไม่มีรายการค่าใช้จ่าย
            </Text>
          ) : (
            expenseItems.map((item, idx) => {
              // 🎨 สีแยกตามประเภทผู้จ่าย
              const payerColor =
                item.payer === "company" ? "#C30092" : "#FF7A00"; // 💜 บริษัท / 🧡 ลูกค้า
              const chargeColor = item.deduct === "withhold" ? "red" : "green"; // ❤️💚 หัก / ไม่หัก

              return (
                <View
                  key={item.id}
                  style={[
                    s.fuelItem,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                      marginTop: 4,
                    },
                  ]}
                >
                  {/* 🔹 ข้อมูลรายการ */}
                  <View style={{ flex: 1 }}>
                    {/* บรรทัดที่ 1: หมวดค่าใช้จ่าย + ปุ่มแก้/ลบ */}
                    <View
                      style={{
                        flexDirection: "row",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: 2,
                      }}
                    >
                      <Text
                        style={{
                          color: colors.text,
                          fontWeight: "700",
                          fontSize: 14,
                        }}
                      >
                        {idx + 1}. {item.category}
                      </Text>

                      <View style={{ flexDirection: "row", gap: 10 }}>
                        <TouchableOpacity
                          onPress={() => {
                            setEditingExpense(item);
                            setShowExpenseModal(true);
                          }}
                        >
                          <Ionicons
                            name="pencil-outline"
                            size={20}
                            color={colors.accent}
                          />
                        </TouchableOpacity>

                        <TouchableOpacity
                          onPress={() => removeExpenseItem(item.id)}
                        >
                          <Ionicons
                            name="trash-outline"
                            size={20}
                            color="red"
                          />
                        </TouchableOpacity>
                      </View>
                    </View>

                    {/* บรรทัดที่ 2: ประเภทผู้จ่าย */}
                    <Text
                      style={{
                        color: payerColor,
                        fontSize: 13,
                        fontWeight: "600",
                        marginBottom: 2,
                      }}
                    >
                      {item.payer === "company"
                        ? "ค่าใช้จ่ายบริษัท"
                        : "เรียกเก็บลูกค้า"}
                    </Text>

                    {/* บรรทัดที่ 3: หักหรือไม่หัก */}
                    <Text
                      style={{
                        color: chargeColor,
                        fontSize: 13,
                        fontWeight: "600",
                        marginBottom: 2,
                      }}
                    >
                      {item.deduct === "withhold"
                        ? "หักจากสำรองจ่าย"
                        : "ไม่หักจากสำรองจ่าย"}
                    </Text>

                    {/* บรรทัดที่ 4: ราคา */}
                    <Text
                      style={{
                        color: chargeColor,
                        fontWeight: "700",
                        fontSize: 13,
                      }}
                    >
                      {item.price} บาท
                    </Text>
                  </View>
                </View>
              );
            })
          )}
        </View>

        {/* ──────────────── 3.5 รายการรถร่วม ──────────────── */}
        <View
          style={[
            s.formCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={[s.sectionHeader, { justifyContent: "space-between" }]}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Ionicons name="bus-outline" size={18} color={colors.text} />
              <Text
                style={[s.sectionTitle, { color: colors.text, marginLeft: 6 }]}
              >
                รายการรถร่วม
              </Text>
            </View>
            <TouchableOpacity onPress={() => setShowJointModal(true)}>
              <Ionicons
                name="add-circle-outline"
                size={22}
                color={colors.accent}
              />
            </TouchableOpacity>
          </View>

          {jointExpenses.length === 0 ? (
            <Text
              style={{
                color: colors.subtext,
                textAlign: "center",
                marginVertical: 12,
              }}
            >
              ยังไม่มีรายการรถร่วม
            </Text>
          ) : (
            jointExpenses.map((item, idx) => {
              const payerColor = item.payer === "joint" ? "#C30092" : "#FF7A00";
              const chargeColor = item.deduct === "withhold" ? "red" : "green";

              return (
                <View
                  key={item.id}
                  style={[
                    s.fuelItem,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <View
                      style={{
                        flexDirection: "row",
                        justifyContent: "space-between",
                      }}
                    >
                      <Text style={{ color: colors.text, fontWeight: "700" }}>
                        {idx + 1}. {item.category}
                      </Text>
                      <View style={{ flexDirection: "row", gap: 8 }}>
                        <TouchableOpacity
                          onPress={() => {
                            setEditingJointExpense(item);
                            setShowJointModal(true);
                          }}
                        >
                          <Ionicons
                            name="pencil-outline"
                            size={20}
                            color={colors.accent}
                          />
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => removeJointExpense(item.id)}
                        >
                          <Ionicons
                            name="trash-outline"
                            size={20}
                            color="red"
                          />
                        </TouchableOpacity>
                      </View>
                    </View>
                    <Text style={{ color: payerColor, fontWeight: "600" }}>
                      {item.payer === "joint"
                        ? "ค่าใช้จ่ายรถร่วม"
                        : "เรียกเก็บลูกค้า"}
                    </Text>
                    <Text style={{ color: chargeColor, fontWeight: "600" }}>
                      {item.deduct === "withhold"
                        ? "หักจากสำรองจ่าย"
                        : "ไม่หักจากสำรองจ่าย"}
                    </Text>
                    <Text style={{ color: chargeColor, fontWeight: "700" }}>
                      {item.price} บาท
                    </Text>
                  </View>
                </View>
              );
            })
          )}
        </View>

        {/* ──────────────── 4. สรุปการเงิน (พร้อมเส้นคั่นแบบภาพ) ──────────────── */}
        <View
          style={[
            s.card,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderWidth: 1,
            },
          ]}
        >
          <Text
            style={{
              textAlign: "center",
              fontWeight: "800",
              fontSize: 16,
              marginBottom: 10,
              color: colors.text,
            }}
          >
            สรุปการเงิน
          </Text>

          {/* หมวด: กำไร/รายได้ */}
          <View style={s.rowBetween}>
            <Text style={[s.summaryLabel, { color: colors.text }]}>
              กำไร/ขาดทุน
            </Text>
            <Text
              style={[
                s.summaryValue,
                {
                  color:
                    summary?.profit > 0
                      ? "green"
                      : summary?.profit < 0
                      ? "red"
                      : colors.text,
                  fontWeight: "700",
                },
              ]}
            >
              {summary?.profit < 0
                ? `-${Math.abs(summary.profit).toLocaleString()} บาท`
                : `${summary?.profit?.toLocaleString() || 0} บาท`}
            </Text>
          </View>

          <View style={s.rowBetween}>
            <Text style={[s.summaryLabel, { color: colors.text }]}>รายได้</Text>
            <Text style={[s.summaryValue, { color: "#3300ff" }]}>
              {summary?.income?.toLocaleString() || 0} บาท
            </Text>
          </View>

          <View style={s.divider} />

          {/* หมวด: เบิก-คงเหลือ */}
          <View style={s.rowBetween}>
            <Text style={[s.summaryLabel, { color: colors.text }]}>
              เบิกล่วงหน้า/สำรองจ่าย/เงินแอดวานซ์
            </Text>
            <Text style={[s.summaryValue, { color: "#3300ff" }]}>
              {summary?.advance?.toLocaleString() || 0} บาท
            </Text>
          </View>
          <View style={s.rowBetween}>
            <Text style={[s.summaryLabel, { color: colors.text }]}>
              ยอดเบิกล่วงหน้า/สำรองจ่าย
            </Text>
            <Text style={[s.summaryValue, { color: "#888" }]}>
              {summary?.totalAdvanceUsed?.toLocaleString() || 0} บาท
            </Text>
          </View>
          <View style={s.rowBetween}>
            <Text style={[s.summaryLabel, { color: colors.text }]}>
              คงเหลือ
            </Text>
            <Text style={[s.summaryValue, { color: "green" }]}>
              {summary?.remaining?.toLocaleString() || 0} บาท
            </Text>
          </View>

          <View style={s.divider} />

          {/* หมวด: เรียกเก็บลูกค้า */}
          <View style={s.rowBetween}>
            <Text style={[s.summaryLabel, { color: colors.text }]}>
              ค่าใช้จ่ายเรียกเก็บลูกค้า
            </Text>
            <Text style={[s.summaryValue, { color: "#ff9900" }]}>
              {summary?.customerExpense?.toLocaleString() || 0} บาท
            </Text>
          </View>

          <View style={s.dividerBold} />

          {/* หมวด: ค่าใช้จ่ายย่อย */}
          <Text
            style={{
              fontWeight: "700",
              fontSize: 15,
              marginTop: 8,
              marginBottom: 6,
              color: colors.text,
            }}
          >
            ค่าใช้จ่าย
          </Text>

          <View style={s.expenseRow}>
            <Text style={[s.expenseLabel, { color: colors.text }]}>น้ำมัน</Text>
            <Text style={[s.expenseValue, { color: colors.subtext }]}>
              {summary?.totalOilQty?.toLocaleString() || 0} ลิตร
            </Text>
            <Text style={[s.expenseValue, { color: colors.text }]}>
              {summary?.totalOil?.toLocaleString() || 0} บาท
            </Text>
          </View>

          <View style={s.expenseRow}>
            <Text style={[s.expenseLabel, { color: colors.text }]}>
              ก๊าซ LPG
            </Text>
            <Text style={[s.expenseValue, { color: colors.subtext }]}>
              {summary?.totalLPGQty?.toLocaleString() || 0} ลิตร
            </Text>
            <Text style={[s.expenseValue, { color: colors.text }]}>
              {summary?.totalLPG?.toLocaleString() || 0} บาท
            </Text>
          </View>

          <View style={s.expenseRow}>
            <Text style={[s.expenseLabel, { color: colors.text }]}>
              ค่าใช้จ่ายบริษัท
            </Text>
            <Text style={[s.expenseValue, { color: colors.text }]}>
              {summary?.companyExpense?.toLocaleString() || 0} บาท
            </Text>
          </View>

          <View style={s.expenseRow}>
            <Text style={[s.expenseLabel, { color: colors.text }]}>
              ค่าใช้จ่ายรถร่วม
            </Text>
            <Text style={[s.expenseValue, { color: colors.text }]}>0 บาท</Text>
          </View>

          {/* คนขับหลัก */}
          <View style={s.expenseRow}>
            <Text style={[s.expenseLabel, { color: colors.text }]}>
              คนขับหลัก
            </Text>
            <Text style={[s.expenseValue, { color: colors.text }]}>
              {customer?.driver?.name || "-"}
            </Text>
            <Text style={[s.expenseValue, { color: colors.text }]}>
              {summary?.totalDriver?.toLocaleString() || 0} บาท
            </Text>
          </View>

          {/* คนขับร่วม */}
          {customer?.coDrivers?.length > 0 && customer.coDrivers[0]?.driver ? (
            <View style={s.expenseRow}>
              <Text style={[s.expenseLabel, { color: colors.text }]}>
                คนขับร่วม
              </Text>
              <Text style={[s.expenseValue, { color: colors.text }]}>
                {customer.coDrivers[0]?.driver}
              </Text>
              <Text style={[s.expenseValue, { color: colors.text }]}>
                {summary?.totalCoDriver?.toLocaleString() || 0} บาท
              </Text>
            </View>
          ) : null}

          <View style={s.dividerBold} />

          {/* รวมทั้งหมด */}
          <View style={s.rowBetween}>
            <Text
              style={[
                s.summaryLabel,
                { color: colors.text, fontWeight: "700" },
              ]}
            >
              รวมค่าใช้จ่ายทั้งหมด
            </Text>
            <Text style={[s.summaryValue, { color: "red", fontWeight: "700" }]}>
              {summary?.totalExpense?.toLocaleString() || 0} บาท
            </Text>
          </View>
        </View>

        <GradientButton
          label="บันทึก"
          style={{ marginTop: 16, marginBottom: 40 }}
        />
      </ScrollView>
      {/* 🔥 Modal เพิ่มรายการเชื้อเพลิง */}
      {showFuelModal && (
        <FuelModal
          visible={showFuelModal}
          onClose={() => {
            setShowFuelModal(false);
            setEditingFuel(null);
          }}
          onAdd={addFuelItem}
          colors={colors}
          editingItem={editingFuel} // ✅ ส่ง prop ไปให้ modal
        />
      )}
      {/* 🔥 Modal เพิ่มรายการรายได้/รายหักคนขับ */}
      {showDriverModal && (
        <DriverExpenseModal
          visible={showDriverModal}
          onClose={() => {
            setShowDriverModal(false);
            setEditingDriverExpense(null);
          }}
          onAdd={(data) => {
            if (editingDriverExpense) {
              // ถ้าเป็นการแก้ไข
              updateDriverExpense(data);
              setEditingDriverExpense(null);
            } else {
              addDriverExpense(data);
            }
            setShowDriverModal(false);
          }}
          driverName={customer?.driver?.name}
          colors={colors}
          editingItem={editingDriverExpense}
        />
      )}
      {showCoDriverModal && (
        <DriverExpenseModal
          visible={showCoDriverModal}
          onClose={() => {
            setShowCoDriverModal(false);
            setEditingCoDriverExpense(null);
          }}
          onAdd={(data) => {
            if (editingCoDriverExpense) {
              updateCoDriverExpense(data);
              setEditingCoDriverExpense(null);
            } else {
              addCoDriverExpense(data);
            }
            setShowCoDriverModal(false);
          }}
          driverName={customer.coDrivers[0]?.driver}
          colors={colors}
          editingItem={editingCoDriverExpense}
        />
      )}
      {showExpenseModal && (
        <ExpenseModal
          visible={showExpenseModal}
          onClose={() => {
            setShowExpenseModal(false);
            setEditingExpense(null);
          }}
          onAdd={(data) => {
            if (editingExpense) {
              updateExpenseItem(data);
              setEditingExpense(null);
            } else {
              addExpenseItem(data);
            }
            setShowExpenseModal(false);
          }}
          colors={colors}
          editingItem={editingExpense}
        />
      )}
      {showJointModal && (
        <JointExpenseModal
          visible={showJointModal}
          onClose={() => {
            setShowJointModal(false);
            setEditingJointExpense(null);
          }}
          onAdd={(data) => {
            if (editingJointExpense) {
              updateJointExpense(data);
              setEditingJointExpense(null);
            } else {
              addJointExpense(data);
            }
            setShowJointModal(false);
          }}
          colors={colors}
          editingItem={editingJointExpense}
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 16 },
  formCard: { borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 16 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 15, fontWeight: "700", marginLeft: 6 },

  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
  infoLabel: { fontSize: 13 },
  infoValue: { fontSize: 13, fontWeight: "600" },

  inputLabel: { fontSize: 13, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    fontSize: 13,
  },

  addBtn: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 10,
    gap: 8,
  },
  addText: { fontWeight: "600", fontSize: 14 },

  jobInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    padding: 8,
    marginRight: 10,
    fontWeight: "600",
  },
  gradientWrapper: { borderRadius: 10, overflow: "hidden" },
  jobGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  jobBtnText: { color: "#fff", fontWeight: "700", marginLeft: 6, fontSize: 14 },

  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },

  pointRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginVertical: 4,
  },
  colorDot: { width: 10, height: 10, borderRadius: 5, marginRight: 6 },
  pointLabel: { fontSize: 13, marginRight: 8, flex: 1 },
  pointName: {
    fontSize: 13,
    fontWeight: "600",
    textAlign: "right",
    flexShrink: 1,
  },

  summaryLabel: {
    fontSize: 14,
    flex: 1,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: "600",
    textAlign: "right",
    minWidth: 80,
  },

  expenseRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  expenseLabel: {
    flex: 1,
    fontSize: 13,
  },
  expenseValue: {
    fontSize: 13,
    minWidth: 60,
    textAlign: "right",
  },
  divider: {
    borderBottomWidth: 1,
    borderColor: "#ddd",
    marginVertical: 6,
  },
  dividerBold: {
    borderBottomWidth: 1.5,
    borderColor: "#999",
    marginVertical: 8,
  },
  driverBox: {
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 10,
    borderColor: "#ccc",
  },
  driverCard: {
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  driverRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  driverLabel: {
    fontSize: 14,
    marginBottom: 6,
  },
  driverName: {
    fontSize: 14,
    marginLeft: 4,
  },
  returnOilBox: {
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  returnHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
    flexWrap: "wrap",
  },
  returnTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginLeft: 6,
  },
  returnDriverName: {
    fontSize: 14,
    fontWeight: "700",
    marginLeft: 4,
    flexShrink: 1,
  },
  returnInputGroup: {
    marginTop: 4,
    paddingLeft: 4,
    paddingRight: 4,
  },
  fuelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderColor: "#333",
    paddingVertical: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  modalBox: {
    width: "95%",
    borderRadius: 12,
    padding: 16,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  modalTitle: { fontSize: 16, fontWeight: "700" },
  radioGroup: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginVertical: 6,
  },
  radioOption: { flexDirection: "row", alignItems: "center", gap: 6 },
  radioLabel: { fontSize: 13 },
  resetBtn: {
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  addFuelBtn: {
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 24,
  },
  fuelItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  fuelTitle: { fontSize: 14 },
  fuelDetail: { fontSize: 12 },
  fuelTotal: { fontSize: 13 },
});
