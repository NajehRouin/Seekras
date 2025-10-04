import React, { useState } from "react";
import { View, ScrollView } from "react-native";
import { useTheme } from "../../../hooks/useTheme";
import { ChatScreenStyles } from "../../../styles/Chat-Styles/ChatScreen";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { AppStackParamList } from "../../../types/navigation";
import SearchHeader from "../ChatScreen/Header/SearchHeader";
import Header from "../../Navigation-Component/Header";
import { useAuth } from "../../../stores/authStore";
import ConversationList from "./conversation/ConversationList";
import { useNavigation } from "@react-navigation/native";

interface Sender {
  id: string;
  firstName: string;
  fullName: string;
  profileImage: string;
}

interface LastMessage {
  id: string;
  message: string;
  createdAt: string;
}

interface ChatMessage {
  id: string;
  participants: Sender[];
  lastMessage: LastMessage;
  createdAt: string;
  updatedAt: string;
  unreadCount?: number;
}
type RootStackParamList = {
  ChatProductDetails: {
    conversationId: string;
    recipient?: {
      id: string;
      fullName: string;
      profileImage: string;
    };
  };
};

interface ChatListProps {
  chats: ChatMessage[];
  navigation: NativeStackNavigationProp<AppStackParamList>;
}
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
export const ChatList: React.FC<ChatListProps> = ({
  chats,

  navigation,
}) => {
  const { theme } = useTheme();
  const [searchQuery, setSearchQuery] = useState("");
  const { user, token } = useAuth();
  const navig = useNavigation<NavigationProp>();
  const filteredChats = chats.filter((chat) =>
    chat.participants.some(
      (participant) =>
        participant.fullName
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        chat.lastMessage.message
          .toLowerCase()
          .includes(searchQuery.toLowerCase())
    )
  );

  const handleSelectConversation = (chat: ChatMessage) => {
    const otherParticipant = chat.participants.find((p) => p.id !== user?._id);

    navig.navigate("ChatProductDetails", {
      conversationId: chat.id,
      recipient: otherParticipant
        ? {
            id: otherParticipant.id,
            fullName: otherParticipant.fullName,
            profileImage: otherParticipant.profileImage,
          }
        : undefined,
    });
  };

  return (
    <View
      style={[
        ChatScreenStyles.container,
        { backgroundColor: theme.background },
      ]}
    >
      <ScrollView
        contentContainerStyle={ChatScreenStyles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        <Header
          title="chat product"
          leftIconName="arrow-back"
          isFeed={false}
          rightIconName="people"
          onLeftPress={() => {}}
        />

        <SearchHeader
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          text="Search ..."
        />

        <ConversationList
          conversations={filteredChats}
          onSelectConversation={handleSelectConversation}
        />
      </ScrollView>
    </View>
  );
};

export default ChatList;
