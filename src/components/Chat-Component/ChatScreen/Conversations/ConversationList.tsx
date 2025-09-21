import React from "react";
import { View, Text, ScrollView } from "react-native";
import { useTheme } from "../../../../hooks/useTheme";
import { fonts, sizes } from "../../../../constants";
import ChatItem from "./ChatItem";
import { ChatScreenStyles } from "../../../../styles/Chat-Styles/ChatScreen";
import { useAuth } from "../../../../stores/authStore";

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

interface ConversationListProps {
  conversations: ChatMessage[];
  onSelectConversation?: (chat: ChatMessage) => void;
}

const ConversationList: React.FC<ConversationListProps> = ({
  conversations,
  onSelectConversation,
}) => {
  const { theme } = useTheme();
  const { user } = useAuth();

  return (
    <View style={ChatScreenStyles.chatListContainer}>
      <Text
        style={[
          ChatScreenStyles.sectionTitle,
          {
            color: theme.text,
            fontFamily: fonts.semiBold,
            fontSize: sizes.text.small,
          },
        ]}
      >
        Conversations
      </Text>
      <ScrollView style={ChatScreenStyles.chatList}>
        {conversations.map((chat) => {
          const otherParticipant = chat.participants.find(
            (p) => p.id !== user?._id
          );

          const chatItemData = {
            id: chat.id,
            sender: {
              id: otherParticipant?.id || "",
              name: otherParticipant?.fullName || "Utilisateur inconnu",
              avatar:
                otherParticipant?.profileImage ||
                "https://via.placeholder.com/50",
            },
            message: chat.lastMessage.message,
            time: new Date(chat.lastMessage.createdAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            unreadCount: chat.unreadCount || 0,
          };

          return (
            <ChatItem
              key={chat.id}
              chat={chatItemData}
              onPress={() => {
                if (onSelectConversation) {
                  onSelectConversation(chat);
                }
              }}
            />
          );
        })}
      </ScrollView>
    </View>
  );
};

export default ConversationList;
