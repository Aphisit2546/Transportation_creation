import React, { createContext, useContext, useState } from "react";

const FinanceContext = createContext();

export const FinanceProvider = ({ children }) => {
  // เก็บเฉพาะตอนแอปเปิด (ไม่บันทึก AsyncStorage)
  const [finance, setFinance] = useState({
    income: "",
    advance: "",
  });

  return (
    <FinanceContext.Provider value={{ finance, setFinance }}>
      {children}
    </FinanceContext.Provider>
  );
};

export const useFinance = () => useContext(FinanceContext);
