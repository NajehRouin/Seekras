import React, { useState, useCallback } from "react";
import { View, StyleSheet, Text } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { AppStackParamList } from "../../types/navigation";
import { useAuth } from "../../stores/authStore";
import { useFocusEffect } from "@react-navigation/native";
import { baseUrl, getAllConversationsGroupe } from "../../utils/api";
import GroupList from "../../components/Group-Component/GroupScreen/GroupList";
import {
  initializeSocket,
  joinGroupe,
  disconnectSocket,
} from "../../utils/socket";
interface groupScreenProps {
  navigation: NativeStackNavigationProp<AppStackParamList>;
}

interface ChatGroup {
  id: string;
  name: string;
  avatar: string;
  message: string;
  time: string;
  unreadCount?: number;
  is_read?: boolean;
}

const GroupScreen: React.FC<groupScreenProps> = ({ navigation }) => {
  const { user, token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [chats, setChats] = useState<ChatGroup[]>([]);
  const [error, setError] = useState<string | null>(null);

  const fetchGroups = async () => {
    if (!token) {
      setError("No authentication token found");
      setLoading(false);
      return;
    }

    try {
      const response: responsechat = await getAllConversationsGroupe({
        token,
      });
      // Map the API response to the ChatGroup interface
      const mappedChats: ChatGroup[] = response.groupes.map(
        (group: ConversationGroupe) => ({
          id: group._id,
          name: group.name,
          avatar: baseUrl + group.image,
          message: group.lastMessage?.message || "No messages yet",
          time: group.lastMessage?.createdAt
            ? new Date(group.lastMessage.createdAt).toLocaleTimeString()
            : new Date(group.createdAt).toLocaleTimeString(),
          unreadCount: (user?._id && group.unreadCount?.get(user._id)) || 0,
        })
      );
      setChats(mappedChats);
      setError(null);
      setLoading(false);
      joinGroupe(mappedChats.map((chat) => chat.id));
    } catch (err: any) {
      setError(err.message || "Failed to fetch groups");
    } finally {
      setLoading(false);
    }
  };
  // Fetch groups when the screen is focused
  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      fetchGroups();

      // Initialiser le socket avec les callbacks
      const socket = initializeSocket(user?._id, {
        onGroupeUpdate: (groupe: any) => {
          setChats((prevChats) => {
            // Formater exactement comme dans mappedChats
            const formattedChat: ChatGroup = {
              id: groupe._id,
              name: groupe.name,
              avatar: baseUrl + groupe.image,
              message: groupe.lastMessage?.message,
              time: groupe.lastMessage?.createdAt
                ? new Date(groupe.lastMessage.createdAt).toLocaleTimeString()
                : new Date(groupe.createdAt).toLocaleTimeString(),
              unreadCount: (user?._id && groupe.unreadCount?.[user._id]) || 0,
            };

            // Trouver si le chat existe déjà
            const existingChat = prevChats.find(
              (chat) => chat.id === formattedChat.id
            );

            // Éviter les mises à jour inutiles
            if (
              existingChat &&
              existingChat.message === formattedChat.message &&
              existingChat.unreadCount === formattedChat.unreadCount &&
              existingChat.time === formattedChat.time
            ) {
              return prevChats; // Pas de changement → pas de re-render
            }

            // Mettre à jour ou ajouter en haut
            const updatedChats = prevChats.filter(
              (chat) => chat.id !== formattedChat.id
            );
            return [formattedChat, ...updatedChats];
          });
        },
      });

      return () => {
        // Déconnecter le socket lors du démontage
        disconnectSocket();
      };
    }, [fetchGroups, token, user])
  );

  return (
    <View style={{ flex: 1 }}>
      {error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : (
        <GroupList chats={chats} navigation={navigation} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorText: {
    color: "red",
    fontSize: 16,
  },
});

export default GroupScreen;
