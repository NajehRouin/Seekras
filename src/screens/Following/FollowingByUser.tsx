import React, { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  RouteProp,
  useFocusEffect,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import { useAuth } from "../../stores/authStore";
import {
  acceptInvitaion,
  cancelFriendRequest,
  createConversation,
  followingByUser,
  getAllConversation,
  sendinvitaion,
} from "../../utils/api";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useTheme } from "../../hooks/useTheme";
import CustomInput from "../../components/Reusables-Component/CustomInput";
import { profilIcon } from "../../assets/Index";

type RootStackParamList = {
  Profile: undefined;
  DetailsProfile: { userId: string };
  ChatDetails: {
    conversationId: string;
    recipient?: {
      id: string;
      fullName: string;
      profileImage: string;
    };
  };

  FollowingsUser: { userId: string };
};

type FollowingsScreenRouteProp = RouteProp<
  RootStackParamList,
  "FollowingsUser"
>;

interface User {
  id: string;
  name: string;
  imageUrl: string;
  isFollowing: boolean;
  isAccepte: boolean;
  isSent: boolean;
}
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
const FollowingByUserScreen: React.FC = () => {
  const { theme } = useTheme();
  const route = useRoute<FollowingsScreenRouteProp>(); // Access route params
  const { userId } = route.params;
  const [users, setUsers] = useState<User[]>([]);
  const { token, user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const navigation = useNavigation<NavigationProp>();

  const fetchFollowing = async () => {
    try {
      setLoading(true);
      const response = await followingByUser(userId, { token });

      const formattedUsers: User[] = response?.map((user: any) => ({
        id: user._id,
        name: user?.profileId?.fullName,
        imageUrl: user?.profileId?.profileImage,
        isFollowing: user?.isFollowing,
        isAccepte: user?.isAccepte,
        isSent: user?.isSent,
      }));
      setUsers(formattedUsers);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  // Utilisez useFocusEffect pour recharger les données lorsque l'écran est affiché
  useFocusEffect(
    React.useCallback(() => {
      fetchFollowing();
    }, [token]) // Dépendance sur le token pour recharger si le token change
  );

  const handleSendMessage = async (id: string) => {
    if (!token || !user?._id) {
      setError("Authentification requise");
      return;
    }

    try {
      // Vérifier si une conversation existe déjà
      const conversations = await getAllConversation({ token });
      const existingConversation = conversations.find(
        (conv: any) =>
          conv.participants.some(
            (p: any) => p._id === id && p._id !== user._id
          ) && conv.participants.some((p: any) => p._id === user._id)
      );

      let conversationId: string;
      const selectedUser = users.find((u) => u.id === id);

      if (existingConversation) {
        // Conversation existante : utiliser son ID
        conversationId = existingConversation._id;
      } else {
        // Créer une nouvelle conversation
        const response = await createConversation(id, "", { token });
        conversationId = response._id;
      }

      // Naviguer vers ChatDetails
      navigation.navigate("ChatDetails", {
        conversationId,
        recipient: {
          id,
          fullName: selectedUser?.name || "Unknown",
          profileImage:
            selectedUser?.imageUrl || "https://via.placeholder.com/50",
        },
      });
    } catch (error) {
      console.error("Erreur lors de la gestion de la conversation:", error);
      setError(
        "Erreur lors de la création ou de l'ouverture de la conversation"
      );
    }
  };

  // Handle navigation to profile screen
  const navigateToProfile = (userId: string) => {
    if (userId && user?._id === userId) {
      navigation.navigate("Profile");
    } else {
      navigation.navigate("DetailsProfile", { userId });
    }
  };

  const accepter = async (id: string) => {
    // TODO: Implémenter l'API pour accepter une demande d'ami
    try {
      const response = await acceptInvitaion(user?._id, id);

      fetchFollowing(); // Recharger la liste après acceptation
    } catch (error) {
      console.error("Erreur lors de l'acceptation de la demande:", error);
      setError("Erreur lors de l'acceptation de la demande d'ami");
    }
  };
  const annuler = async (id: string) => {
    try {
      const response = await cancelFriendRequest(id, { token });

      fetchFollowing(); // Recharger la liste après annulation
    } catch (error) {
      console.error("Erreur lors de l'annulation de la demande:", error);
      setError("Erreur lors de l'annulation de la demande d'ami");
    }
  };

  const sentInvitation = async (id: string) => {
    // TODO: Implémenter l'API pour annuler une demande d'ami
    try {
      const response = await sendinvitaion(user?._id, id);

      fetchFollowing(); // Recharger la liste après annulation
    } catch (error) {
      console.error("Erreur lors de l'envoi de la demande:", error);
      setError("Erreur lors de l'invitation de la demande d'ami");
    }
  };

  // Filter users based on search query
  const filteredUsers = users.filter((user) =>
    user.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Render each user item
  const renderItem = ({ item }: { item: User }) => (
    <TouchableOpacity
      style={styles.userContainer}
      onPress={() => navigateToProfile(item.id)}
    >
      <Image
        source={item.imageUrl ? { uri: item.imageUrl } : profilIcon}
        style={styles.userImage}
      />
      <Text style={[styles.userName, { color: theme.text }]}>{item.name}</Text>
      {item?.id !== user?._id && (
        <TouchableOpacity
          style={[styles.messageButton, { backgroundColor: theme.button }]}
          onPress={() => {
            if (item.isFollowing) {
              handleSendMessage(item.id);
            } else if (item.isAccepte) {
              accepter(item.id);
            } else if (item.isSent) {
              annuler(item.id);
            } else {
              sentInvitation(item.id);
            }
          }}
        >
          <Text style={[styles.messageButtonText, { color: "#18707e" }]}>
            {item.isFollowing
              ? "Message"
              : item.isAccepte
              ? "Accepter"
              : item.isSent
              ? "Invitation sent"
              : "Follow"}
          </Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      {loading && <ActivityIndicator size="large" color="#0000ff" />}
      {error && <Text style={styles.errorText}>{error}</Text>}
      <View style={styles.searchView}>
        <CustomInput
          placeholder="Search user..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          rightIcon="search-outline"
          inputType="search"
          containerStyle={styles.searchInput}
        />
      </View>
      <View style={styles.listFollowing}>
        <FlatList
          data={filteredUsers}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.flatListContent}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={[styles.emptyStateText, { color: theme.text }]}>
                No users found
              </Text>
            </View>
          }
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
  },
  errorText: {
    color: "red",
    textAlign: "center",
    marginBottom: 10,
  },
  searchView: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    marginTop: 10,
  },
  searchInput: {
    flex: 1,
    marginRight: 10,
    height: 40,
  },
  userContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  userImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 10,
  },
  userName: {
    flex: 1,
    fontSize: 16,
    fontWeight: "500",
  },
  followButton: {
    backgroundColor: "#007AFF",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 15,
  },
  followingButton: {
    backgroundColor: "#ccc",
  },
  followButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "500",
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  emptyStateText: {
    fontSize: 16,
    textAlign: "center",
  },
  listFollowing: {
    flex: 1,
  },
  flatListContent: {
    paddingBottom: 20, // Base padding for content
  },
  messageButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 15,
  },
  messageButtonText: {
    fontSize: 14,
    fontWeight: "500",
  },
});
export default FollowingByUserScreen;
