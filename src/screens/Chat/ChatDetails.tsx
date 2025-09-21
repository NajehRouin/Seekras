import React from "react";
import { View } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RouteProp, useRoute } from "@react-navigation/native";
import { AppStackParamList } from "../../types/navigation";
import ChatDetailsList from "../../components/Chat-Component/ChatDetails/ChatDetailsList";

interface ChatDetailsScreenProps {
  navigation: NativeStackNavigationProp<AppStackParamList, "ChatDetails">;
}

type ChatDetailsScreenRouteProp = RouteProp<AppStackParamList, "ChatDetails">;

const ChatDetailsScreen: React.FC<ChatDetailsScreenProps> = ({
  navigation,
}) => {
  const route = useRoute<ChatDetailsScreenRouteProp>();
  const { conversationId, recipient } = route.params || {};

  return (
    <View style={{ flex: 1 }}>
      <ChatDetailsList
        navigation={navigation}
        conversationId={conversationId}
        userId={recipient?.id}
        firstName={recipient?.fullName.split(" ")[0] || "Unknown"}
        lastName={recipient?.fullName.split(" ").slice(1).join(" ") || ""}
        profileImageId={
          recipient?.profileImage || "https://via.placeholder.com/50"
        }
      />
    </View>
  );
};

export default ChatDetailsScreen;
