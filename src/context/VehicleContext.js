import React, { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { genId } from "../utils/genId";

const VehicleContext = createContext();

export const VehicleProvider = ({ children }) => {
  const [vehicles, setVehicles] = useState([]);

  // โหลดข้อมูลจาก AsyncStorage
  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem("vehicles");
        if (stored) setVehicles(JSON.parse(stored));
      } catch (e) {
        console.log("❌ โหลดข้อมูล vehicles ล้มเหลว:", e);
      }
    })();
  }, []);

  // บันทึกทุกครั้งที่เปลี่ยน
  useEffect(() => {
    AsyncStorage.setItem("vehicles", JSON.stringify(vehicles));
  }, [vehicles]);

  const addVehicle = (vehicle) => {
    const newVehicle = { id: genId(), ...vehicle };
    setVehicles((prev) => [...prev, newVehicle]);
  };

  const updateVehicle = (vehicle) =>
    setVehicles((prev) =>
      prev.map((v) => (v.id === vehicle.id ? { ...v, ...vehicle } : v))
    );

  const removeVehicle = (id) =>
    setVehicles((prev) => prev.filter((v) => v.id !== id));

  return (
    <VehicleContext.Provider
      value={{ vehicles, addVehicle, updateVehicle, removeVehicle }}
    >
      {children}
    </VehicleContext.Provider>
  );
};

export const useVehicles = () => useContext(VehicleContext);
