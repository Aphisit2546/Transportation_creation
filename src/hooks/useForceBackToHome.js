// useForceBackToHome.js
import { useEffect } from "react";
import { useNavigation } from "@react-navigation/native";
import { usePickup } from "../context/PickupContext";
import { useCustomer } from "../context/CustomerContext";
import { useVehicles } from "../context/VehicleContext";
import { useDriver } from "../context/DriverContext";

export default function useForceBackToHome() {
  const navigation = useNavigation();
  const { clearPickup } = usePickup();
  const { clearCustomer } = useCustomer();
  const { clearVehicle } = useVehicles();
  const { clearDriver } = useDriver();

  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", () => {
      // ถ้ากลับมาหน้า Home ให้รีเซ็ตทุก context
      if (navigation.getState()?.routes?.slice(-1)[0]?.name === "Home") {
        clearPickup();
        clearCustomer();
        clearVehicle();
        clearDriver();
      }
    });
    return unsubscribe;
  }, [navigation]);
}
