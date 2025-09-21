// navigation/AppDrawer.tsx
import React from "react";
import { createDrawerNavigator } from "@react-navigation/drawer";
import { DrawerParamList } from "../types/navigation";
import MainTabs from "./MainTabs";

import { Ionicons } from "@expo/vector-icons";
import CustomDrawerContent from "../components/Navigation-Component/CustomDrawerContent";

import TripsScreen from "../screens/Trips/Trips";
import { useTheme } from "../hooks/useTheme";

const Drawer = createDrawerNavigator<DrawerParamList>();

const AppDrawer = () => {
  const { theme } = useTheme();
  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: true,
        drawerActiveTintColor: theme.text,
        drawerInactiveTintColor: "#333",
        drawerStyle: {
          backgroundColor: theme.background, // Utilise la couleur de fond du thème
        },
        drawerLabelStyle: {
          marginLeft: -10,
          paddingLeft: 15,
        },
      }}
    >
      <Drawer.Screen
        name="Home"
        component={MainTabs}
        options={{
          headerShown: false,
          title: "Home",
          drawerIcon: ({ color, size }) => (
            <Ionicons name="home-outline" size={size} color={color} />
          ),
        }}
      />

      <Drawer.Screen
        name="AddNextTrip"
        component={TripsScreen}
        options={{
          headerShown: false,
          title: "Add trip",
          drawerIcon: ({ color, size }) => (
            <Ionicons name="compass-outline" size={size} color={color} />
          ),
        }}
      />
    </Drawer.Navigator>
  );
};

export default AppDrawer;
