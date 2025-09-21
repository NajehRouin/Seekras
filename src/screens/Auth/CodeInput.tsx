import React, { useState, useRef, useEffect } from "react";
import {
  View,
  TextInput,
  StyleSheet,
  Text,
  TouchableOpacity,
  Alert,
} from "react-native";
import CustomButton from "../../components/Reusables-Component/CustomButton";
import { LoginStyles } from "../../styles/Auth-Styles/Login";
import { AuthStackParamList } from "../../types/navigation";
import { RouteProp, useRoute } from "@react-navigation/native";
import { findUserByEmail } from "../../utils/api";

const CODE_LENGTH = 4;

type CodeInputScreenRouteProp = RouteProp<AuthStackParamList, "codInput">;

const CodeInputScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const route = useRoute<CodeInputScreenRouteProp>();
  const { email, codeVerived: initialCode } = route.params;

  const [code, setCode] = useState<string[]>(Array(CODE_LENGTH).fill(""));
  const [error, setError] = useState<string | null>(null);
  const [currentCodeVerifed, setCurrentCodeVerifed] = useState<string>(
    String(initialCode)
  );
  const inputRefs = useRef<Array<TextInput | null>>([]);

  useEffect(() => {
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

  const handleChangeText = (text: string, index: number) => {
    if (text.length > 1) return;

    if (error) {
      setError(null);
    }

    const newCode = [...code];
    newCode[index] = text;
    setCode(newCode);

    if (text && index < CODE_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    if (index === CODE_LENGTH - 1 && text) {
      const fullCode = newCode.join("");
      if (String(fullCode) === String(currentCodeVerifed)) {
        navigation.navigate("ResetPassword", { email });
      } else {
        setError("Invalid Code");
        setCode(Array(CODE_LENGTH).fill(""));
        if (inputRefs.current[0]) {
          inputRefs.current[0].focus();
        }
      }
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === "Backspace") {
      if (!code[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
      } else if (code[index]) {
        const newCode = [...code];
        newCode[index] = "";
        setCode(newCode);
      }
    }
  };

  const handleFocus = (index: number) => {
    const firstEmptyIndex = code.findIndex((digit) => digit === "");

    if (firstEmptyIndex !== -1 && index > firstEmptyIndex) {
      inputRefs.current[firstEmptyIndex]?.focus();
    }
  };

  const handleSubmit = (fullCode: string) => {
    if (String(fullCode) === String(currentCodeVerifed)) {
      navigation.navigate("ResetPassword", { email });
    } else {
      setError("Invalid Code");
    }
  };

  const handleResend = async () => {
    try {
      const sendEmail = await findUserByEmail(email);
      if (sendEmail?.success && sendEmail?.code) {
        setCurrentCodeVerifed(String(sendEmail.code));
        Alert.alert(
          "Code renvoyé",
          "Un nouveau code a été envoyé à votre email."
        );
      } else {
        Alert.alert("Erreur", "Impossible de renvoyer le code.");
      }
    } catch (err) {
      Alert.alert("Erreur", "Une erreur est survenue lors de l'envoi.");
      console.error(err);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Get Your Code</Text>
      <Text style={styles.subtitle}>Please enter the 4 digit code that</Text>
      <Text style={styles.sousbtitle}>send to your email address.</Text>

      <View style={styles.codeContainer}>
        {Array.from({ length: CODE_LENGTH }).map((_, index) => (
          <TextInput
            key={index}
            ref={(ref) => (inputRefs.current[index] = ref)}
            style={[
              styles.input,
              {
                borderColor: code[index] ? "#007AFF" : "#ddd",
                backgroundColor: code[index] ? "#f0f8ff" : "#fff",
              },
            ]}
            value={code[index]}
            onChangeText={(text) => handleChangeText(text, index)}
            onKeyPress={(e) => handleKeyPress(e, index)}
            onFocus={() => handleFocus(index)}
            maxLength={1}
            keyboardType="number-pad"
            textAlign="center"
            selectTextOnFocus
            blurOnSubmit={false}
            returnKeyType={index === CODE_LENGTH - 1 ? "done" : "next"}
          />
        ))}
      </View>

      {/* Message d'erreur */}
      {error && <Text style={styles.errorText}>{error}</Text>}

      <View style={styles.viewVerifier}>
        <Text style={styles.verifier}>if you don't receive code! </Text>
        <TouchableOpacity onPress={handleResend} accessibilityRole="link">
          <Text style={styles.resend}>Resend</Text>
        </TouchableOpacity>
      </View>

      <CustomButton
        text="Verify"
        onPress={() => handleSubmit(code.join(""))}
        style={LoginStyles.loginButton}
      />
    </View>
  );
};

export default CodeInputScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: "#777",
    marginBottom: 1,
  },
  sousbtitle: {
    fontSize: 16,
    color: "#777",
    marginBottom: 40,
  },
  codeContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "80%",
    maxWidth: 300,
    marginBottom: 10,
  },
  errorText: {
    color: "#d10d0d",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 20,
    textAlign: "center",
  },
  viewVerifier: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  verifier: {
    fontSize: 16,
    color: "#777",
  },
  resend: {
    fontSize: 16,
    color: "#007AFF",
    fontWeight: "600",
    marginLeft: 4,
  },
  input: {
    width: 50,
    height: 50,
    borderWidth: 2,
    borderRadius: 10,
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    color: "#333",
    marginHorizontal: 4,
    backgroundColor: "#fff",
  },
});
