import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from "react-native";
import { Icon } from "../../assets/Icons/Index";
import CustomButton from "../../components/Reusables-Component/CustomButton";
import { LoginStyles } from "../../styles/Auth-Styles/Login";
import { findUserByEmail } from "../../utils/api";

const ForgetPasswordScreen: React.FC<{ navigation: any }> = ({
  navigation,
}) => {
  const [email, setEmail] = useState("");
  const [error, SetError] = useState("");
  const [isvalide, SetIsValide] = useState(false);
  const handleRecoverPassword = async () => {
    if (!email.trim()) {
      SetError("Please enter an email");
      return;
    }
    const sendEmail = await findUserByEmail(email);

    if (sendEmail?.success) {
      SetIsValide(false);
      SetError("");
      navigation.navigate("codInput", {
        email: email,
        codeVerived: sendEmail?.code,
      });
    } else {
      SetIsValide(true);
      SetError(sendEmail?.message);
    }
  };

  return (
    <View style={styles.container}>
      {/* Titre principal */}
      <Text style={styles.title}>Mail Address Here</Text>

      {/* Sous-titre */}
      <Text style={styles.subtitle}>
        Enter the email address associated with your account.
      </Text>

      <View style={styles.inputContainer}>
        <Icon name="mail-outline" size={20} color="#888" style={styles.icon} />
        <TextInput
          style={styles.input}
          placeholder="Email address"
          placeholderTextColor="#aaa"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
          autoCorrect={false}
        />
      </View>
      {isvalide && <Text style={styles.error}>{error} </Text>}

      <CustomButton
        text="Recover Password"
        onPress={handleRecoverPassword}
        style={LoginStyles.loginButton}
      />
    </View>
  );
};

export default ForgetPasswordScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 30,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#333",
    textAlign: "center",
    marginBottom: 12,
  },

  subtitle: {
    fontSize: 16,
    color: "#777",
    textAlign: "center",
    marginBottom: 40,
    lineHeight: 22,
    paddingHorizontal: 20,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    maxWidth: 400,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 20,
    backgroundColor: "#fafafa",
  },
  icon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: "#333",
  },

  error: {
    color: "#e70a0aff",
    marginBottom: 20,
  },
});
