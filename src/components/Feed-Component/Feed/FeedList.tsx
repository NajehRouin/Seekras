import React, { useState, useEffect, useCallback } from "react"; // Ajoute useCallback
import { FlatList, View, ListRenderItem } from "react-native";
import PostCard from "./PostCard";
import { useTheme } from "../../../hooks/useTheme";
import { formatTimeAgo } from "../../../utils/dateUtils";
import Loader from "../../Reusables-Component/Loader";
import ErrorText from "../../Reusables-Component/ErrorText";
import { FeedStyles } from "../../../styles/Feed-Styles/Feed";
import { baseUrl, fetchPosts } from "../../../utils/api";
import { useFocusEffect } from "@react-navigation/native"; // Importe useFocusEffect
import { useAuth } from "../../../stores/authStore";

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
  mediaUrls: [];
}

interface FeedListProps {
  navigation?: any; // Optional navigation prop if needed
}

export const FeedList: React.FC<FeedListProps> = ({ navigation }) => {
  const { theme } = useTheme();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { token } = useAuth();
  // Function to format the API data to match your PostCard component requirements
  const formatPostData = (apiData: any[]): Post[] => {
    return apiData.map((post) => {
      const user = post.user || {};
      const group = post.group || null;

      return {
        id: post.id || post._id,
        userId: user._id || "", // Add userId
        user: `${user.firstName || ""} ${user.lastName || ""}`.trim(),
        location: post.locationName,
        userImage: user.profileId?.profileImage,
        image: `${baseUrl}/${post?.image}`,
        caption: post.content || "",
        likes: post.likesCount || 0,
        comments: post.commentsCount || 0,
        timePosted: formatTimeAgo(post.createdAt),
        isGroupPost: !!post.groupId,
        groupName: group ? group.name || "" : "",
        groupImage: group ? group.profileImage || "" : "",
        mediaUrls: post.mediaUrls,
        isLiked: post.isLiked || false,
        reaction: post.reaction || null,
      };
    });
  };

  // Load posts from the backend
  const loadPosts = async (): Promise<void> => {
    try {
      setLoading(true);
      setError(null);

      const data = await fetchPosts({ token });

      if (data.success && data.posts) {
        const formattedPosts: Post[] = formatPostData(data.posts);
        setPosts(formattedPosts);
      } else {
        setError("Failed to load posts. Please try again later.");
      }
    } catch (err) {
      setError("Failed to load posts. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  // Reload data when the screen is focused
  useFocusEffect(
    useCallback(() => {
      loadPosts();
    }, []) // Empty dependency array ensures it runs only on focus
  );

  // Initial load on mount
  useEffect(() => {
    loadPosts();
  }, []);

  // Render each post item
  const renderPostItem: ListRenderItem<Post> = ({ item }) => (
    <PostCard post={item} navigation={navigation} />
  );

  // Loading state
  if (loading && posts.length === 0) {
    return (
      <Loader
        text="Loading posts"
        pulsating={true}
        size="large"
        color={theme.primary}
        timeout={10000}
        onTimeout={() => {
          setLoading(false);
          setError(
            "Loading timed out. Please check your connection and try again."
          );
        }}
      />
    );
  }

  // Error state
  if (error && posts.length === 0) {
    return (
      <ErrorText
        message={error}
        color={theme.error}
        onRetry={loadPosts}
        retryText="Reload Posts"
        autoHide={false}
        showRetryTimer={true}
        retryAfter={3000}
        maxRetries={5}
      />
    );
  }

  return (
    <FlatList
      data={posts}
      keyExtractor={(item) => item.id}
      renderItem={renderPostItem}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={FeedStyles.feedContent}
      refreshing={loading}
      onRefresh={loadPosts}
      ListEmptyComponent={
        <ErrorText
          message="No posts found. Try refreshing or check back later."
          color={theme.text}
          onRetry={loadPosts}
          retryText="Refresh"
        />
      }
    />
  );
};

export default FeedList;
