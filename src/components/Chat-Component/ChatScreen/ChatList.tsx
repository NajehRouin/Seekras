import React, { useState } from "react";
import { View, ScrollView } from "react-native";
import { useTheme } from "../../../hooks/useTheme";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { AppStackParamList } from "../../../types/navigation";
import { ChatScreenStyles } from "../../../styles/Chat-Styles/ChatScreen";
import SearchHeader from "./Header/SearchHeader";
import OnlineFriendsList from "./Friends/OnlineFriendsList";
import ConversationList from "./Conversations/ConversationList";
import { useNavigation } from "@react-navigation/native";
import { useAuth } from "../../../stores/authStore";
import { createConversation, getAllConversation } from "../../../utils/api";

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

interface OnlineFriend {
  id: string;
  firstName: string;
  fullName: string;
  profileImage: string;
  status: boolean;
}

interface ChatListProps {
  chats: ChatMessage[];
  onlineFriends?: OnlineFriend[];
  navigation: NativeStackNavigationProp<AppStackParamList>;
}

type RootStackParamList = {
  ChatDetails: {
    conversationId: string;
    recipient?: {
      id: string;
      fullName: string;
      profileImage: string;
    };
  };
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const ChatList: React.FC<ChatListProps> = ({
  chats,
  onlineFriends = [],
  navigation,
}) => {
  const navig = useNavigation<NavigationProp>();
  const { theme } = useTheme();
  const { user, token } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");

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

    navig.navigate("ChatDetails", {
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

  const handleSelectFriend = async (friend: OnlineFriend) => {
    if (!token || !user?._id) {
      console.error("Token ou userId manquant");
      return;
    }

    try {
      // Vérifier si une conversation existe déjà
      const conversations = await getAllConversation({ token });
      const existingConversation = conversations.find(
        (conv: any) =>
          conv.participants.some(
            (p: any) => p._id === friend.id && p._id !== user._id
          ) && conv.participants.some((p: any) => p._id === user._id)
      );

      let conversationId: string;

      if (existingConversation) {
        // Conversation existante : utiliser son ID
        conversationId = existingConversation._id;
      } else {
        // Créer une nouvelle conversation
        const response = await createConversation(friend.id, "", { token });
        conversationId = response._id;
      }

      // Naviguer vers ChatDetails
      navig.navigate("ChatDetails", {
        conversationId,
        recipient: {
          id: friend.id,
          fullName: friend.fullName,
          profileImage: friend.profileImage,
        },
      });
    } catch (error) {
      console.error("Erreur lors de la gestion de la conversation:", error);
    }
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
        <SearchHeader
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onPressAddGroup={() => navigation.navigate("group")}
          text="Search active users..."
        />
        <OnlineFriendsList
          friends={onlineFriends}
          onSelectFriend={handleSelectFriend}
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
