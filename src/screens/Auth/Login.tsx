// screens/Auth/Login.tsx
import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import Header from "../../components/Auth-Component/Login/Header";
import LoginForm from "../../components/Auth-Component/Login/FormContainer";
import Footer from "../../components/Auth-Component/Login/Footer";
import { useTheme } from "../../hooks/useTheme";
import { login } from "../../utils/api";
import { LoginStyles } from "../../styles/Auth-Styles/Login";
import { useAuth } from "../../stores/authStore";

const Login: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { setUser, setToken } = useAuth();
  const { theme } = useTheme();
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleNormalLogin = async () => {
    if (!email || !password) {
      alert("Please fill in all fields.");
      return;
    }

    try {
      setIsLoading(true);
      const loginData = { email, password };
      const response = await login(loginData);

      setUser(response.user, response.token);
      setToken(response.token);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Login failed");
    } finally {
      setIsLoading(false);
    }
  };

  const navigationToReset = () => {
    navigation.navigate("forgetpassword");
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={[LoginStyles.container, { backgroundColor: theme.background }]}
        >
          <Header />
          <LoginForm
            email={email}
            setEmail={setEmail}
            password={password}
            setPassword={setPassword}
            handleNormalLogin={handleNormalLogin}
            handleReset={navigationToReset}
          />
          <Footer navigation={navigation} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default Login;
