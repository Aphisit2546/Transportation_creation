import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import RootNavigator from "./src/navigation/RootNavigator";
import { ThemeProvider } from "./src/theme/ThemeContext";
import { ProductProvider } from "./src/context/ProductContext";
import { PickupProvider } from "./src/context/PickupContext";
import { VehicleProvider } from "./src/context/VehicleContext";
import { ProductPointProvider } from "./src/context/ProductPointContext";
import { DriverProvider } from "./src/context/DriverContext";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { CustomerProvider } from "./src/context/CustomerContext";
import { JobProvider } from "./src/context/JobContext";
import { FuelProvider } from "./src/context/FuelContext";
import { DriverExpenseProvider } from "./src/context/DriverExpenseContext";
import { CoDriverExpenseProvider } from "./src/context/CoDriverExpenseContext";
import { ReturnOilProvider } from "./src/context/ReturnOilContext";
import { ExpenseItemProvider } from "./src/context/ExpenseItemContext";
import { JointExpenseProvider } from "./src/context/JointExpenseContext";
import { FinanceProvider } from "./src/context/FinanceContext";
import { JobsProvider } from "./src/context/JobsContext";

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <PickupProvider>
          <ProductProvider>
            <VehicleProvider>
              <ProductPointProvider>
                <DriverProvider>
                  <CustomerProvider>
                    <JobProvider>
                      <FuelProvider>
                        <DriverExpenseProvider>
                          <CoDriverExpenseProvider>
                            <ReturnOilProvider>
                              <ExpenseItemProvider>
                                <JointExpenseProvider>
                                  <FinanceProvider>
                                    <JobsProvider>
                                      <NavigationContainer>
                                        <RootNavigator />
                                      </NavigationContainer>
                                    </JobsProvider>
                                  </FinanceProvider>
                                </JointExpenseProvider>
                              </ExpenseItemProvider>
                            </ReturnOilProvider>
                          </CoDriverExpenseProvider>
                        </DriverExpenseProvider>
                      </FuelProvider>
                    </JobProvider>
                  </CustomerProvider>
                </DriverProvider>
              </ProductPointProvider>
            </VehicleProvider>
          </ProductProvider>
        </PickupProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
