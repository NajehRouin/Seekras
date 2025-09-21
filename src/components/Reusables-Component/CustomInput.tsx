import React, { useState } from "react";
import {
  View,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  TextStyle,
  ViewStyle,
} from "react-native";
import { useTheme } from "../../hooks/useTheme";
import { Icon, IconName } from "../../assets/Icons/Index";
import { fonts, sizes } from "../../constants";

interface CustomInputProps {
  placeholder?: string;
  value: string;
  onChangeText?: (text: string) => void; // Made optional
  onPress?: () => void;
  leftIcon?: IconName;
  rightIcon?: IconName;
  secureTextEntry?: boolean;
  keyboardType?: "default" | "email-address" | "numeric" | "phone-pad";
  inputType?: "search" | "login" | "message" | "password";
  inputStyle?: TextStyle;
  placeholderStyle?: TextStyle;
  containerStyle?: ViewStyle;
  editable?: boolean;
}

const CustomInput: React.FC<CustomInputProps> = ({
  placeholder,
  value,
  onChangeText,
  onPress,
  leftIcon,
  rightIcon,
  secureTextEntry = false,
  keyboardType = "default",
  inputType = "default",
  inputStyle,
  placeholderStyle,
  containerStyle,
  editable = true,
}) => {
  const { theme } = useTheme();
  const [isSecure, setIsSecure] = useState(secureTextEntry);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.inputBackground, borderColor: theme.border },
        containerStyle,
      ]}
    >
      {leftIcon && (
        <Icon
          name={leftIcon}
          color={theme.text}
          size={sizes.icon.medium}
          style={styles.icon}
        />
      )}

      <TextInput
        style={[
          styles.input,
          {
            color: theme.text,
            fontFamily: fonts.regular,
            fontSize: sizes.text.regular,
          },
          inputStyle,
        ]}
        placeholder={placeholder}
        placeholderTextColor={"#999"}
        value={value}
        onChangeText={onChangeText} // onChangeText is now optional
        secureTextEntry={isSecure}
        keyboardType={keyboardType}
        editable={editable}
      />

      {secureTextEntry ? (
        <TouchableOpacity
          onPress={() => setIsSecure(!isSecure)}
          style={styles.button}
        >
          <Icon
            name={isSecure ? "eye-off-outline" : "eye-outline"}
            color={theme.accent}
            size={sizes.icon.medium}
          />
        </TouchableOpacity>
      ) : rightIcon ? (
        <TouchableOpacity onPress={onPress} style={styles.button}>
          <Icon name={rightIcon} color={theme.text} size={sizes.icon.medium} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 0.2,
    borderRadius: 15,
    paddingHorizontal: 10,
    height: 50,
    marginVertical: 8,
  },
  icon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 10,
  },
  button: {
    padding: 8,
  },
});

export default CustomInput;
