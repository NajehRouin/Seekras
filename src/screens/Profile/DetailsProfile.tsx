import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  FlatList,
  ListRenderItem,
  ActivityIndicator,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { MaterialIcons, MaterialCommunityIcons } from "@expo/vector-icons";
import CustomButton from "../../components/Reusables-Component/CustomButton";
import { Icon } from "../../assets/Icons/Index";
import { styles } from "../../styles/Profile-Styles/Profile";
import { RouteProp } from "@react-navigation/native";
import { useTheme } from "../../hooks/useTheme";
import { useAuth } from "../../stores/authStore";
import {
  baseUrl,
  createConversation,
  getAllConversation,
  cancelFriendRequest,
  fetchUserFriends,
  acceptInvitaion,
  sendinvitaion,
} from "../../utils/api";
import { formatTimeAgo } from "../../utils/dateUtils";
import { profilIcon } from "../../assets/Index";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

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
  followersUser: { userId: string };
  FollowingsUser: { userId: string };
};

interface Post {
  _id: string;
  title: string;
  location: string;
  likesCount: number;
  commentsCount: number;
  createdAt: string;
  image?: string;
  postType: "post" | "saved" | "shared";
}

interface Badge {
  id: string;
  name: string;
  icon: string;
  color: string;
}

type TabOption = "places" | "posts" | "saved" | "shared" | "achievements";

const BADGES: Badge[] = [
  {
    id: "1",
    name: "Verified Camper",
    icon: "tent",
    color: "#36B37E",
  },
  {
    id: "2",
    name: "Pro Explorer",
    icon: "compass",
    color: "#0079D3",
  },
  {
    id: "3",
    name: "Community Guide",
    icon: "map-marker",
    color: "#FF4500",
  },
];

type ProfileScreenRouteProp = RouteProp<RootStackParamList, "DetailsProfile">;
type NavigationChat = NativeStackNavigationProp<RootStackParamList>;

interface UserDetails {
  _id: string;
  profileId: {
    fullName: string;
    profileImage: string;
    profilPublic: boolean;
  };
  followers: string[];
  following: string[];
}

const DetailsProfileScreen: React.FC = () => {
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationChat>();
  const route = useRoute<ProfileScreenRouteProp>();
  const { token, user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabOption>("posts");
  const [posts, setPosts] = useState<Post[]>([]);
  const [detailsUser, setDetailsUser] = useState<UserDetails | null>(null);
  const [isFollowing, setIsFollowing] = useState<boolean>(false);
  const [isAccepte, setIsAccepte] = useState<boolean>(false);
  const [isSent, setIsSent] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const { userId } = route.params;

  const fetchUser = async () => {
    try {
      setLoading(true);
      let result = await fetchUserFriends({ token: token, idUser: userId });
      setDetailsUser(result.user);
      setPosts(result.posts);
      setIsFollowing(result.isFollowing);
      setIsAccepte(result.isAccepte);
      setIsSent(result.isSent);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch user");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, [userId, token]);

  const handleSendMessage = async (id: string) => {
    if (!token || !user?._id) {
      setError("Authentification requise");
      return;
    }

    try {
      setLoading(true);
      const conversations = await getAllConversation({ token });
      const existingConversation = conversations.find(
        (conv: any) =>
          conv.participants.some(
            (p: any) => p._id === id && p._id !== user._id
          ) && conv.participants.some((p: any) => p._id === user._id)
      );

      let conversationId: string;

      if (existingConversation) {
        conversationId = existingConversation._id;
      } else {
        const response = await createConversation(id, "", { token });
        conversationId = response._id;
      }

      navigation.navigate("ChatDetails", {
        conversationId,
        recipient: {
          id,
          fullName: detailsUser?.profileId?.fullName || "Unknown",
          profileImage:
            detailsUser?.profileId?.profileImage ||
            "https://via.placeholder.com/50",
        },
      });
    } catch (error) {
      console.error("Erreur lors de la gestion de la conversation:", error);
      setError(
        "Erreur lors de la création ou de l'ouverture de la conversation"
      );
    } finally {
      setLoading(false);
    }
  };

  const accepter = async (id: string) => {
    try {
      setLoading(true);
      await acceptInvitaion(user?._id, id);
      await fetchUser();
    } catch (error) {
      console.error("Erreur lors de l'acceptation de la demande:", error);
      setError("Erreur lors de l'acceptation de la demande d'ami");
    } finally {
      setLoading(false);
    }
  };

  const annuler = async (id: string) => {
    try {
      setLoading(true);
      await cancelFriendRequest(id, { token });
      await fetchUser();
    } catch (error) {
      console.error("Erreur lors de l'annulation de la demande:", error);
      setError("Erreur lors de l'annulation de la demande d'ami");
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async (id: string) => {
    try {
      setLoading(true);
      await sendinvitaion(user?._id, id);
      await fetchUser();
    } catch (error) {
      console.error("Erreur lors de l'envoi de la demande:", error);
      setError("Erreur lors de l'envoi de la demande d'ami");
    } finally {
      setLoading(false);
    }
  };

  const renderPostItem: ListRenderItem<Post> = ({ item }) => (
    <View
      style={[
        styles.postCard,
        { backgroundColor: theme.name === "light" ? "white" : theme.card },
      ]}
    >
      <View style={styles.postHeader}>
        <View style={styles.locationContainer}>
          <MaterialIcons name="location-on" size={14} color="#3C6E47" />
          <Text style={styles.location}>{item.location}</Text>
        </View>
        <Text style={styles.postTime}>
          • Posted {formatTimeAgo(item.createdAt)} ago
        </Text>
      </View>

      <Text style={styles.postTitle}>{item.title}</Text>

      {item.image && (
        <Image
          source={{ uri: `${baseUrl}/${item.image}` }}
          style={styles.postImage}
          resizeMode="cover"
        />
      )}

      <View style={styles.postFooter}>
        <View style={styles.postStat}>
          <MaterialIcons name="favorite" size={16} color="#E63946" />
          <Text style={styles.postStatText}>{item.likesCount}</Text>
        </View>

        <View style={styles.postStat}>
          <MaterialIcons name="comment" size={16} color="#457B9D" />
          <Text style={styles.postStatText}>{item.commentsCount} Comments</Text>
        </View>

        <View style={styles.postStat}>
          <MaterialIcons name="share" size={16} color="#457B9D" />
          <Text style={styles.postStatText}>Share</Text>
        </View>
      </View>
    </View>
  );

  const renderBadgeItem: ListRenderItem<Badge> = ({ item }) => (
    <View style={styles.badgeItem}>
      <MaterialCommunityIcons
        name={item.icon as any}
        size={24}
        color={item.color}
      />
      <Text
        style={[
          styles.badgeName,
          { color: theme.name === "light" ? "#2A4C34" : "#2AAA88" },
        ]}
      >
        {item.name}
      </Text>
    </View>
  );

  const getFilteredContent = (): Post[] => {
    switch (activeTab) {
      case "posts":
        return posts.filter((post) => post.postType === "post");
      case "saved":
        return posts.filter((post) => post.postType === "saved");
      case "shared":
        return posts.filter((post) => post.postType === "shared");
      case "achievements":
      case "places":
        return [];
      default:
        return posts;
    }
  };

  return (
    <ScrollView
      style={[
        styles.container,
        {
          backgroundColor:
            theme.name === "light" ? "#F5F8F5" : theme.background,
        },
      ]}
    >
      {loading && (
        <View style={{ padding: 20, alignItems: "center" }}>
          <ActivityIndicator size="large" color="#0000ff" />
        </View>
      )}
      {error && (
        <Text style={{ color: "red", textAlign: "center", padding: 10 }}>
          {error}
        </Text>
      )}
      <Image
        source={{
          uri: "https://windows10spotlight.com/wp-content/uploads/2023/01/81a6e74c8adbf7f55406e8c4b80669d5.jpg",
        }}
        style={styles.coverImage}
      />
      <TouchableOpacity
        style={{ position: "absolute", top: 50, left: 10, zIndex: 2 }}
        onPress={() => navigation.goBack()}
      >
        <Icon name="chevron-back" color="white" />
      </TouchableOpacity>

      {!isFollowing && !detailsUser?.profileId?.profilPublic ? (
        <View
          style={[styles.profileSection, { backgroundColor: theme.background }]}
        >
          <Image
            source={
              detailsUser?.profileId?.profileImage
                ? { uri: detailsUser.profileId.profileImage }
                : profilIcon
            }
            style={styles.profileImage}
          />

          <View style={styles.profileInfo}>
            <Text
              style={[
                styles.username,
                { color: theme.name === "light" ? "#2A4C34" : theme.text },
              ]}
            >
              {detailsUser?.profileId.fullName || "Unknown"}
            </Text>
            <View style={styles.statsRow}>
              {user?._id === userId ? null : isFollowing ? (
                <TouchableOpacity
                  style={[
                    styles.messageButton,
                    { backgroundColor: theme.button },
                  ]}
                  onPress={() => handleSendMessage(userId)}
                >
                  <Text
                    style={[
                      styles.messageButtonText,
                      { color: theme.buttonText },
                    ]}
                  >
                    Message
                  </Text>
                </TouchableOpacity>
              ) : isAccepte ? (
                <TouchableOpacity
                  style={[
                    styles.messageButton,
                    { backgroundColor: theme.button },
                  ]}
                  onPress={() => accepter(userId)}
                >
                  <Text
                    style={[
                      styles.messageButtonText,
                      { color: theme.buttonText },
                    ]}
                  >
                    Accepter
                  </Text>
                </TouchableOpacity>
              ) : isSent ? (
                <TouchableOpacity
                  style={[styles.messageButton, { backgroundColor: "#18707e" }]}
                  onPress={() => annuler(userId)}
                >
                  <Text
                    style={[
                      styles.messageButtonText,
                      { color: theme.buttonText },
                    ]}
                  >
                    Invitation sent
                  </Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={[styles.followButton, styles.followingButton]}
                  onPress={() => handleFollow(userId)}
                >
                  <Text style={styles.followButtonText}>Follow</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      ) : (
        <>
          <View
            style={[
              styles.profileSection,
              { backgroundColor: theme.background },
            ]}
          >
            <Image
              source={
                detailsUser?.profileId?.profileImage
                  ? { uri: detailsUser.profileId.profileImage }
                  : profilIcon
              }
              style={styles.profileImage}
            />

            <View style={styles.profileInfo}>
              <Text
                style={[
                  styles.username,
                  { color: theme.name === "light" ? "#2A4C34" : theme.text },
                ]}
              >
                {detailsUser?.profileId.fullName || "Unknown"}
              </Text>

              <View style={styles.statsRow}>
                <TouchableOpacity
                  style={styles.stat}
                  onPress={() =>
                    navigation.navigate("followersUser", {
                      userId: detailsUser!._id,
                    })
                  }
                >
                  <Text style={styles.statText}>
                    {detailsUser?.followers?.length || 0} Follower
                  </Text>
                </TouchableOpacity>
                <View style={styles.verticalLine} />
                <TouchableOpacity
                  style={styles.stat}
                  onPress={() =>
                    navigation.navigate("FollowingsUser", {
                      userId: detailsUser!._id,
                    })
                  }
                >
                  <Text style={styles.statText}>
                    {detailsUser?.following?.length || 0} Following
                  </Text>
                </TouchableOpacity>
                {user?._id === userId ? null : isFollowing ? (
                  <TouchableOpacity
                    style={[
                      styles.messageButton,
                      { backgroundColor: "#18707e" },
                    ]}
                    onPress={() => handleSendMessage(userId)}
                  >
                    <Text
                      style={[
                        styles.messageButtonText,
                        { color: theme.buttonText },
                      ]}
                    >
                      Message
                    </Text>
                  </TouchableOpacity>
                ) : isAccepte ? (
                  <TouchableOpacity
                    style={[
                      styles.messageButton,
                      { backgroundColor: theme.button },
                    ]}
                    onPress={() => accepter(userId)}
                  >
                    <Text
                      style={[
                        styles.messageButtonText,
                        { color: theme.buttonText },
                      ]}
                    >
                      Accepter
                    </Text>
                  </TouchableOpacity>
                ) : isSent ? (
                  <TouchableOpacity
                    style={[
                      styles.messageButton,
                      { backgroundColor: theme.button },
                    ]}
                    onPress={() => annuler(userId)}
                  >
                    <Text
                      style={[
                        styles.messageButtonText,
                        { color: theme.buttonText },
                      ]}
                    >
                      Invitation sent
                    </Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={[styles.followButton, styles.followingButton]}
                    onPress={() => handleFollow(userId)}
                  >
                    <Text style={styles.followButtonText}>Follow</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>

          <View style={[styles.aboutSection, { backgroundColor: theme.card }]}>
            <Text
              style={[
                styles.sectionTitle,
                { color: theme.name === "light" ? "#2A4C34" : theme.text },
              ]}
            >
              About
            </Text>
            <Text
              style={[
                styles.aboutText,
                { color: theme.name === "light" ? "#3E4E44" : "#2AAA88" },
              ]}
            >
              Passionate outdoor enthusiast and camping lover. Always seeking
              new adventures in the wild. Hiking, fishing, and stargazing are my
              favorite activities when camping.
            </Text>
            <View
              style={[
                styles.badgesSection,
                { backgroundColor: theme.background },
              ]}
            >
              <Text
                style={[
                  styles.sectionTitle,
                  { color: theme.name === "light" ? "#2A4C34" : theme.text },
                ]}
              >
                Badges
              </Text>
              <FlatList
                key="badgesList"
                data={BADGES}
                renderItem={renderBadgeItem}
                keyExtractor={(item) => item.id}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.badgesList}
              />
            </View>
          </View>

          <View style={styles.tabsContainer}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.tabsScroll}
            >
              {["Posts"].map((tab) => {
                const tabLowerCase = tab.toLowerCase() as TabOption;
                return (
                  <TouchableOpacity
                    key={tab}
                    style={[
                      styles.tab,
                      activeTab === tabLowerCase && styles.activeTab,
                    ]}
                    onPress={() => setActiveTab(tabLowerCase)}
                  >
                    <Text
                      style={[
                        styles.tabText,
                        activeTab === tabLowerCase && styles.activeTabText,
                      ]}
                    >
                      {tab}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          <View style={styles.contentContainer}>
            <FlatList
              key="posts"
              data={getFilteredContent()}
              renderItem={renderPostItem}
              keyExtractor={(item) => item._id}
              scrollEnabled={false}
              ListEmptyComponent={
                <View style={styles.emptyState}>
                  <MaterialCommunityIcons
                    name="campfire"
                    size={64}
                    color="#E63946"
                  />
                  <Text style={styles.emptyStateText}>No {activeTab} yet</Text>
                </View>
              }
            />
          </View>
        </>
      )}
    </ScrollView>
  );
};

export default DetailsProfileScreen;
