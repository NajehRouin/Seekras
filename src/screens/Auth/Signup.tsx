import React, { useState } from "react";
import { View, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { CompositeScreenProps } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  RootStackParamList,
  AuthStackParamList,
  AppStackParamList,
} from "../../types/navigation";
import { useTheme } from "../../hooks/useTheme";

import Header from "../../components/Auth-Component/Signup/Header";
import FormContainer from "../../components/Auth-Component/Signup/FormContainer";
import Footer from "../../components/Auth-Component/Signup/Footer";
import { SignupStyles } from "../../styles/Auth-Styles/Signup";

// Define params type for route
interface Params {
  email?: string;
  fullName?: string;
  photo?: string;
}

// Corrected type definition
type SignupScreenProps = CompositeScreenProps<
  NativeStackScreenProps<AuthStackParamList, "Signup">,
  NativeStackScreenProps<RootStackParamList, "App">
>;

const Signup: React.FC<SignupScreenProps> = ({ navigation, route }) => {
  const { theme } = useTheme();
  const { email: paramEmail, fullName: paramFullName } = route.params || {};
  const [name, setName] = useState<string>(paramFullName || "");
  const [email, setEmail] = useState<string>(paramEmail || "");
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleSignup = () => {
    navigation.navigate("Auth", {
      screen: "CompleteProfile",
      params: {
        name: name,
        email: email,
        password: password,
        photo: route?.params?.photo,
      },
    });
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
    }, 1500);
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
          style={[
            SignupStyles.container,
            { backgroundColor: theme.background },
          ]}
        >
          <Header />
          <FormContainer
            theme={theme}
            name={name}
            setName={setName}
            email={email}
            setEmail={setEmail}
            password={password}
            setPassword={setPassword}
            confirmPassword={confirmPassword}
            setConfirmPassword={setConfirmPassword}
            handleSignup={handleSignup}
            photo={route?.params?.photo}
          />
          <Footer theme={theme} navigation={navigation} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default Signup;
