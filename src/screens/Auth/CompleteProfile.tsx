import React from "react";
import { KeyboardAvoidingView, Platform } from "react-native";
import { CompositeScreenProps } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  RootStackParamList,
  AuthStackParamList,
  AppStackParamList,
} from "../../types/navigation";
import CompleteProfileContent from "../../components/Auth-Component/CompleteProfile/CompleteProfileList";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRoute, RouteProp } from "@react-navigation/native";

// Type definition
type CompleteProfileScreenProps = CompositeScreenProps<
  NativeStackScreenProps<AuthStackParamList, "CompleteProfile">,
  NativeStackScreenProps<AppStackParamList, "MainTabs">
>;

const CompleteProfile: React.FC<CompleteProfileScreenProps> = ({
  navigation,
}) => {
  const route = useRoute<RouteProp<AuthStackParamList, "CompleteProfile">>();
  const { name, email, password } = route.params;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "white" }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        {/* Tu peux aussi passer les valeurs à CompleteProfileContent si nécessaire */}
        <CompleteProfileContent
          navigation={navigation}
          name={name}
          email={email}
          password={password}
          photo={route?.params?.photo}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default CompleteProfile;
