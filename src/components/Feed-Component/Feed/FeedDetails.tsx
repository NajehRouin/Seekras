import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  Dimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../../hooks/useTheme";
import { sizes, fonts } from "../../../constants";
import { useRoute } from "@react-navigation/native";
import { PostCardStyles } from "../../../styles/Feed-Styles/PostCard";
import { baseUrl } from "../../../utils/api";
import axios from "axios";
import { formatTimeAgo } from "../../../utils/dateUtils";

const screenWidth = Dimensions.get("window").width;

interface RouteParams {
  postId: string;
}

interface UserProfile {
  _id: string;
  fullName: string;
  profileImage: string;
}

interface User {
  _id: string;
  firstName: string;
  profileId: UserProfile;
}

interface Post {
  _id: string;
  userId: User;
  groupId: string | null;
  title: string;
  content: string;
  image: string;
  mediaUrls: string[];
  postType: string;
  postCategoryId: string | null;
  visibility: string;
  locationName: string;
  active: boolean;
  peopleTag: User[];
  createdAt: string;
  updatedAt: string;
  id: string;
}

const FeedDetails = () => {
  const route = useRoute();
  const { postId } = route.params as RouteParams;
  const { theme } = useTheme();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollRef = useRef<ScrollView>(null);
  const modalScrollRef = useRef<ScrollView>(null);

  // Fetch post data
  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await axios.post(`${baseUrl}/postById`, { postId });
        if (response.data.success) {
          setPost(response.data.post);
        } else {
          setError("Failed to fetch post");
        }
      } catch (err) {
        setError("Error fetching post: " + (err as Error).message);
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [postId]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (error || !post) {
    return (
      <View style={styles.centered}>
        <Text>{error || "Post not found"}</Text>
      </View>
    );
  }

  const handleImagePress = (url: string, index?: number) => {
    setSelectedImageIndex(index ?? 0);
    setShowImageModal(true);
  };

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const scrollPosition = event.nativeEvent.contentOffset.x;
    const index = Math.round(scrollPosition / screenWidth);
    setActiveIndex(index);
  };

  const handleModalScroll = (
    event: NativeSyntheticEvent<NativeScrollEvent>
  ) => {
    const scrollPosition = event.nativeEvent.contentOffset.x;
    const index = Math.round(scrollPosition / screenWidth);
    setSelectedImageIndex(index);
  };

  // Format createdAt date
  const timePosted = formatTimeAgo(post.createdAt);

  // Images for modal
  const images = post.mediaUrls.length > 0 ? post.mediaUrls : [post.image];

  // Group peopleTag into pairs for display (max 2 per line)
  const peopleTagPairs = [];
  for (let i = 0; i < post.peopleTag.length; i += 2) {
    peopleTagPairs.push(post.peopleTag.slice(i, i + 2));
  }

  return (
    <View style={styles.container}>
      <View
        style={[PostCardStyles.postContainer, { backgroundColor: theme.card }]}
      >
        {/* Post Header */}
        <View style={PostCardStyles.header}>
          <Image
            source={{ uri: post.userId.profileId.profileImage }}
            style={PostCardStyles.profileImage}
          />
          <View style={PostCardStyles.userInfo}>
            <Text
              style={[
                PostCardStyles.userName,
                {
                  color: theme.text,
                  fontFamily: fonts.semiBold,
                  fontSize: sizes.text.regular,
                },
              ]}
            >
              {post.userId.profileId.fullName}
            </Text>
            <View style={PostCardStyles.locationContainer}>
              <Ionicons
                name="location-outline"
                size={sizes.icon.small}
                color={theme.text}
              />
              <Text
                style={[
                  PostCardStyles.location,
                  {
                    color: theme.text,
                    fontFamily: fonts.regular,
                    fontSize: sizes.text.extraSmall,
                  },
                ]}
              >
                {post.locationName} • {timePosted}
              </Text>
            </View>
          </View>
        </View>

        {/* Caption */}
        <Text
          style={[
            PostCardStyles.caption,
            {
              color: theme.text,
              fontFamily: fonts.regular,
              fontSize: sizes.text.label,
            },
          ]}
        >
          <Text
            style={{
              fontWeight: "bold",
              fontFamily: fonts.semiBold,
              fontSize: sizes.text.caption,
            }}
          >
            {post.userId.profileId.fullName}:{" "}
          </Text>
          {post.content}
        </Text>

        {/* People Tagged */}
        {post.peopleTag.length > 0 && (
          <View style={styles.peopleTagContainer}>
            <Text
              style={[
                styles.peopleTagTitle,
                { color: theme.text, fontFamily: fonts.semiBold },
              ]}
            >
              People Tagged:
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.peopleTagScroll}
            >
              {peopleTagPairs.map((pair, pairIndex) => (
                <View key={pairIndex} style={styles.peopleTagPair}>
                  {pair.map((person, index) => (
                    <View key={index} style={styles.peopleTagItem}>
                      <Image
                        source={{ uri: person.profileId.profileImage }}
                        style={styles.peopleTagImage}
                      />
                      <Text
                        style={[
                          styles.peopleTagText,
                          {
                            color: "#007AFF", // Blue color
                            fontFamily: fonts.semiBold, // Bold
                          },
                        ]}
                      >
                        {person.profileId.fullName}
                      </Text>
                    </View>
                  ))}
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Post Images */}
        {post.mediaUrls.length > 0 ? (
          <>
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onScroll={handleScroll}
              scrollEventThrottle={16}
              ref={scrollRef}
            >
              {post.mediaUrls.map((url, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => handleImagePress(url, index)}
                >
                  <Image
                    source={{ uri: `${baseUrl}${url}` }}
                    style={PostCardStyles.imagesDetails}
                  />
                </TouchableOpacity>
              ))}
            </ScrollView>
            <View style={PostCardStyles.dotsContainer}>
              {post.mediaUrls.map((_, index) => (
                <View
                  key={index}
                  style={[
                    PostCardStyles.dot,
                    activeIndex === index && PostCardStyles.activeDot,
                  ]}
                />
              ))}
            </View>
          </>
        ) : (
          <TouchableOpacity onPress={() => handleImagePress(post.image)}>
            <Image
              source={{ uri: `${baseUrl}${post.image}` }}
              style={PostCardStyles.postImage}
            />
          </TouchableOpacity>
        )}

        {/* Image Modal */}
        <Modal
          visible={showImageModal}
          transparent={true}
          animationType="fade"
          onRequestClose={() => setShowImageModal(false)}
        >
          <View style={styles.imageModalContainer}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowImageModal(false)}
            >
              <Ionicons name="close" size={30} color="#fff" />
            </TouchableOpacity>
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onScroll={handleModalScroll}
              scrollEventThrottle={16}
              ref={modalScrollRef}
              contentOffset={{ x: selectedImageIndex * screenWidth, y: 0 }}
            >
              {images.map((url, index) => (
                <Image
                  key={index}
                  source={{ uri: `${baseUrl}${url}` }}
                  style={styles.fullScreenImage}
                  resizeMode="contain"
                />
              ))}
            </ScrollView>
            {images.length > 1 && (
              <View style={styles.modalDotsContainer}>
                {images.map((_, index) => (
                  <View
                    key={index}
                    style={[
                      styles.modalDot,
                      selectedImageIndex === index && styles.modalActiveDot,
                    ]}
                  />
                ))}
              </View>
            )}
          </View>
        </Modal>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  peopleTagContainer: {
    marginVertical: 8,
    paddingHorizontal: 16,
  },
  peopleTagTitle: {
    fontSize: sizes.text.regular,
    marginBottom: 8,
  },
  peopleTagScroll: {
    paddingVertical: 8,
  },
  peopleTagPair: {
    marginRight: 16,
  },
  peopleTagItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  peopleTagImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 8,
  },
  peopleTagText: {
    fontSize: sizes.text.small,
  },
  imageModalContainer: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.9)",
    justifyContent: "center",
    alignItems: "center",
  },
  fullScreenImage: {
    width: screenWidth,
    height: "100%",
  },
  closeButton: {
    position: "absolute",
    top: 40,
    right: 20,
    zIndex: 1,
    padding: 10,
  },
  modalDotsContainer: {
    position: "absolute",
    bottom: 20,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  modalDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255, 255, 255, 0.5)",
    marginHorizontal: 4,
  },
  modalActiveDot: {
    backgroundColor: "#fff",
  },
});

export default FeedDetails;
