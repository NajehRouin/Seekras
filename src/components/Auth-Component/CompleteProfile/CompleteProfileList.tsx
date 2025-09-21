// CompleteProfileContent.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
} from "react-native";
import { useTheme } from "../../../hooks/useTheme";
import { Ionicons } from "@expo/vector-icons";
import CustomButton from "../../Reusables-Component/CustomButton";
import ProgressBar from "./ProgressBar";
import StepContent from "./StepContent";
import { hobbies, interests } from "../../../data/CompleteProfile";
import { CompleteProfileStyles } from "../../../styles/Auth-Styles/CompleteProfile";
import { login, Register } from "../../../utils/api";
import { useAuth } from "../../../stores/authStore";

interface CompleteProfileContentProps {
  navigation: any;
  initialStep?: number;
  name: string;
  email: string;
  password: string;
  photo?: string;
}

const CompleteProfileContent: React.FC<CompleteProfileContentProps> = ({
  navigation,
  initialStep = 1,
  name,
  email,
  password,
  photo,
}) => {
  const { theme } = useTheme();
  const [gender, setGender] = useState<string | null>(null);
  const [dateOfBirth, setDateOfBirth] = useState({
    day: "",
    month: "",
    year: "",
  });
  const [selectedHobbies, setSelectedHobbies] = useState<number[]>([]);
  const [selectedInterests, setSelectedInterests] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [currentStep, setCurrentStep] = useState<number>(initialStep);
  const totalSteps = 3;
  const { setUser, setToken } = useAuth();
  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = async () => {
    setIsLoading(true);

    // Simulate API call
    const selectedHobbiesData = selectedHobbies
      .map((id) => hobbies.find((h) => h.id === id))
      .filter(Boolean) as Hobby[];

    const selectedInterestsData = selectedInterests
      .map((id) => interests.find((i) => i.id === id))
      .filter(Boolean) as Interest[];

    const RegisterData = {
      email,
      password,
      firstName: name,
      lastName: name,
      fullName: name,
      role: "User",
      day: dateOfBirth?.day,
      month: dateOfBirth?.month,
      year: dateOfBirth?.year,
      gender: gender,
      profileImage: photo,
      hobbies: selectedHobbiesData,
      interests: selectedInterestsData,
    };

    try {
      const response = await Register(RegisterData);

      if (response?.success === true) {
        const loginData = { email, password };
        const response = await login(loginData);
        setUser(response.user, response.token);
        setToken(response.token); // Met à jour le token
      }

      // Navigate to app main screen
      // navigation.navigate("App", { screen: "MainTabs" });
    } catch (error) {
      setIsLoading(false);
      alert(error instanceof Error ? error.message : "");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleHobby = (id: number) => {
    if (selectedHobbies.includes(id)) {
      setSelectedHobbies(selectedHobbies.filter((hobbyId) => hobbyId !== id));
    } else {
      setSelectedHobbies([...selectedHobbies, id]);
    }
  };

  const toggleInterest = (id: number) => {
    if (selectedInterests.includes(id)) {
      setSelectedInterests(
        selectedInterests.filter((interestId) => interestId !== id)
      );
    } else {
      setSelectedInterests([...selectedInterests, id]);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <View style={CompleteProfileStyles.headerWrapper}>
        {/* //header */}
        <View style={CompleteProfileStyles.header}>
          <TouchableOpacity
            onPress={handlePrevious}
            disabled={currentStep === 1}
          >
            <Ionicons
              name="arrow-back"
              size={24}
              color={currentStep === 1 ? theme.inputBackground : theme.text}
            />
          </TouchableOpacity>
          <Text
            style={[CompleteProfileStyles.headerTitle, { color: theme.text }]}
          >
            Complete Profile
          </Text>
          <View style={{ width: 24 }} />
        </View>
        <ProgressBar
          totalSteps={totalSteps}
          currentStep={currentStep}
          theme={theme}
        />
      </View>

      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={[
            CompleteProfileStyles.container,
            { backgroundColor: theme.background },
          ]}
        >
          <View style={CompleteProfileStyles.formContainer}>
            <StepContent
              currentStep={currentStep}
              theme={theme}
              gender={gender}
              setGender={setGender}
              dateOfBirth={dateOfBirth}
              setDateOfBirth={setDateOfBirth}
              hobbies={hobbies}
              selectedHobbies={selectedHobbies}
              toggleHobby={toggleHobby}
              interests={interests}
              selectedInterests={selectedInterests}
              toggleInterest={toggleInterest}
            />
          </View>

          {/* Next/Complete Button */}
          <CustomButton
            text={currentStep < totalSteps ? "Next" : "Complete Profile"}
            style={[
              CompleteProfileStyles.actionButton,
              { backgroundColor: "#18707E" },
            ]}
            textStyle={CompleteProfileStyles.actionButtonText}
            onPress={handleNext}
          />

          {/* Skip button only on last step */}
          {currentStep === totalSteps && (
            <View style={CompleteProfileStyles.footerContainer}>
              <TouchableOpacity style={CompleteProfileStyles.skipButton}>
                <Text
                  style={[
                    CompleteProfileStyles.skipText,
                    { color: theme.text },
                  ]}
                >
                  Skip for now
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default CompleteProfileContent;
