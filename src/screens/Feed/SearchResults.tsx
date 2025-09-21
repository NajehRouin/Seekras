import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import {
  useRoute,
  RouteProp,
  useNavigation,
  NavigationProp,
} from "@react-navigation/native";
import { baseUrl, RecherchePost } from "../../utils/api"; // Adjust path
import { useAuth } from "../../stores/authStore";
import PostCard from "../../components/Feed-Component/Feed/PostCard";
import { formatTimeAgo } from "../../utils/dateUtils";
import { useTheme } from "../../hooks/useTheme"; // Import useTheme for styling
import { fonts, sizes } from "../../constants"; // Import constants for styling
import { Icon } from "../../assets/Icons/Index"; // Import Icon for search icon
import { useSafeAreaInsets } from "react-native-safe-area-context";
type AppStackParamList = {
  SearchResults: { query: string };
  Comments: { postId: string };
  FeedDetails: { postId: string };
  Profile: undefined;
  DetailsProfile: { userId: string };
};

type SearchResultsRouteProp = RouteProp<AppStackParamList, "SearchResults">;

interface FeedListProps {
  navigation?: any; // Optional navigation prop if needed
}

interface Post {
  id: string;
  user: string;
  location: string;
  userImage: string;
  image: string;
  caption: string;
  likes: number;
  comments: number;
  timePosted: string;
  isGroupPost: boolean;
  groupName: string;
  groupImage: string;
  mediaUrls: string[];
  userId: string;
  isLiked?: boolean;
  reaction?: string | null;
}

export const SearchResults: React.FC<FeedListProps> = ({ navigation }) => {
  const route = useRoute<SearchResultsRouteProp>();
  const { query } = route.params;
  const { token } = useAuth();
  const { theme } = useTheme();
  const navigationHook = useNavigation<NavigationProp<AppStackParamList>>();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>(query);
  const insets = useSafeAreaInsets();
  const formatPostData = (apiData: any[]): Post[] => {
    return apiData.map((post) => {
      const user = post.user || {};
      const group = post.group || null;

      return {
        id: post.id || post._id,
        userId: user._id || "",
        user: `${user.firstName || ""} ${user.lastName || ""}`.trim(),
        location: post.locationName || "",
        userImage: user.profileId?.profileImage || "",
        image: post.image ? `${baseUrl}/${post.image}` : "",
        caption: post.content || "",
        likes: post.likesCount || 0,
        comments: post.commentsCount || 0,
        timePosted: formatTimeAgo(post.createdAt),
        isGroupPost: !!post.groupId,
        groupName: group ? group.name || "" : "",
        groupImage: group ? group.profileImage || "" : "",
        mediaUrls: post.mediaUrls || [],
        isLiked: post.isLiked || false,
        reaction: post.reaction || null,
      };
    });
  };

  useEffect(() => {
    const loadPosts = async () => {
      try {
        setLoading(true);
        setError(null);
        const tokenToUse = token ?? undefined;
        const data = await RecherchePost(tokenToUse, query);

        if (Array.isArray(data) && data.length > 0) {
          const formattedPosts = formatPostData(data);

          setPosts(formattedPosts);
        } else {
          setError("No posts found for this search.");
        }
      } catch (err) {
        setError("Failed to load posts. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    if (query) {
      loadPosts();
    } else {
      setError("Please enter a search query.");
      setLoading(false);
    }
  }, [query, token]);

  // Handle search when search icon is pressed or Enter key is pressed
  const handleSearch = () => {
    if (searchQuery.trim().length > 0) {
      navigationHook.navigate("SearchResults", { query: searchQuery.trim() });
    } else {
      setError("Please enter a search query.");
    }
  };

  const renderPostItem = ({ item }: { item: Post }) => (
    <PostCard post={item} navigation={navigation} />
  );

  return (
    <View style={styles.container}>
      {/* Search Input */}
      <View
        style={[
          styles.searchBarContainer,
          { backgroundColor: theme.background },
        ]}
      >
        <TextInput
          style={[styles.searchInput, { color: theme.text }]}
          placeholder="Search by user name"
          placeholderTextColor={theme.placeholder || "#888"}
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmitEditing={handleSearch} // Trigger search on Enter key
        />
        <TouchableOpacity
          style={styles.searchIconContainer}
          onPress={handleSearch}
        >
          <Icon name="search" size={20} color={theme.text || "#888"} />
        </TouchableOpacity>
        {searchQuery.length > 0 && (
          <TouchableOpacity
            style={styles.clearIconContainer}
            onPress={() => setSearchQuery("")}
          >
            <Icon name="close-circle" size={20} color={theme.text || "#888"} />
          </TouchableOpacity>
        )}
      </View>

      {/* Search Results */}
      <Text style={[styles.title, { color: theme.text }]}>
        Search Results for: {query}
      </Text>
      {loading ? (
        <Text style={{ color: theme.text }}>Loading...</Text>
      ) : error ? (
        <Text style={{ color: theme.error || "#ff0000" }}>{error}</Text>
      ) : (
        <FlatList
          data={posts}
          keyExtractor={(item) => item.id}
          renderItem={renderPostItem}
          ListEmptyComponent={
            <Text style={{ color: theme.text }}>No posts found.</Text>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
  },
  searchBarContainer: {
    flexDirection: "row",
    borderRadius: 25,
    marginTop: 20,
    marginBottom: 10,
    height: 40,
    alignItems: "center",
    paddingHorizontal: 20,

    paddingVertical: 2,
  },
  searchInput: {
    flex: 1,
    height: "100%",
    fontSize: 16,
    fontFamily: fonts.regular,
  },
  searchIconContainer: {
    padding: 5,
  },
  clearIconContainer: {
    padding: 5,
    marginLeft: 5,
  },
  title: {
    fontSize: sizes.text.regular,
    fontFamily: fonts.medium,
    marginBottom: 10,
  },
});

export default SearchResults;
