import React, { createContext, useContext, useState } from "react";

const JointExpenseContext = createContext();

export const JointExpenseProvider = ({ children }) => {
  const [jointExpenses, setJointExpenses] = useState([]);

  const addJointExpense = (item) => setJointExpenses((prev) => [...prev, item]);
  const updateJointExpense = (item) =>
    setJointExpenses((prev) =>
      prev.map((x) => (x.id === item.id ? { ...x, ...item } : x))
    );
  const removeJointExpense = (id) =>
    setJointExpenses((prev) => prev.filter((x) => x.id !== id));

  return (
    <JointExpenseContext.Provider
      value={{ jointExpenses, addJointExpense, updateJointExpense, removeJointExpense }}
    >
      {children}
    </JointExpenseContext.Provider>
  );
};

export const useJointExpense = () => useContext(JointExpenseContext);
