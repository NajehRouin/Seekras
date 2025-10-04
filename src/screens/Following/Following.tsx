import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../../hooks/useTheme";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import CustomInput from "../../components/Reusables-Component/CustomInput";
import { useAuth } from "../../stores/authStore";
import {
  following,
  getAllConversation,
  createConversation,
} from "../../utils/api";
import { profilIcon } from "../../assets/Index";

// Define the navigation param list
type RootStackParamList = {
  DetailsProfile: { userId: string };
  ChatDetails: {
    conversationId: string;
    recipient?: {
      id: string;
      fullName: string;
      profileImage: string;
    };
  };
};

// Define the navigation prop type
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

// Define the User type
interface User {
  id: string;
  name: string;
  imageUrl: string;
  isFollowing: boolean;
}

const FollowingScreen: React.FC = () => {
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const [users, setUsers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const { token, user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchFollowing = async () => {
    try {
      setLoading(true);
      const response = await following({ token });

      const formattedUsers: User[] = response?.map((user: any) => ({
        id: user._id,
        name: user?.profileId?.fullName,
        imageUrl: user?.profileId?.profileImage,
        isFollowing: true, // Les utilisateurs suivis sont marqués comme suivis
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

  // Handle follow/unfollow action
  const toggleFollow = (userId: string) => {
    setUsers(
      users.map((user) =>
        user.id === userId ? { ...user, isFollowing: !user.isFollowing } : user
      )
    );
  };

  // Handle navigation to profile screen
  const navigateToProfile = (userId: string) => {
    navigation.navigate("DetailsProfile", { userId });
  };

  // Filter users based on search query
  const filteredUsers = users.filter((user) =>
    user.name.toLowerCase().includes(searchQuery.toLowerCase())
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
      <TouchableOpacity
        style={[styles.messageButton, { backgroundColor: "#18707e" }]}
        onPress={() => handleSendMessage(item.id)}
      >
        <Text style={[styles.messageButtonText, { color: theme.buttonText }]}>
          Message
        </Text>
      </TouchableOpacity>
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

export default FollowingScreen;
