import React from "react";
import {
  DrawerContentScrollView,
  DrawerItemList,
  DrawerItem,
} from "@react-navigation/drawer";
import {
  View,
  Text,
  Image,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../stores/authStore";
import { profilIcon } from "../../assets/Index";
import { useTheme } from "../../hooks/useTheme";

const { height } = Dimensions.get("window");

const CustomDrawerContent = (props: any) => {
  const { user, clearAuth } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <View style={{ flex: 1, justifyContent: "flex-start" }}>
      <DrawerContentScrollView
        {...props}
        contentContainerStyle={styles.scrollContainer}
        style={{ maxHeight: height * 0.85 }}
      >
        <View
          style={[
            styles.header,
            {
              backgroundColor:
                theme.name === "light" ? theme.border : theme.background,
            },
          ]}
        >
          <View style={[styles.userRow]}>
            <Image
              source={
                user?.profileId?.profileImage
                  ? { uri: user.profileId.profileImage }
                  : profilIcon
              }
              style={styles.avatar}
            />
            <Text style={[styles.name, { color: theme.text }]}>
              {user?.firstName}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <DrawerItemList {...props} />
      </DrawerContentScrollView>

      {/* SECTION DES BOUTONS EN BAS */}
      <View style={[styles.logoutSection]}>
        <DrawerItem
          label={theme.name === "light" ? "Dark mode" : "Light mode"}
          labelStyle={{ color: theme.text }}
          icon={({ color, size }) => (
            <Ionicons
              name={theme.name === "light" ? "moon-outline" : "sunny-outline"}
              size={size}
              color={theme.name === "light" ? !theme.primary : theme.text}
            />
          )}
          onPress={toggleTheme}
        />
        <DrawerItem
          label="Log out"
          labelStyle={{ color: theme.text }}
          icon={({ color, size }) => (
            <Ionicons
              name="log-out-outline"
              size={size}
              color={theme.name === "light" ? !theme.primary : theme.text}
            />
          )}
          onPress={clearAuth}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  scrollContainer: {
    paddingTop: 30,
    paddingHorizontal: 10,
    flexGrow: 0, // Empêche d'étirer à toute la hauteur
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  userRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
    marginInlineEnd: 20,
  },
  name: {
    fontSize: 18,
    marginHorizontal: 40,
    fontWeight: "600",
  },
  divider: {
    height: 1,
    backgroundColor: "#ddd",
    marginVertical: 10,
  },
  logoutSection: {
    borderTopWidth: 1,
    borderTopColor: "#ccc",
    paddingHorizontal: 10,
    paddingBottom: 10,
  },
  logoutDivider: {
    height: 1,
    marginBottom: 5,
  },
});

export default CustomDrawerContent;
