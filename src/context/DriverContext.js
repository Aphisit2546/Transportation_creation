import React, { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { genId } from "../utils/genId";

const DriverContext = createContext();

export const DriverProvider = ({ children }) => {
  const [drivers, setDrivers] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem("drivers");
        if (stored) setDrivers(JSON.parse(stored));
      } catch (e) {
        console.log("❌ โหลดข้อมูล drivers ล้มเหลว:", e);
      }
    })();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem("drivers", JSON.stringify(drivers));
  }, [drivers]);

  const addDriver = (driver) => {
    const newDriver = { id: genId(), ...driver };
    setDrivers((prev) => [...prev, newDriver]);
  };

  const updateDriver = (driver) =>
    setDrivers((prev) =>
      prev.map((d) => (d.id === driver.id ? { ...d, ...driver } : d))
    );

  const removeDriver = (id) =>
    setDrivers((prev) => prev.filter((d) => d.id !== id));

  return (
    <DriverContext.Provider
      value={{ drivers, addDriver, updateDriver, removeDriver }}
    >
      {children}
    </DriverContext.Provider>
  );
};

export const useDriver = () => useContext(DriverContext);
