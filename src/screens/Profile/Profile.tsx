import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  FlatList,
  ListRenderItem,
  Pressable,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { MaterialIcons, MaterialCommunityIcons } from "@expo/vector-icons";
import CustomButton from "../../components/Reusables-Component/CustomButton";
import { Icon } from "../../assets/Icons/Index";
import { styles } from "../../styles/Profile-Styles/Profile";
import { useAuth } from "../../stores/authStore";
import { profilIcon } from "../../assets/Index";
import { baseUrl, fetchPostByser } from "../../utils/api";
import { formatTimeAgo } from "../../utils/dateUtils";
import DeletePost from "../../components/Feed-Component/DeletePost/DeletePost";
import { useTheme } from "../../hooks/useTheme";
// Define types for data structures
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

// Define type for tab options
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

// Type for navigation
type NavigationProp = {
  goBack(): void;
  navigate: (screen: string) => void;
};

const Profile: React.FC = () => {
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const [activeTab, setActiveTab] = useState<TabOption>("posts");
  const { user, token } = useAuth();
  const [POSTS, SetPOSTS] = useState<Post[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);

  const getAllPost = async () => {
    try {
      let result = await fetchPostByser({ token: token });
      if (result.success) {
      }

      SetPOSTS(result?.posts);
    } catch (error) {
      console.log("errrrr", error);
    }
  };

  const handleDeletePress = (postId: string) => {
    setSelectedPostId(postId);
    setModalVisible(true);
  };

  useEffect(() => {
    getAllPost();
  }, []);

  // Function to render post item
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
          source={{ uri: `${baseUrl}` + "/" + item?.image }}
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

        <Pressable
          onPress={() => handleDeletePress(item._id)}
          style={styles.postStat}
        >
          <MaterialIcons name="delete-forever" size={16} color="#457B9D" />
          <Text style={styles.postStatText}>Delete</Text>
        </Pressable>
      </View>
    </View>
  );

  // Function to render badge item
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

  // Function to render visited place item

  // Filter data based on active tab
  const getFilteredContent = (): Post[] => {
    switch (activeTab) {
      case "posts":
        return POSTS.filter((post) => post.postType === "post");
      case "saved":
        return POSTS.filter((post) => post.postType === "saved");
      case "shared":
        return POSTS.filter((post) => post.postType === "shared");
      case "achievements":
        return []; // Special case, handled differently
      case "places":
        return []; // Special case, handled differently
      default:
        return POSTS;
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
      {/* Cover Image - Camping themed */}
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
        <Icon name="chevron-back" color={theme.text} />
      </TouchableOpacity>
      {/* Profile Section */}
      <View
        style={[styles.profileSection, { backgroundColor: theme.background }]}
      >
        <Image
          source={
            user?.profileId?.profileImage
              ? { uri: user.profileId.profileImage }
              : profilIcon
          }
          style={styles.profileImage}
        />

        {/* "https://external-content.duckduckgo.com/iu/?u=https%3A%2F%2Fbeebom.com%2Fwp-content%2Fuploads%2F2020%2F11%2Fhow-to-create-reddit-avatar-feat..jpg%3Fquality%3D75%26strip%3Dall&f=1&nofb=1&ipt=e964bb1c7d874892b13bb9ef2dea87719eacb554fbfce08cc4f056a9c983bc5d&ipo=images"*/}

        <View style={styles.profileInfo}>
          <Text
            style={[
              styles.username,
              { color: theme.name === "light" ? "#2A4C34" : theme.text },
            ]}
          >
            {user?.profileId?.fullName}
          </Text>
          <View style={styles.statsRow}>
            <TouchableOpacity
              style={styles.stat}
              onPress={() => navigation.navigate("followers")}
            >
              <Text style={styles.statText}>
                {user?.followers?.length} Follower
              </Text>
            </TouchableOpacity>
            <View style={styles.verticalLine} />
            <TouchableOpacity
              style={styles.stat}
              onPress={() => navigation.navigate("Followings")}
            >
              <Text style={styles.statText}>
                {user?.following?.length} Following
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.buttonRow}>
            <CustomButton
              text="Edit Profile"
              onPress={() => navigation.navigate("EditProfile")}
              buttonType="outline"
              size="small"
              style={styles.editButton}
            />
            <CustomButton
              text="Share Profile"
              icon="share"
              onPress={() => {}}
              buttonType="ghost"
              size="small"
            />
          </View>
        </View>
      </View>

      {/* About Section */}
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
          Passionate outdoor enthusiast and camping lover. Always seeking new
          adventures in the wild. Hiking, fishing, and stargazing are my
          favorite activities when camping.
        </Text>
        <View
          style={[styles.badgesSection, { backgroundColor: theme.background }]}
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

      {/* Content Tabs */}
      <View
        style={[styles.tabsContainer, { backgroundColor: theme.background }]}
      >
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

      {/* Content based on selected tab */}
      <View
        style={[
          styles.contentContainer,
          {
            backgroundColor:
              theme.name === "ligth" ? "#F5F8F5" : theme.background,
          },
        ]}
      >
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

      {/* open modal delete Post*/}
      {modalVisible && selectedPostId && (
        <DeletePost
          visible={modalVisible}
          postId={selectedPostId}
          onCancel={() => {
            setModalVisible(false);
            setSelectedPostId(null);
          }}
          onConfirm={() => {
            getAllPost();
            setModalVisible(false);
            setSelectedPostId(null);
          }}
        />
      )}
    </ScrollView>
  );
};

export default Profile;
