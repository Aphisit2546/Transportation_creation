import React, { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { genId } from "../utils/genId";

const ProductContext = createContext();

export const ProductProvider = ({ children }) => {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem("products");
        if (stored) setProducts(JSON.parse(stored));
      } catch (e) {
        console.log("❌ โหลดข้อมูล products ล้มเหลว:", e);
      }
    })();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem("products", JSON.stringify(products));
  }, [products]);

  const addProduct = (product) => {
    const newProduct = { id: genId(), ...product };
    setProducts((prev) => [...prev, newProduct]);
  };

  const updateProduct = (product) =>
    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, ...product } : p))
    );

  const removeProduct = (id) =>
    setProducts((prev) => prev.filter((p) => p.id !== id));

  return (
    <ProductContext.Provider
      value={{ products, addProduct, updateProduct, removeProduct }}
    >
      {children}
    </ProductContext.Provider>
  );
};

export const useProducts = () => useContext(ProductContext);
