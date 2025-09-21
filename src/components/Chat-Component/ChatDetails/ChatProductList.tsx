import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  SafeAreaView,
  Text,
  Image,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useAuth } from "../../../stores/authStore";
import {
  ReadMessageProduct,
  sendMessageProduct,
  getMessagesProduct,
  baseUrl,
} from "../../../utils/api";

import ChatHeader from "./ChatHeader";
import { ChatDetailsStyles } from "../../../styles/Chat-Styles/ChatDetails";
import {
  initializeSocket,
  joinChatProducts,
  disconnectSocket,
} from "../../../utils/socket";
import MessageBuubleProduct from "./MessageBuubleProduct";

interface Sender {
  id: string;
  firstName: string;
  fullName: string;
  profileImage: string;
}

interface ChatMessage {
  id: string;
  sender: Sender;
  message: string;
  sender_id?: string;
  time: string;
  unreadCount?: number;
  isAdmin?: boolean;
  type?: "sent" | "received";
  is_read?: boolean;
  image?: string;
}

interface ChatDetailsListProps {
  navigation?: any;
  conversationId?: string;
  userId?: string;
  firstName?: string;
  lastName?: string;
  profileImageId?: string;
}

const ChatProductList: React.FC<ChatDetailsListProps> = ({
  navigation,
  conversationId,
  userId,
  firstName = "Unknown",
  lastName = "",
  profileImageId = "https://via.placeholder.com/50",
}) => {
  const { user, token } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [messageText, setMessageText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const flatListRef = useRef<FlatList>(null);

  const fetchMessages = useCallback(async () => {
    if (!conversationId || !token) {
      setError("Conversation ID ou token manquant");
      setLoading(false);
      return;
    }

    try {
      const response = await getMessagesProduct(conversationId, { token });

      const formattedMessages: ChatMessage[] = response.map((msg: any) => ({
        id: msg._id,
        sender: {
          id: msg.sender._id,
          firstName: msg.sender.firstName,
          fullName: msg.sender.profileId?.fullName || "Unknown",
          profileImage:
            msg.sender.profileId?.profileImage ||
            "https://via.placeholder.com/50",
        },
        message: msg.message,
        image: msg.image,
        sender_id: msg.sender._id,
        time: new Date(msg.createdAt).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        type: msg.sender._id === user?._id ? "sent" : "received",
        is_read: msg.is_read,
        unreadCount: msg.unreadCount,
      }));

      setMessages(formattedMessages);
      setLoading(false);

      // Marquer les messages comme lus
      await ReadMessageProduct(conversationId, { token });
    } catch (err: any) {
      setLoading(false);
    }
  }, [conversationId, token, user?._id]);

  useEffect(() => {
    if (!user?._id || !conversationId) return;

    // Initialiser le socket avec les callbacks
    const socket = initializeSocket(user._id, {
      onMessageProduct: (newMessage: any) => {
        if (newMessage.conversationId === conversationId) {
          const formattedMessage: ChatMessage = {
            id: newMessage._id,
            sender: {
              id: newMessage.sender._id,
              firstName: newMessage.sender.firstName,
              fullName: newMessage.sender.profileId?.fullName || "Unknown",
              profileImage:
                newMessage.sender.profileId?.profileImage ||
                "https://via.placeholder.com/50",
            },
            message: newMessage.message,
            image: newMessage.image,
            sender_id: newMessage.sender._id,
            time: new Date(newMessage.createdAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            type: newMessage.sender._id === user?._id ? "sent" : "received",
            is_read: newMessage.is_read,
            unreadCount: newMessage.unreadCount,
          };

          setMessages((prev) => {
            if (prev.some((msg) => msg.id === formattedMessage.id)) {
              return prev;
            }
            return [...prev, formattedMessage];
          });

          flatListRef.current?.scrollToEnd({ animated: true });
        }
      },
      onReadMessage: (data: {
        conversationId: string;
        userId: string;
        unreadCount: number;
      }) => {
        if (data.conversationId === conversationId) {
          setMessages((prev) =>
            prev.map((msg) =>
              msg.sender_id !== user?._id && !msg.is_read
                ? { ...msg, is_read: true, unreadCount: 0 }
                : msg
            )
          );
        }
      },
    });

    // Rejoindre la conversation
    joinChatProducts([conversationId]);

    fetchMessages();

    return () => {
      disconnectSocket();
    };
  }, [conversationId, fetchMessages, user?._id]);

  const handleSendMessage = async () => {
    if (!messageText.trim() || !userId || !token || !conversationId) {
      setError("Message, destinataire, ou conversation manquante");
      return;
    }

    try {
      const response = await sendMessageProduct(
        conversationId,
        messageText,
        userId,
        {
          token,
        }
      );

      const newMessage: ChatMessage = {
        id: response?.message?._id,
        sender: {
          id: user?._id || "",
          firstName: user?.firstName || "Me",
          fullName: user?.profileId?.fullName || "Me",
          profileImage:
            user?.profileId?.profileImage || "https://via.placeholder.com/50",
        },
        message: response?.message?.message,
        sender_id: user?._id,
        time: new Date(response?.message?.createdAt).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        type: "sent",
        is_read: response?.message?.is_read || false,
        unreadCount: response?.message?.unreadCount || 0,
      };

      setMessages((prev) => {
        if (prev.some((msg) => msg.id === newMessage.id)) {
          return prev;
        }
        return [...prev, newMessage];
      });

      setMessageText("");
      flatListRef.current?.scrollToEnd({ animated: true });
    } catch (err: any) {
      console.error("Erreur lors de l'envoi du message:", err);
      setError(err.message || "Erreur lors de l'envoi du message");
    }
  };

  const renderMessage = ({ item }: { item: ChatMessage }) => {
    if (!item?.message?.trim()) {
      return null; // Ne rien afficher si ni message ni image
    }

    return (
      <>
        {item.image && (
          <Image
            source={{ uri: baseUrl + item.image }}
            style={[
              ChatDetailsStyles.messageImage,
              {
                alignSelf: item.type === "sent" ? "flex-end" : "flex-start",
              },
            ]}
            resizeMode="cover"
          />
        )}

        {item.message?.trim() && (
          <MessageBuubleProduct
            type={item.type as "sent" | "received"}
            text={item.message}
            time={item.time}
            status={
              item.type === "sent"
                ? item.is_read
                  ? "read"
                  : "unread"
                : undefined
            }
            sender={item.type === "received" ? item.sender.fullName : undefined}
            avatar={
              item.type === "received" ? item.sender.profileImage : undefined
            }
          />
        )}
      </>
    );
  };

  if (error) {
    return (
      <SafeAreaView style={ChatDetailsStyles.safeArea}>
        <Text style={{ textAlign: "center", marginTop: 20, color: "red" }}>
          {error}
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={ChatDetailsStyles.safeArea}>
      <ChatHeader
        navigation={navigation}
        emp_name={`${firstName} ${lastName}`}
        online={true}
        profile_image_id={profileImageId}
        onPressProfileImage={() => {
          // À implémenter si nécessaire
        }}
      />

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={ChatDetailsStyles.listContent}
        onContentSizeChange={() =>
          flatListRef.current?.scrollToEnd({ animated: true })
        }
      />

      <View style={ChatDetailsStyles.inputContainer}>
        <TouchableOpacity style={ChatDetailsStyles.iconButton}>
          <Ionicons name="add-circle-outline" size={24} color="#555" />
        </TouchableOpacity>

        <TextInput
          style={ChatDetailsStyles.input}
          placeholder="Type a message..."
          placeholderTextColor="#aaa"
          value={messageText}
          onChangeText={setMessageText}
        />

        <TouchableOpacity style={ChatDetailsStyles.iconButton}>
          <MaterialCommunityIcons
            name="microphone-outline"
            size={24}
            color="#555"
          />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleSendMessage}
          style={ChatDetailsStyles.sendButton}
        >
          <Ionicons name="arrow-up-outline" size={24} color="white" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default ChatProductList;
