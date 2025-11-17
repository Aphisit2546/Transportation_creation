import React, { createContext, useContext, useState } from "react";

const FuelContext = createContext();

export const FuelProvider = ({ children }) => {
  const [fuelList, setFuelList] = useState([]);

  const addFuel = (item) => {
    setFuelList((prev) => {
      const existing = prev.find((f) => f.id === item.id);
      if (existing) {
        return prev.map((f) => (f.id === item.id ? item : f));
      }
      return [...prev, item];
    });
  };

  const removeFuel = (id) => {
    setFuelList((prev) => prev.filter((f) => f.id !== id));
  };

  const clearFuel = () => setFuelList([]);

  return (
    <FuelContext.Provider value={{ fuelList, addFuel, removeFuel, clearFuel }}>
      {children}
    </FuelContext.Provider>
  );
};

export const useFuel = () => useContext(FuelContext);
