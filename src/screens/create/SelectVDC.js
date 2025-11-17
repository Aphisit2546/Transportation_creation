import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Image,
} from "react-native";
import GradientHeader from "../../components/GradientHeader";
import GradientButton from "../../components/GradientButton";
import { Field } from "../../components/Field";
import { useTheme } from "../../theme/ThemeContext";
import { Ionicons } from "@expo/vector-icons";

import { LinearGradient } from "expo-linear-gradient";

// ✅ ดึง Context
import { useCustomer } from "../../context/CustomerContext";
import { useVehicles } from "../../context/VehicleContext";
import { useDriver } from "../../context/DriverContext";

export default function SelectVDC({ navigation }) {
  const { colors, dark } = useTheme();
  const isLight = !dark;

  // ✅ preload จาก context
  const { customer, updateCustomer } = useCustomer();
  const { drivers, addDriver } = useDriver();
  const { vehicles, addVehicle } = useVehicles();

  // ✅ state preload (ค่าจาก context)
  const [selectedCompanyCar, setSelectedCompanyCar] = useState("");
  const [selectedTypeCar, setSelectedTypeCar] = useState("");
  const [selectedCar, setSelectedCar] = useState("");
  const [selectedCarImage, setSelectedCarImage] = useState("");
  const [selectedCompanyDriver, setSelectedCompanyDriver] = useState("");
  const [selectedDriver, setSelectedDriver] = useState("");
  const [coDrivers, setCoDrivers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [jobType, setJobType] = useState("");
  const [booking, setBooking] = useState("");
  const [stk, setStk] = useState("");
  const [noteDriver, setNoteDriver] = useState("");
  const [distance, setDistance] = useState("");
  const [fuel, setFuel] = useState("");
  const [advance, setAdvance] = useState("");
  const [fuelReceive, setFuelReceive] = useState("");
  const [fuelPrice, setFuelPrice] = useState("");
  const [fuelUsed, setFuelUsed] = useState(""); // ✅ เพิ่มเพื่อรองรับน้ำมันใช้จริง

  const totalFuel =
    (parseFloat(fuelReceive) || 0) * (parseFloat(fuelPrice) || 0);

  // ✅ sync context → state ทุกครั้งที่ customer เปลี่ยน
  useEffect(() => {
    if (customer) {
      setSelectedCompanyCar(customer?.vehicle?.company || "");
      setSelectedTypeCar(customer?.vehicle?.type || "");
      setSelectedCar(customer?.vehicle?.license || "");
      setSelectedCarImage(customer?.vehicle?.image || "");
      setSelectedCompanyDriver(customer?.driver?.company || "");
      setSelectedDriver(customer?.driver?.name || "");
      setCoDrivers(customer?.coDrivers || []);
      setSelectedCustomer(customer?.company || "");
      setJobType(customer?.jobType || "");
      setBooking(customer?.bookingNo || "");
      setStk(customer?.stockCode || "");
      setNoteDriver(customer?.noteForDriver || "");
      setDistance(customer?.distance?.toString() || "");
      setFuel(customer?.fuel?.toString() || "");
      setAdvance(customer?.advance?.toString() || "");
      setFuelReceive(customer?.fuelReceive?.toString() || "");
      setFuelPrice(customer?.fuelPrice?.toString() || "");
      setFuelUsed(customer?.fuelUsed?.toString() || "");
    }
  }, [customer]);

  // modal
  const [modalVisible, setModalVisible] = useState(false);
  const [modalOptions, setModalOptions] = useState([]);
  const [modalSetter, setModalSetter] = useState(() => () => {});

  // toggle states (exclusive)
  const [carToggle, setCarToggle] = useState("ว่างงาน");
  const [driverToggle, setDriverToggle] = useState("ว่างงาน");

  const openModal = (options, setter) => {
    setModalOptions(options);
    setModalSetter(() => setter);
    setModalVisible(true);
  };

  // ➕ เพิ่มคนขับร่วม (สูงสุด 1 คน)
  const addCoDriver = () => {
    if (coDrivers.length >= 1) {
      alert("เพิ่มคนขับร่วมได้สูงสุด 1 คน");
      return;
    }
    setCoDrivers([...coDrivers, { company: "", driver: "" }]);
  };

  const removeCoDriver = (idx) => {
    const copy = [...coDrivers];
    copy.splice(idx, 1);
    setCoDrivers(copy);
  };

  // dummy lists
  const dummyCompanies = [
    "บริษัทบัลยงก์ จำกัด",
    "บริษัทวิมลวรรณ จำกัด",
    "บริษัทอธิฐาน จำกัด",
  ];
  const dummyCarTypes = [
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
      {
        name: "รถจักรยานยนต์ไฟฟ้า",
        image: require("../../../assets/vehicles/motorcycles/electric-motorcycle.png"),
      },
      {
        name: "รถจักรยานยนต์น้ำมัน",
        image: require("../../../assets/vehicles/motorcycles/motorcycle-oil.png"),
      },
    ],
    รถยนต์: [
      {
        name: "รถเก๋ง",
        image: require("../../../assets/vehicles/cars/Sedan.png"),
      },
    ],
    "รถกระบะ 4 ล้อ": [
      {
        name: "แบบไม่มีหลังคา",
        image: require("../../../assets/vehicles/trucks/4-wheel/4-wheel-truck-without-roof.png"),
      },
      {
        name: "แบบคอกเตี้ย",
        image: require("../../../assets/vehicles/trucks/4-wheel/4-wheel-low-bed-truck.png"),
      },
      {
        name: "แบบจัมโบ้",
        image: require("../../../assets/vehicles/trucks/4-wheel/4-wheel-jumbo-truck.png"),
      },
      {
        name: "แบบตู้ทึบ",
        image: require("../../../assets/vehicles/trucks/4-wheel/4-wheel-closed-box-truck.png"),
      },
      {
        name: "แบบควบคุมอุณหภูมิ",
        image: require("../../../assets/vehicles/trucks/4-wheel/4-wheel-temperature-controlled-truck.png"),
      },
      {
        name: "แบบดัมพ์",
        image: require("../../../assets/vehicles/trucks/4-wheel/4-wheel-dump-truck.png"),
      },
      {
        name: "แบบคอก",
        image: require("../../../assets/vehicles/trucks/4-wheel/4-wheel-truck-with-a-cage.png"),
      },
    ],
    "รถบรรทุก 6 ล้อ": [
      {
        name: "แบบเสริมข้าง",
        image: require("../../../assets/vehicles/trucks/6-wheel/6-wheel-truck-with-side-reinforcement.png"),
      },
      {
        name: "แบบควบคุมอุณหภูมิ",
        image: require("../../../assets/vehicles/trucks/6-wheel/6-wheel-temperature-controlled-truck.png"),
      },
      {
        name: "แบบดัมพ์",
        image: require("../../../assets/vehicles/trucks/6-wheel/6-wheel-dump-truck.png"),
      },
      {
        name: "แบบพื้นเรียบ",
        image: require("../../../assets/vehicles/trucks/6-wheel/6-wheel-flatbed-truck.png"),
      },
      {
        name: "แบบคอก",
        image: require("../../../assets/vehicles/trucks/6-wheel/6-wheel-truck-with-a-cage.png"),
      },
      {
        name: "แบบตู้ทึบ",
        image: require("../../../assets/vehicles/trucks/6-wheel/6-wheel-closed-box-truck.png"),
      },
    ],
    "รถบรรทุก 10 ล้อ": [
      {
        name: "แบบดัมพ์",
        image: require("../../../assets/vehicles/trucks/10-wheel/10-wheel-dump-truck.png"),
      },
      {
        name: "แบบเสริมข้าง",
        image: require("../../../assets/vehicles/trucks/10-wheel/10-wheel-truck-with-side-reinforcements.png"),
      },
      {
        name: "แบบตู้ทึบ",
        image: require("../../../assets/vehicles/trucks/10-wheel/10-wheel-closed-box-truck.png"),
      },
      {
        name: "แบบพื้นเรียบ",
        image: require("../../../assets/vehicles/trucks/10-wheel/10-wheel-flatbed-truck.png"),
      },
      {
        name: "แบบควบคุมอุณหภูมิ",
        image: require("../../../assets/vehicles/trucks/10-wheel/10-wheel-temperature-controlled-truck.png"),
      },
      {
        name: "แบบคอก",
        image: require("../../../assets/vehicles/trucks/10-wheel/10-wheel-truck-with-a-cage.png"),
      },
    ],
    "รถบรรทุก 12 ล้อ": [
      {
        name: "แบบดัมพ์",
        image: require("../../../assets/vehicles/trucks/12-wheel/12-wheel-dump-truck.png"),
      },
      {
        name: "แบบควบคุมอุณหภูมิ",
        image: require("../../../assets/vehicles/trucks/12-wheel/12-wheel-temperature-controlled-truck.png"),
      },
      {
        name: "แบบคอก",
        image: require("../../../assets/vehicles/trucks/12-wheel/12-wheel-truck-with-a-cage.png"),
      },
      {
        name: "แบบตู้ทึบ",
        image: require("../../../assets/vehicles/trucks/12-wheel/12-wheel-closed-box-truck.png"),
      },
      {
        name: "แบบพื้นเรียบ",
        image: require("../../../assets/vehicles/trucks/12-wheel/12-wheel-flatbed-truck.png"),
      },
    ],
    "รถบรรทุก 18 ล้อ": [
      {
        name: "แบบดัมพ์",
        image: require("../../../assets/vehicles/trucks/18-wheel/18-wheel-dump-truck.png"),
      },
      {
        name: "แบบพ่วงพื้นเรียบ",
        image: require("../../../assets/vehicles/trucks/18-wheel/18-wheel-flatbed-trailer.png"),
      },
      {
        name: "ตู้ควบคุมอุณหภูมิ 20 ฟุต",
        image: require("../../../assets/vehicles/trucks/18-wheel/18-wheel-20ft-temperature-controlled.png"),
      },
      {
        name: "แบบพ่วง",
        image: require("../../../assets/vehicles/trucks/18-wheel/18-wheel-trailer.png"),
      },
      {
        name: "แบบดัมพ์ (alt)",
        image: require("../../../assets/vehicles/trucks/18-wheel/18-wheel-dump-truck-alt.png"),
      },
      {
        name: "คอนเทนเนอร์ 20 ฟุต",
        image: require("../../../assets/vehicles/trucks/18-wheel/18-wheel-20ft-container.png"),
      },
      {
        name: "ตู้ควบคุมอุณหภูมิ 40 ฟุต",
        image: require("../../../assets/vehicles/trucks/18-wheel/18-wheel-40ft-temperature-controlled.png"),
      },
      {
        name: "คอนเทนเนอร์ 40 ฟุต",
        image: require("../../../assets/vehicles/trucks/18-wheel/18-wheel-40ft-container.png"),
      },
    ],
    "รถบรรทุก 22 ล้อ": [
      {
        name: "คอนเทนเนอร์ 40 ฟุต",
        image: require("../../../assets/vehicles/trucks/22-wheel/22-wheel-40ft-container.png"),
      },
      {
        name: "แบบพ่วง",
        image: require("../../../assets/vehicles/trucks/22-wheel/22-wheel-trailer.png"),
      },
      {
        name: "แบบปูนผง",
        image: require("../../../assets/vehicles/trucks/22-wheel/22-wheel-cement-powder.png"),
      },
      {
        name: "คอนเทนเนอร์ 20 ฟุต",
        image: require("../../../assets/vehicles/trucks/22-wheel/22-wheel-20ft-container.png"),
      },
      {
        name: "คอนเทนเนอร์เปิดข้าง",
        image: require("../../../assets/vehicles/trucks/22-wheel/22-wheel-open-side-container.png"),
      },
      {
        name: "แบบหางสาลี่",
        image: require("../../../assets/vehicles/trucks/22-wheel/22-wheel-long-tail.png"),
      },
      {
        name: "แบบดัมพ์",
        image: require("../../../assets/vehicles/trucks/22-wheel/22-wheel-dump-truck.png"),
      },
      {
        name: "แบบพื้นเรียบ",
        image: require("../../../assets/vehicles/trucks/22-wheel/22-wheel-flatbed-truck.png"),
      },
      {
        name: "แบบดัมพ์ (alt)",
        image: require("../../../assets/vehicles/trucks/22-wheel/22-wheel-dump-truck-alt.png"),
      },
      {
        name: "แบบพ่วงพื้นเรียบ",
        image: require("../../../assets/vehicles/trucks/22-wheel/22-wheel-flatbed-trailer.png"),
      },
    ],
    หัวลาก: [
      {
        name: "หัวลาก 6 ล้อ",
        image: require("../../../assets/vehicles/tractors/6-wheel-tractor.png"),
      },
      {
        name: "หัวลาก 10 ล้อ",
        image: require("../../../assets/vehicles/tractors/10-wheel-tractor.png"),
      },
    ],
    หางพ่วง: [
      {
        name: "2 เพลา",
        image: require("../../../assets/vehicles/trailers/2-axle-trailer.png"),
      },
      {
        name: "3 เพลา พื้นเรียบ",
        image: require("../../../assets/vehicles/trailers/3-axle-flatbed-trailer.png"),
      },
      {
        name: "3 เพลา",
        image: require("../../../assets/vehicles/trailers/3-axle-trailer.png"),
      },
      {
        name: "3 เพลา ผ้าใบ",
        image: require("../../../assets/vehicles/trailers/3-axle-trailer-with-canvas.png"),
      },
      {
        name: "2 เพลา พื้นเรียบ",
        image: require("../../../assets/vehicles/trailers/2-axle-flatbed-trailer.png"),
      },
      {
        name: "2 เพลา คอก",
        image: require("../../../assets/vehicles/trailers/2-axle-trailer-with-cage.png"),
      },
      {
        name: "2 เพลา คอนเทนเนอร์",
        image: require("../../../assets/vehicles/trailers/2-axle-container-trailer.png"),
      },
      {
        name: "กึ่งพ่วงพื้นเรียบ",
        image: require("../../../assets/vehicles/trailers/Flatbed-semi-trailer.png"),
      },
      {
        name: "2 เพลา พื้นเรียบ (alt)",
        image: require("../../../assets/vehicles/trailers/2-axle-flatbed-trailer-alt.png"),
      },
      {
        name: "3 เพลา พื้นเรียบ (alt)",
        image: require("../../../assets/vehicles/trailers/3-axle-flatbed-trailer-alt.png"),
      },
      {
        name: "3 เพลา คอนเทนเนอร์",
        image: require("../../../assets/vehicles/trailers/3-axle-container-trailer.png"),
      },
      {
        name: "3 เพลา คอก",
        image: require("../../../assets/vehicles/trailers/3-axle-trailer-with-cage.png"),
      },
    ],
    รถเครน: [
      {
        name: "เครนตีนตะขาบ",
        image: require("../../../assets/vehicles/cranes/crawler-crane.png"),
      },
      {
        name: "6 ล้อ ติดเครน",
        image: require("../../../assets/vehicles/cranes/6-wheel-truck-crane.png"),
      },
      {
        name: "10 ล้อ ติดเครน",
        image: require("../../../assets/vehicles/cranes/10-wheel-truck-crane.png"),
      },
      {
        name: "12 ล้อ ติดเครน",
        image: require("../../../assets/vehicles/cranes/12-wheel-truck-crane.png"),
      },
      {
        name: "เครน 4 ล้อ",
        image: require("../../../assets/vehicles/cranes/4-wheel-crane.png"),
      },
    ],
    รถตู้: [
      {
        name: "6-10 ที่นั่ง",
        image: require("../../../assets/vehicles/vans/van-6-10-seats.png"),
      },
      {
        name: "11-13 ที่นั่ง",
        image: require("../../../assets/vehicles/vans/van-11-13-seats.png"),
      },
    ],
    รถมินิบัส: [
      {
        name: "4 ล้อ",
        image: require("../../../assets/vehicles/minibuses/4-wheel-minibus.png"),
      },
      {
        name: "6 ล้อ",
        image: require("../../../assets/vehicles/minibuses/6-wheel-minibus.png"),
      },
    ],
    "รถบัส 6 ล้อ": [
      {
        name: "ไม่ปรับอากาศ",
        image: require("../../../assets/vehicles/buses/6-wheel-non-air-bus.png"),
      },
      {
        name: "สองชั้น",
        image: require("../../../assets/vehicles/buses/6-wheel-double-bus.png"),
      },
      {
        name: "ปรับอากาศ",
        image: require("../../../assets/vehicles/buses/6-wheel-air-bus.png"),
      },
    ],
    "รถบัส 8 ล้อ": [
      {
        name: "ไม่ปรับอากาศ",
        image: require("../../../assets/vehicles/buses/8-wheel-non-air-bus.png"),
      },
      {
        name: "สองชั้น",
        image: require("../../../assets/vehicles/buses/8-wheel-double-bus.png"),
      },
      {
        name: "ปรับอากาศ",
        image: require("../../../assets/vehicles/buses/8-wheel-air-bus.png"),
      },
    ],
  };

  const carregistration = vehicles?.map((v) => v.license || `รถ-${v.id}`) || [];
  const dummyCustomers = ["ลูกค้า X", "ลูกค้า Y", "ลูกค้า Z"];

  // 🆕 รวมคนขับจาก context
  const driverOptions =
    drivers?.map(
      (d) => d.fullname || d.name || d.nickname || `คนขับ ${d.id}`
    ) || [];

  // ✅ บันทึกข้อมูลกลับไปที่ Context
  const handleConfirm = () => {
    updateCustomer({
      company: selectedCustomer,
      jobType,
      bookingNo: booking,
      stockCode: stk,
      noteForDriver: noteDriver,
      distance: Number(distance) || 0,
      fuel: Number(fuel) || 0,
      fuelUsed: Number(fuelUsed) || 0,
      advance: Number(advance) || 0,
      fuelReceive: Number(fuelReceive) || 0,
      fuelPrice: Number(fuelPrice) || 0,
      vehicle: {
        company: selectedCompanyCar,
        type: selectedTypeCar,
        license: selectedCar,
        image: selectedCarImage,
      },
      driver: {
        company: selectedCompanyDriver,
        name: selectedDriver,
      },
      coDrivers,
    });

    navigation.navigate("Examine");
  };

  return (
    <>
      <GradientHeader title="เลือกรถ / คนขับ / ลูกค้า" canGoBack />
      <ScrollView
        contentContainerStyle={{
          padding: 16,
          paddingBottom: 50,
          backgroundColor: isLight ? "#fff" : colors.background,
          flexGrow: 1,
        }}
      >
        {/* 1. เลือกรถ */}
        <View style={s.section}>
          <Text style={[s.sectionTitle, { color: colors.text }]}>
            1. เลือกรถ
          </Text>

          <SelectBox
            label="บริษัทรถ"
            value={selectedCompanyCar}
            options={dummyCompanies}
            setter={setSelectedCompanyCar}
            openModal={openModal}
            colors={colors}
          />
          <SelectBox
            label="ประเภทรถ"
            value={selectedTypeCar}
            options={dummyCarTypes}
            setter={setSelectedTypeCar}
            openModal={openModal}
            colors={colors}
          />

          {/* 🔥 แสดงรายการรถตามประเภทที่เลือก */}
          {selectedTypeCar && carOptionsMap[selectedTypeCar] && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{
                marginTop: 4,
                justifyContent: "center",
                flexGrow: 1,
              }}
            >
              {carOptionsMap[selectedTypeCar].map((car, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={[
                    s.carBox,
                    {
                      borderColor:
                        selectedCarImage === car.name
                          ? colors.accent
                          : colors.border,
                      backgroundColor:
                        selectedCarImage === car.name
                          ? colors.accent + "20"
                          : "transparent",
                    },
                  ]}
                  onPress={() => setSelectedCarImage(car.name)}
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

          <View style={s.row}>
            <ToggleBtn
              text="รถที่ว่างงาน"
              active={carToggle === "ว่างงาน"}
              onPress={() => setCarToggle("ว่างงาน")}
              colors={colors}
            />
            <ToggleBtn
              text="รถทั้งหมด"
              active={carToggle === "ทั้งหมด"}
              onPress={() => setCarToggle("ทั้งหมด")}
              colors={colors}
            />
          </View>

          {/* ✅ หากไม่มีรถในระบบ */}
          {vehicles.length === 0 ? (
            <View
              style={{
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 10,
                padding: 14,
                alignItems: "center",
                justifyContent: "center",
                marginTop: 10,
                backgroundColor: colors.card,
              }}
            >
              <Ionicons
                name="car-outline"
                size={38}
                color={colors.subtext}
                style={{ marginBottom: 6 }}
              />
              <Text
                style={{
                  color: colors.subtext,
                  fontSize: 15,
                  textAlign: "center",
                }}
              >
                ยังไม่มีรถในระบบ{"\n"}โปรดสร้างข้อมูลรถ
              </Text>
            </View>
          ) : (
            <SelectBox
              label="เลือกรถ"
              value={selectedCar}
              options={carregistration}
              setter={setSelectedCar}
              openModal={openModal}
              colors={colors}
            />
          )}
        </View>

        {/* 2. เลือกคนขับ */}
        <View style={s.section}>
          <Text style={[s.sectionTitle, { color: colors.text }]}>
            2. เลือกคนขับ
          </Text>
          <Text style={[s.subTitle, { color: colors.text }]}>คนขับ (หลัก)</Text>

          <SelectBox
            label="บริษัทคนขับ"
            value={selectedCompanyDriver}
            options={dummyCompanies}
            setter={setSelectedCompanyDriver}
            openModal={openModal}
            colors={colors}
          />

          <View style={s.row}>
            <ToggleBtn
              text="คนที่ว่างงาน"
              active={driverToggle === "ว่างงาน"}
              onPress={() => setDriverToggle("ว่างงาน")}
              colors={colors}
            />
            <ToggleBtn
              text="คนทั้งหมด"
              active={driverToggle === "ทั้งหมด"}
              onPress={() => setDriverToggle("ทั้งหมด")}
              colors={colors}
            />
          </View>

          {/* ✅ หากยังไม่มีข้อมูลคนขับในระบบ */}
          {drivers.length === 0 ? (
            <View
              style={{
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 10,
                padding: 14,
                alignItems: "center",
                justifyContent: "center",
                marginTop: 10,
                backgroundColor: colors.card,
              }}
            >
              <Ionicons
                name="person-outline"
                size={38}
                color={colors.subtext}
                style={{ marginBottom: 6 }}
              />
              <Text
                style={{
                  color: colors.subtext,
                  fontSize: 15,
                  textAlign: "center",
                }}
              >
                ยังไม่มีคนขับในระบบ{"\n"}โปรดสร้างข้อมูลคนขับ
              </Text>
            </View>
          ) : (
            <SelectBox
              label="เลือกคนขับ"
              value={selectedDriver}
              options={driverOptions}
              setter={setSelectedDriver}
              openModal={openModal}
              colors={colors}
            />
          )}

          {/* co-driver loop */}
          {coDrivers.map((c, idx) => (
            <View key={idx} style={s.coDriverBox}>
              <View style={s.rowBetween}>
                <Text style={[s.subTitle, { color: colors.text }]}>
                  คนขับ (ร่วม) {idx + 1}
                </Text>
                <TouchableOpacity
                  style={s.deleteBtn}
                  onPress={() => removeCoDriver(idx)}
                >
                  <Ionicons name="trash" size={18} color="#fff" />
                </TouchableOpacity>
              </View>

              <SelectBox
                label="บริษัทคนขับ"
                value={c.company}
                options={dummyCompanies}
                setter={(v) => {
                  const copy = [...coDrivers];
                  copy[idx] = { ...copy[idx], company: v };
                  setCoDrivers(copy);
                }}
                openModal={openModal}
                colors={colors}
              />

              {/* ✅ คนขับร่วม: แสดงข้อความถ้าไม่มีข้อมูล */}
              {drivers.length === 0 ? (
                <View
                  style={{
                    borderWidth: 1,
                    borderColor: colors.border,
                    borderRadius: 10,
                    padding: 12,
                    alignItems: "center",
                    justifyContent: "center",
                    marginTop: 10,
                    backgroundColor: colors.card,
                  }}
                >
                  <Ionicons
                    name="person-outline"
                    size={30}
                    color={colors.subtext}
                    style={{ marginBottom: 4 }}
                  />
                  <Text
                    style={{
                      color: colors.subtext,
                      fontSize: 14,
                      textAlign: "center",
                    }}
                  >
                    ยังไม่มีคนขับในระบบ{"\n"}โปรดสร้างข้อมูลคนขับ
                  </Text>
                </View>
              ) : (
                <SelectBox
                  label="เลือกคนขับ"
                  value={c.driver}
                  options={driverOptions}
                  setter={(v) => {
                    const copy = [...coDrivers];
                    copy[idx] = { ...copy[idx], driver: v };
                    setCoDrivers(copy);
                  }}
                  openModal={openModal}
                  colors={colors}
                />
              )}
            </View>
          ))}

          <TouchableOpacity
            style={[s.addBtn, { backgroundColor: colors.accent }]}
            onPress={addCoDriver}
          >
            <Ionicons name="add" size={18} color="#fff" />
            <Text style={{ color: "#fff", marginLeft: 6 }}>เพิ่มคนขับร่วม</Text>
          </TouchableOpacity>
        </View>

        {/* 3. เลือกลูกค้า */}
        <View style={s.section}>
          <Text style={[s.sectionTitle, { color: colors.text }]}>
            3. เลือกลูกค้า
          </Text>
          <SelectBox
            label="เลือกลูกค้า"
            value={selectedCustomer}
            options={["ลูกค้า X", "ลูกค้า Y", "ลูกค้า Z"]}
            setter={setSelectedCustomer}
            openModal={openModal}
            colors={colors}
          />
        </View>

        {/* 4. หมายเหตุ */}
        <View style={s.section}>
          <Text style={[s.sectionTitle, { color: colors.text }]}>
            4. หมายเหตุ / เหตุผล
          </Text>

          {/* 🔹 เลือกประเภทงาน */}
          <SelectBox
            label="ประเภทงาน"
            value={jobType}
            options={[
              "ขนส่งภายในประเทศ",
              "ขนส่งระหว่างจังหวัด",
              "ขนส่งระหว่างประเทศ",
            ]}
            setter={setJobType}
            openModal={openModal}
            colors={colors}
          />

          <Field
            label="Booking No./ชื่องาน"
            value={booking}
            onChangeText={setBooking}
          />
          <Field label="รหัสสต๊อก" value={stk} onChangeText={setStk} />
          <Field
            label="หมายเหตุถึงคนขับ"
            value={noteDriver}
            onChangeText={setNoteDriver}
          />

          <Text style={[s.subTitle, { color: colors.text, marginTop: 16 }]}>
            หมายเหตุเฉพาะ
          </Text>
          <Field
            label="ระยะทาง (กม.)"
            value={distance}
            onChangeText={setDistance}
            keyboardType="numeric"
          />
          <Field
            label="น้ำมัน (ลิตร)"
            value={fuel}
            onChangeText={setFuel}
            keyboardType="numeric"
          />
          <Field
            label="เงินแอดวานซ์ (บาท)"
            value={advance}
            onChangeText={setAdvance}
            keyboardType="numeric"
          />

          <Text style={[s.subTitle, { color: colors.text, marginTop: 16 }]}>
            หมายเหตุเชื้อเพลิงที่ได้รับ
          </Text>
          <Field
            label="น้ำมันที่ได้รับ (ลิตร)"
            value={fuelReceive}
            onChangeText={setFuelReceive}
            keyboardType="numeric"
          />
          <Field
            label="ราคาน้ำมัน (บาท/ลิตร)"
            value={fuelPrice}
            onChangeText={setFuelPrice}
            keyboardType="numeric"
          />

          <View pointerEvents="none">
            <Field
              label="รวม (บาท)"
              value={totalFuel.toFixed(2)}
              editable={false}
            />
          </View>
        </View>

        <GradientButton label="ตรวจสอบ" onPress={handleConfirm} />
      </ScrollView>

      {/* modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={s.modalOverlay}>
          <View style={[s.modalBox, { backgroundColor: colors.card }]}>
            <ScrollView>
              {modalOptions.map((opt, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={s.optionItem}
                  onPress={() => {
                    modalSetter(opt);
                    setModalVisible(false);
                  }}
                >
                  <Text style={{ color: colors.text, fontSize: 16 }}>
                    {opt}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

function SelectBox({ label, value, options, setter, openModal, colors }) {
  return (
    <TouchableOpacity
      style={[s.select, { borderColor: colors.border }]}
      onPress={() => openModal(options, setter)}
    >
      <Text style={[s.label, { color: colors.subtext }]}>{label}</Text>
      <View style={s.selectRow}>
        <Text
          style={{
            color: value ? colors.text : colors.subtext,
            fontSize: 15,
            fontWeight: "500",
          }}
        >
          {value || "เลือก"}
        </Text>
        <Ionicons name="chevron-down" size={18} color={colors.subtext} />
      </View>
    </TouchableOpacity>
  );
}

function ToggleBtn({ text, active, onPress, colors }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        s.toggleBtn,
        {
          backgroundColor: active ? colors.accent : "transparent",
          borderWidth: 1,
          borderColor: active ? colors.accent : colors.border,
        },
      ]}
    >
      <Text
        style={{ color: active ? "#ffffffff" : colors.text, fontWeight: "500" }}
      >
        {text}
      </Text>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  section: {
    marginBottom: 24,
    borderBottomWidth: 1,
    borderColor: "#e0e0e0",
    paddingBottom: 16,
  },
  sectionTitle: { fontSize: 16, fontWeight: "700", marginBottom: 12 },
  select: { borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 12 },
  selectRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: { fontSize: 13, marginBottom: 4 },
  row: { flexDirection: "row", marginVertical: 8 },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  toggleBtn: {
    flex: 1,
    padding: 10,
    marginHorizontal: 4,
    borderRadius: 8,
    alignItems: "center",
  },
  addBtn: {
    marginTop: 12,
    flexDirection: "row",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  deleteBtn: { backgroundColor: "#ff4444", padding: 6, borderRadius: 6 },
  subTitle: { fontWeight: "600", fontSize: 15, marginBottom: 8, marginTop: 12 },
  coDriverBox: { marginTop: 16 },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalBox: { width: "80%", maxHeight: "70%", borderRadius: 12, padding: 16 },
  optionItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: "#333",
  },
  carBox: {
    width: 130,
    height: 140,
    borderRadius: 10,
    marginRight: 12,
    alignItems: "center",
    justifyContent: "center",
    padding: 8,
    backgroundColor: "#f9f9f9",
    borderWidth: 1,
    borderColor: "#ddd",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
});
