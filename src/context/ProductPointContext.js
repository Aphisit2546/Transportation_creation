import React, { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { genId } from "../utils/genId";

const ProductPointContext = createContext();

export const ProductPointProvider = ({ children }) => {
  const [productPoints, setProductPoints] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem("productPoints");
        if (stored) setProductPoints(JSON.parse(stored));
      } catch (e) {
        console.log("❌ โหลดข้อมูล productPoints ล้มเหลว:", e);
      }
    })();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem("productPoints", JSON.stringify(productPoints));
  }, [productPoints]);

  const addProductPoint = (point) => {
    const newPoint = { id: genId(), ...point };
    setProductPoints((prev) => [...prev, newPoint]);
  };

  const updateProductPoint = (point) =>
    setProductPoints((prev) =>
      prev.map((p) => (p.id === point.id ? { ...p, ...point } : p))
    );

  const removeProductPoint = (id) =>
    setProductPoints((prev) => prev.filter((p) => p.id !== id));

  return (
    <ProductPointContext.Provider
      value={{
        productPoints,
        addProductPoint,
        updateProductPoint,
        removeProductPoint,
      }}
    >
      {children}
    </ProductPointContext.Provider>
  );
};

export const useProductPoints = () => useContext(ProductPointContext);
