import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { AuthNavigator } from "./AuthNavigator";
import { AppNavigator } from "./AppNavigator";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { ThemeProvider } from "../context/themeContext";
import { RootStackParamList } from "../types/navigation";
import { useAuth } from "../stores/authStore";
import { View, ActivityIndicator } from "react-native";

const RootStack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const { user, isLoading } = useAuth();

  useEffect(() => {
    async function prepare() {
      if (!isLoading) {
        await SplashScreen.hideAsync();
      }
    }
    prepare();
  }, [isLoading]);

  if (isLoading) {
    // Afficher un écran de chargement pendant que les données sont récupérées
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <ThemeProvider>
      <NavigationContainer onReady={() => SplashScreen.hideAsync()}>
        <RootStack.Navigator screenOptions={{ headerShown: false }}>
          {user ? (
            <RootStack.Screen name="App" component={AppNavigator} />
          ) : (
            <RootStack.Screen name="Auth" component={AuthNavigator} />
          )}
        </RootStack.Navigator>
      </NavigationContainer>
    </ThemeProvider>
  );
}
