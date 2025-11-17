import React, { createContext, useContext, useState } from "react";
import { genId } from "../utils/genId";

const PickupContext = createContext();

export const PickupProvider = ({ children }) => {
  // ✅ เก็บจุดทั้งหมด (ขึ้น/ลงสินค้า)
  const [points, setPoints] = useState([]);

  // ✅ เก็บสินค้า + ข้อมูลประกอบของแต่ละจุด
  const [pickups, setPickups] = useState({});

  // ✅ เก็บฟอร์ม info ของแต่ละจุด
  const [pickupInfo, setPickupInfo] = useState({});

  // ---------------------------
  // POINT FUNCTIONS
  // ---------------------------
  const addPoint = (type, data = {}) => {
    setPoints((prev) => {
      // ✅ กันซ้ำ — ถ้ามีจุดพิกัด + ประเภทเดียวกันอยู่แล้วจะไม่เพิ่มซ้ำ
      const already = prev.find(
        (p) =>
          p.latitude === data.latitude &&
          p.longitude === data.longitude &&
          p.type === type
      );
      if (already) return prev;

      return [
        ...prev,
        {
          id: data.id || genId(),
          type, // "ขึ้นสินค้า" หรือ "ลงสินค้า"
          latitude: data.latitude || null,
          longitude: data.longitude || null,
          address: data.address || "",
          name: data.name || "",
          note: data.note || "",
          contactName: data.contactName || "",
          contactPhone: data.contactPhone ?? data.phone ?? "",
          phone: "", // ✅ เบอร์ของผู้รับ/ผู้จ่ายสินค้า (ใช้ใน Dropoff/PickupPointScreen)
          customer: "", // ✅ ผู้จ่ายสินค้า
          receiver: "", // ✅ ผู้รับสินค้า
          date: data.date || new Date().toISOString(),
        },
      ];
    });
  };

  // ✅ อัปเดตจุดสินค้าแบบเรียลไทม์
  const updatePoint = (id, data) => {
    setPoints((prev) => {
      const updated = prev.map((p) =>
        p.id === id
          ? {
              ...p,
              ...data,
              date: data.date ? data.date : p.date,
              contactPhone: data.contactPhone ?? data.phone ?? p.contactPhone,
            }
          : p
      );
      return [...updated]; // ✅ สร้าง array ใหม่เพื่อ trigger re-render
    });
  };

  const removePoint = (id) => {
    setPoints((prev) => prev.filter((p) => p.id !== id));
    setPickups((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
    setPickupInfo((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  };

  // ---------------------------
  // PICKUP INFO FUNCTIONS
  // ---------------------------
  const savePickupInfo = (pointId, info) => {
    // 1) เก็บลง pickupInfo
    setPickupInfo((prev) => ({
      ...prev,
      [pointId]: {
        ...(prev[pointId] || {}),
        ...info,
      },
    }));

    // 2) mirror ลง pickups
    setPickups((prev) => ({
      ...prev,
      [pointId]: {
        ...(prev[pointId] || {}),
        ...info,
        products: prev[pointId]?.products || [],
      },
    }));

    // 3) mirror ลง points เฉพาะข้อมูลที่จำเป็น
    setPoints((prev) => {
      const updated = prev.map((p) =>
        p.id === pointId
          ? {
              ...p,
              date: info.datetime || info.date || p.date,
              note: info.note ?? p.note,
              address: info.address ?? p.address,
              contactName: info.contactName ?? p.contactName,
              contactPhone: info.contactPhone ?? p.contactPhone, // ✅ ของจุดสินค้า
              customer: info.customer ?? p.customer, // ✅ ผู้จ่ายสินค้า
              receiver: info.receiver ?? p.receiver, // ✅ ผู้รับสินค้า
            }
          : p
      );
      return [...updated]; // ✅ บังคับ render ใหม่
    });
  };

  // ---------------------------
  // PRODUCT FUNCTIONS (Pickup)
  // ---------------------------
  const normalizeProduct = (product, qty = 1) => ({
    id: product.id,
    name: product.name,
    code: product.code,
    qty: qty,
    image: product.image || null,
    category: product.category || "-",
    size: product.size || "-",
    weight: product.weight || "-",
  });

  const addProductToPickup = (pointId, product) => {
    setPickups((prev) => {
      const existingProducts = prev[pointId]?.products || [];
      return {
        ...prev,
        [pointId]: {
          ...prev[pointId],
          products: [
            ...existingProducts,
            normalizeProduct(product, product.qty || 1),
          ],
        },
      };
    });
  };

  const updateProductQty = (pointId, productId, qty) => {
    setPickups((prev) => {
      const products = prev[pointId]?.products.map((p) =>
        p.id === productId ? { ...p, qty } : p
      );
      return {
        ...prev,
        [pointId]: {
          ...prev[pointId],
          products,
        },
      };
    });
  };

  const removeProductFromPickup = (pointId, productId) => {
    setPickups((prev) => {
      const products = prev[pointId]?.products.filter(
        (p) => p.id !== productId
      );
      return {
        ...prev,
        [pointId]: {
          ...prev[pointId],
          products,
        },
      };
    });
  };

  // ---------------------------
  // PRODUCT FUNCTIONS (Dropoff)
  // ---------------------------
  const moveProductToDropoff = (pickupPointId, dropoffPointId, product) => {
    setPickups((prev) => {
      const pickupProducts =
        prev[pickupPointId]?.products.map((p) =>
          p.id === product.id ? { ...p, qty: p.qty - 1 } : p
        ) || [];

      const dropoffProducts = prev[dropoffPointId]?.products || [];
      const existing = dropoffProducts.find((p) => p.id === product.id);

      let newDropoffProducts;
      if (existing) {
        newDropoffProducts = dropoffProducts.map((p) =>
          p.id === product.id ? { ...p, qty: p.qty + 1 } : p
        );
      } else {
        newDropoffProducts = [
          ...dropoffProducts,
          {
            ...product,
            qty: 1,
            sourcePointId: pickupPointId,
            sourcePointName: `จุด ${pickupPointId} (ขึ้นสินค้า)`,
          },
        ];
      }

      return {
        ...prev,
        [pickupPointId]: {
          ...prev[pickupPointId],
          products: pickupProducts,
        },
        [dropoffPointId]: {
          ...prev[dropoffPointId],
          products: newDropoffProducts,
        },
      };
    });
  };

  const removeProductFromDropoff = (
    pickupPointId,
    dropoffPointId,
    productId
  ) => {
    setPickups((prev) => {
      const dropoffProducts = prev[dropoffPointId]?.products || [];
      const product = dropoffProducts.find((p) => p.id === productId);

      const newDropoffProducts = dropoffProducts.filter(
        (p) => p.id !== productId
      );

      let newPickupProducts = prev[pickupPointId]?.products || [];
      if (product) {
        newPickupProducts = newPickupProducts.map((p) =>
          p.id === productId ? { ...p, qty: p.qty + product.qty } : p
        );
      }

      return {
        ...prev,
        [pickupPointId]: {
          ...prev[pickupPointId],
          products: newPickupProducts,
        },
        [dropoffPointId]: {
          ...prev[dropoffPointId],
          products: newDropoffProducts,
        },
      };
    });
  };

  return (
    <PickupContext.Provider
      value={{
        points,
        addPoint,
        updatePoint, // ✅ อัปเดตจุดแบบเรียลไทม์
        removePoint,
        pickups,
        pickupInfo,
        savePickupInfo,
        addProductToPickup,
        updateProductQty,
        removeProductFromPickup,
        moveProductToDropoff,
        removeProductFromDropoff,
      }}
    >
      {children}
    </PickupContext.Provider>
  );
};

export const usePickup = () => useContext(PickupContext);
