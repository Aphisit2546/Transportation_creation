import React, { createContext, useContext, useState } from "react";

const CustomerContext = createContext();

export const CustomerProvider = ({ children }) => {
  const [customer, setCustomer] = useState({
    company: "",
    jobType: "",
    bookingNo: "",
    stockCode: "",
    noteForDriver: "",
    distance: "",
    fuel: "",
    advance: "",
    fuelReceive: "",
    fuelPrice: "",
  });

  const updateCustomer = (data) => {
    setCustomer((prev) => ({ ...prev, ...data }));
  };

  return (
    <CustomerContext.Provider value={{ customer, updateCustomer }}>
      {children}
    </CustomerContext.Provider>
  );
};

export const useCustomer = () => useContext(CustomerContext);
