import React, { createContext, useContext, useState } from "react";

const CoDriverExpenseContext = createContext();

export const CoDriverExpenseProvider = ({ children }) => {
  const [coDriverExpenseList, setCoDriverExpenseList] = useState([]);

  const addCoDriverExpense = (expense) => {
    setCoDriverExpenseList((prev) => [...prev, expense]);
  };

  const updateCoDriverExpense = (updatedExpense) => {
    setCoDriverExpenseList((prev) =>
      prev.map((e) => (e.id === updatedExpense.id ? updatedExpense : e))
    );
  };

  const removeCoDriverExpense = (id) => {
    setCoDriverExpenseList((prev) => prev.filter((e) => e.id !== id));
  };

  return (
    <CoDriverExpenseContext.Provider
      value={{
        coDriverExpenseList,
        addCoDriverExpense,
        updateCoDriverExpense,
        removeCoDriverExpense,
      }}
    >
      {children}
    </CoDriverExpenseContext.Provider>
  );
};

export const useCoDriverExpense = () => useContext(CoDriverExpenseContext);
