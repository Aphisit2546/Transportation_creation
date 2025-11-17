import React, { createContext, useContext, useState } from "react";

const DriverExpenseContext = createContext();

export const DriverExpenseProvider = ({ children }) => {
  const [driverExpenseList, setDriverExpenseList] = useState([]);

  // ➕ เพิ่มข้อมูลใหม่
  const addDriverExpense = (item) => {
    setDriverExpenseList((prev) => [...prev, { ...item, id: Date.now() }]);
  };

  // ✏️ แก้ไขข้อมูล
  const updateDriverExpense = (item) => {
    setDriverExpenseList((prev) =>
      prev.map((e) => (e.id === item.id ? item : e))
    );
  };

  // 🗑️ ลบข้อมูล
  const removeDriverExpense = (id) => {
    setDriverExpenseList((prev) => prev.filter((e) => e.id !== id));
  };

  // 🔄 ล้างข้อมูลทั้งหมด
  const clearDriverExpense = () => setDriverExpenseList([]);

  return (
    <DriverExpenseContext.Provider
      value={{
        driverExpenseList,
        addDriverExpense,
        updateDriverExpense,
        removeDriverExpense, // ✅ อย่าลืมใส่ใน value
        clearDriverExpense,
      }}
    >
      {children}
    </DriverExpenseContext.Provider>
  );
};

export const useDriverExpense = () => useContext(DriverExpenseContext);
