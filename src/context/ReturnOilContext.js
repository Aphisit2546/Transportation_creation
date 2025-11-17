// src/context/ReturnOilContext.js
import React, { createContext, useContext, useState } from "react";

const ReturnOilContext = createContext();

export const ReturnOilProvider = ({ children }) => {
  // เก็บเฉพาะในหน่วยความจำ ไม่บันทึกลงเครื่อง
  const [returnOil, setReturnOil] = useState({
    mainDriver: { liter: "", total: 0 },
    coDriver: { liter: "", total: 0 },
  });

  return (
    <ReturnOilContext.Provider value={{ returnOil, setReturnOil }}>
      {children}
    </ReturnOilContext.Provider>
  );
};

export const useReturnOil = () => useContext(ReturnOilContext);
