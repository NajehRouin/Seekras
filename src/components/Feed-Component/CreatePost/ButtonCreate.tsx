import React from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";

interface ButtonCreateProps {
  label: string;
  onPress: () => void;
  color?: string;
  textColor?: string;
  size?: "small" | "medium" | "large";
}

const ButtonCreate: React.FC<ButtonCreateProps> = ({
  label,
  onPress,
  color = "#f2f2f2",

  textColor = "#FFFFFF",
  size = "medium",
}) => {
  const buttonSize = {
    small: 35,
    medium: 50,
    large: 60,
  }[size];

  return (
    <TouchableOpacity
      style={[styles.button, { backgroundColor: color, height: buttonSize }]}
      onPress={onPress}
    >
      <Text style={[styles.text, { color: textColor }]}>{label}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: 25,
    paddingHorizontal: 20,
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 10,
  },
  text: {
    fontSize: 16,
    fontWeight: "bold",
  },
});

export default ButtonCreate;
