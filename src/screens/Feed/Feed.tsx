import React from "react";
import { View, StyleSheet } from "react-native";
import { FeedList } from "../../components/Feed-Component/Feed/FeedList";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { AppStackParamList } from "../../types/navigation";
import { useTheme } from "../../hooks/useTheme";

interface FeedScreenProps {
  navigation: NativeStackNavigationProp<AppStackParamList>;
}

const FeedScreen: React.FC<FeedScreenProps> = ({ navigation }) => {
  const { theme } = useTheme();
  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor:
            theme.name === "light" ? theme.background : "#3A3A3A",
        },
      ]}
    >
      <FeedList navigation={navigation} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default FeedScreen;
