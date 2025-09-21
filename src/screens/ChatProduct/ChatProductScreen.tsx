import React, { useState, useEffect, useCallback } from "react";
import { View, StyleSheet, Text } from "react-native";

import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { AppStackParamList } from "../../types/navigation";
import { useAuth } from "../../stores/authStore";
import ChatList from "../../components/Chat-Component/ChatProduct/ChatList";
import { useFocusEffect } from "@react-navigation/native";
import {
  initializeSocket,
  joinChatProducts,
  disconnectSocket,
} from "../../utils/socket";
import { getAllChatProduct } from "../../utils/api";

interface ChatProductScreenProps {
  navigation: NativeStackNavigationProp<AppStackParamList>;
}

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

const ChatProductScreen: React.FC<ChatProductScreenProps> = ({
  navigation,
}) => {
  const { user, token } = useAuth();
  const [chats, setChats] = useState<ChatMessage[]>([]);
  const [onlineFriends, setOnlineFriends] = useState<OnlineFriend[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchConversations = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const [conversationResponse] = await Promise.all([
        getAllChatProduct({ token }),
      ]);

      const formattedChats: ChatMessage[] = conversationResponse?.map(
        (conversation: any) => ({
          id: conversation._id,
          participants: conversation.participants.map((participant: any) => ({
            id: participant._id,
            firstName: participant.firstName,
            fullName: participant.profileId.fullName,
            profileImage: participant.profileId.profileImage,
          })),
          lastMessage: {
            id: conversation.lastMessage._id,
            message: conversation.lastMessage.message,
            createdAt: conversation.lastMessage.createdAt,
          },
          createdAt: conversation.createdAt,
          updatedAt: conversation.updatedAt,
          unreadCount: conversation.unreadCount[user?._id] || 0,
        })
      );

      setChats(formattedChats);

      setLoading(false);

      // Rejoindre les conversations
      joinChatProducts(formattedChats.map((chat) => chat.id));
    } catch (err) {
      setLoading(false);
    }
  }, [token, user?._id]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      fetchConversations();

      // Initialiser le socket avec les callbacks
      const socket = initializeSocket(user?._id, {
        onConversationUpdate: (updatedConversation: any) => {
          setChats((prevChats) => {
            const formattedChat: ChatMessage = {
              id: updatedConversation._id,
              participants: updatedConversation.participants.map(
                (participant: any) => ({
                  id: participant._id,
                  firstName: participant.firstName,
                  fullName: participant.profileId.fullName,
                  profileImage: participant.profileId.profileImage,
                })
              ),
              lastMessage: {
                id: updatedConversation.lastMessage._id,
                message: updatedConversation.lastMessage.message,
                createdAt: updatedConversation.lastMessage.createdAt,
              },
              createdAt: updatedConversation.createdAt,
              updatedAt: updatedConversation.updatedAt,
              unreadCount: updatedConversation.unreadCount[user?._id] || 0,
            };

            const existingChat = prevChats.find(
              (chat) => chat.id === formattedChat.id
            );
            if (
              existingChat &&
              existingChat.lastMessage.id === formattedChat.lastMessage.id &&
              existingChat.unreadCount === formattedChat.unreadCount
            ) {
              return prevChats;
            }

            const updatedChats = prevChats.filter(
              (chat) => chat.id !== formattedChat.id
            );
            return [formattedChat, ...updatedChats];
          });
        },
        onReadMessage: (data: {
          conversationId: string;
          userId: string;
          unreadCount: number;
        }) => {
          setChats((prevChats) =>
            prevChats.map((chat) =>
              chat.id === data.conversationId
                ? { ...chat, unreadCount: data.unreadCount }
                : chat
            )
          );
        },
      });
      if (!token) {
        setLoading(false);
        return;
      }

      return () => {
        // Déconnecter le socket lors du démontage
        disconnectSocket();
      };
    }, [fetchConversations, user?._id])
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Chargement...</Text>
      </View>
    );
  }
  if (error) {
    return (
      <View style={styles.container}>
        <Text style={{ color: "red" }}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <ChatList chats={chats} navigation={navigation} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default ChatProductScreen;
