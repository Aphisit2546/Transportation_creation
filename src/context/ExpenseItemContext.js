import React, { createContext, useContext, useState } from "react";

const ExpenseItemContext = createContext();

export const ExpenseItemProvider = ({ children }) => {
  const [expenseItems, setExpenseItems] = useState([]);

  const addExpenseItem = (item) => setExpenseItems((prev) => [...prev, item]);
  const updateExpenseItem = (item) =>
    setExpenseItems((prev) =>
      prev.map((x) => (x.id === item.id ? { ...x, ...item } : x))
    );
  const removeExpenseItem = (id) =>
    setExpenseItems((prev) => prev.filter((x) => x.id !== id));

  return (
    <ExpenseItemContext.Provider
      value={{
        expenseItems,
        addExpenseItem,
        updateExpenseItem,
        removeExpenseItem,
      }}
    >
      {children}
    </ExpenseItemContext.Provider>
  );
};

export const useExpenseItem = () => useContext(ExpenseItemContext);
