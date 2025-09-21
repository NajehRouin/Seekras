import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Animated,
  Pressable,
  TextInput,
  ScrollView,
  Dimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../../hooks/useTheme";
import { sizes, fonts } from "../../../constants";
import { useNavigation, NavigationProp } from "@react-navigation/native";
import { PostCardStyles } from "../../../styles/Feed-Styles/PostCard";
import { baseUrl } from "../../../utils/api";
import { useAuth } from "../../../stores/authStore";

const screenWidth = Dimensions.get("window").width;

// Types
type AppStackParamList = {
  Comments: { postId: string };
  FeedDetails: { postId: string };
  Profile: undefined;
  DetailsProfile: { userId: string };
};

interface PostCardProps {
  post: {
    id: string;
    userImage: string;
    user: string;
    location: string;
    timePosted: string;
    image: string;
    caption: string;
    likes: number;
    comments: number;
    isGroupPost?: boolean;
    groupName?: string;
    groupImage?: string;
    mediaUrls: string[];
    isLiked?: boolean;
    reaction?: string | null;
    userId?: string; // Added userId to post interface
  };
  navigation: NavigationProp<AppStackParamList, "Comments">;
}

const PostCard: React.FC<PostCardProps> = ({ post, navigation }) => {
  const { user, token } = useAuth();
  const { theme } = useTheme();
  const nav =
    useNavigation<
      NavigationProp<
        AppStackParamList,
        "Comments" | "Profile" | "DetailsProfile"
      >
    >();
  const navFeed =
    useNavigation<NavigationProp<AppStackParamList, "FeedDetails">>();
  const [showMenu, setShowMenu] = useState(false);
  const [showReactions, setShowReactions] = useState(false);
  const [likeCount, setLikeCount] = useState(post.likes);
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareMessage, setShareMessage] = useState("");
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollRef = useRef<ScrollView>(null);
  const modalScrollRef = useRef<ScrollView>(null);
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const [isLiked, setIsLiked] = useState(post.isLiked || false);
  const [selectedReaction, setSelectedReaction] = useState<string | null>(
    post.reaction || null
  );
  const reactions = [
    { emoji: "🔥", name: "Fire" },
    { emoji: "👏", name: "Clap" },
    { emoji: "😲", name: "Wow" },
    { emoji: "😄", name: "Happy" },
  ];

  //

  // Check if user has already liked the post
  const checkIfLiked = async () => {
    if (!user || !token) return;
    try {
      const response = await fetch(`${baseUrl}/posts/${post.id}/like`, {
        method: "GET",
        headers: {
          Authorization: `${token}`,
          "Content-Type": "application/json",
        },
      });
      const data = await response.json();
      if (data.success && data.isLiked) {
        setIsLiked(true);
        setSelectedReaction(data.reaction || "🔥");
      }
    } catch (error) {
      console.error("Erreur lors de la vérification du like:", error);
    }
  };

  useEffect(() => {
    checkIfLiked();
  }, [post.id, user, token]);

  // Function to like/unlike a post
  const toggleLike = async (reaction: string = "🔥") => {
    if (!user || !token) {
      alert("Vous devez être connecté pour liker un post.");
      return;
    }

    try {
      const response = await fetch(`${baseUrl}/posts/like`, {
        method: "POST",
        headers: {
          Authorization: ` ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          postId: post.id,
          reaction,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        if (data.message.includes("unliked")) {
          setIsLiked(false);
          setSelectedReaction(null);
          setLikeCount((prev) => prev - 1);
        } else {
          setIsLiked(true);
          setSelectedReaction(reaction);
          setLikeCount((prev) => prev + 1);
        }
      } else {
        throw new Error(data.message || "Erreur lors de l'action like/unlike");
      }
    } catch (error) {
      console.error("Erreur lors du like/unlike:", error);
      alert("Une erreur est survenue. Veuillez réessayer.");
    }
  };

  const toggleMenu = () => {
    setShowMenu(!showMenu);
  };

  const handleViewDetails = () => {
    setShowMenu(false);
    navFeed.navigate("FeedDetails", { postId: post.id });
  };

  const handleLongPress = () => {
    setShowReactions(true);
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 5,
      useNativeDriver: true,
    }).start();
  };

  const handleReaction = (reaction: string, name: string) => {
    toggleLike(reaction);
    setShowReactions(false);
    scaleAnim.setValue(0);
  };

  const handleLikePress = () => {
    toggleLike();
  };

  const handleNavigateProfil = () => {
    if (post.userId && user?._id === post.userId) {
      nav.navigate("Profile");
    } else if (post.userId) {
      nav.navigate("DetailsProfile", { userId: post.userId });
    }
  };

  const closeReactions = () => {
    setShowReactions(false);
    scaleAnim.setValue(0);
  };

  const handleSharePress = () => {
    setShowShareModal(true);
  };

  const handleShare = () => {
    console.log("Partage du post avec le message:", shareMessage);
    setShowShareModal(false);
    setShareMessage("");
  };

  const handleImagePress = (url: string, index?: number) => {
    if (Array.isArray(post.mediaUrls) && post.mediaUrls.length > 0) {
      setSelectedImageIndex(index ?? 0);
    } else {
      setSelectedImageIndex(0);
    }
    setShowImageModal(true);
  };

  const handleModalScroll = (
    event: NativeSyntheticEvent<NativeScrollEvent>
  ) => {
    const scrollPosition = event.nativeEvent.contentOffset.x;
    const index = Math.round(scrollPosition / screenWidth);
    setSelectedImageIndex(index);
  };

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const scrollPosition = event.nativeEvent.contentOffset.x;
    const index = Math.round(scrollPosition / screenWidth);
    setActiveIndex(index);
  };

  const images =
    Array.isArray(post.mediaUrls) && post.mediaUrls.length > 0
      ? post.mediaUrls
      : [post.image];

  return (
    <View
      style={[
        PostCardStyles.postContainer,
        {
          backgroundColor: theme.card,
          ...(post.isGroupPost && PostCardStyles.groupPostContainer),
        },
      ]}
    >
      {/* Group Header */}
      {post.isGroupPost && (
        <View style={PostCardStyles.groupHeader}>
          {post.groupImage ? (
            <Image
              source={{ uri: post.groupImage }}
              style={PostCardStyles.groupImage}
            />
          ) : (
            <View
              style={[
                PostCardStyles.groupImageFallback,
                { backgroundColor: theme.accent },
              ]}
            >
              <Text style={PostCardStyles.groupImageFallbackText}>
                {post.groupName?.charAt(0) || "G"}
              </Text>
            </View>
          )}
          <View style={PostCardStyles.groupInfo}>
            <Text
              style={[
                PostCardStyles.groupName,
                { color: theme.text, fontFamily: fonts.semiBold, fontSize: 11 },
              ]}
            >
              {post.isGroupPost
                ? `${post.user.charAt(0)}/${post.groupName}`
                : post.user}
            </Text>
          </View>
          <TouchableOpacity>
            <Ionicons
              name="ellipsis-horizontal"
              size={sizes.icon.medium}
              color={theme.text}
            />
          </TouchableOpacity>
        </View>
      )}

      {/* Post Header */}
      <View style={PostCardStyles.header}>
        {!post.isGroupPost && (
          <TouchableOpacity onPress={handleNavigateProfil}>
            <Image
              source={{ uri: post.userImage }}
              style={PostCardStyles.profileImage}
            />
          </TouchableOpacity>
        )}
        {!post.isGroupPost && (
          <View style={PostCardStyles.userInfo}>
            <Text
              style={[
                PostCardStyles.userName,
                {
                  color: theme.text,
                  fontFamily: fonts.semiBold,
                  fontSize: sizes.text.regular,
                  ...(post.isGroupPost ? { paddingLeft: 2 } : {}),
                },
              ]}
            >
              {post.user}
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
                {post.location} • {post.timePosted}
              </Text>
            </View>
          </View>
        )}
        {!post.isGroupPost && (
          <View style={{ position: "relative" }}>
            <TouchableOpacity onPress={toggleMenu}>
              <Ionicons
                name="ellipsis-horizontal"
                size={sizes.icon.medium}
                color={theme.text}
              />
            </TouchableOpacity>
            {showMenu && (
              <View style={PostCardStyles.menu}>
                <TouchableOpacity onPress={handleViewDetails}>
                  <Text style={PostCardStyles.menuItem}>Details</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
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
          - {post.isGroupPost ? `/${post.user}` : post.user}
          {" : "}
        </Text>
        {post.caption}
      </Text>

      {/* Post Images */}
      {Array.isArray(post.mediaUrls) && post.mediaUrls.length > 0 ? (
        <>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={handleScroll}
            scrollEventThrottle={16}
            ref={scrollRef}
          >
            {post.mediaUrls.slice(0, 4).map((url, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => handleImagePress(url, index)}
              >
                <Image
                  source={{ uri: `${baseUrl}${url}` }}
                  style={PostCardStyles.imagesGallery}
                />
              </TouchableOpacity>
            ))}
          </ScrollView>
          <View style={PostCardStyles.dotsContainer}>
            {post.mediaUrls.slice(0, 5).map((_, index) => (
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
            source={{ uri: post.image }}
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

      {/* Like Counter */}
      {likeCount > 0 && (
        <View style={PostCardStyles.reactionCounter}>
          <View style={PostCardStyles.reactionIcons}>
            {reactions
              .filter((r) => r.emoji === selectedReaction)
              .map((reaction, index) => (
                <View
                  key={index}
                  style={[
                    PostCardStyles.reactionIcon,
                    { backgroundColor: theme.inputBackground },
                  ]}
                >
                  <Text>{reaction.emoji}</Text>
                </View>
              ))}
          </View>
          <Text
            style={[PostCardStyles.reactionCountText, { color: theme.text }]}
          >
            {likeCount}
          </Text>
        </View>
      )}

      {/* Actions (Like, Comment, Share) */}
      <View style={PostCardStyles.actions}>
        <TouchableOpacity
          style={PostCardStyles.actionButton}
          onPress={handleLikePress}
          onLongPress={handleLongPress}
          delayLongPress={300}
        >
          {isLiked && selectedReaction ? (
            <Text style={{ fontSize: 16, marginRight: 5 }}>
              {selectedReaction}
            </Text>
          ) : (
            <Ionicons
              name="heart-outline"
              size={sizes.icon.medium}
              color={theme.text}
            />
          )}
          <Text
            style={[
              PostCardStyles.actionText,
              {
                color: theme.text,
                fontFamily: fonts.regular,
                fontSize: sizes.text.small,
              },
            ]}
          >
            {isLiked ? "Unlike" : "Like"}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={PostCardStyles.actionButton}
          onPress={() => nav.navigate("Comments", { postId: post.id })}
        >
          <Ionicons
            name="chatbubble-outline"
            size={sizes.icon.medium}
            color={theme.text}
          />
          <Text
            style={[
              PostCardStyles.actionText,
              {
                color: theme.text,
                fontFamily: fonts.regular,
                fontSize: sizes.text.small,
              },
            ]}
          >
            {post.comments > 0 ? `${post.comments} Comments` : "Comment"}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={PostCardStyles.actionButton}
          onPress={handleSharePress}
        >
          <Ionicons
            name="share-social-outline"
            size={sizes.icon.medium}
            color={theme.text}
          />
          <Text
            style={[
              PostCardStyles.actionText,
              {
                color: theme.text,
                fontFamily: fonts.regular,
                fontSize: sizes.text.small,
              },
            ]}
          >
            Share
          </Text>
        </TouchableOpacity>
      </View>

      {/* Reaction Modal */}
      <Modal
        visible={showReactions}
        transparent={true}
        animationType="none"
        onRequestClose={closeReactions}
      >
        <Pressable style={PostCardStyles.modalOverlay} onPress={closeReactions}>
          <Animated.View
            style={[
              PostCardStyles.reactionPanel,
              {
                transform: [{ scale: scaleAnim }],
                backgroundColor: theme.card,
              },
            ]}
          >
            {reactions.map((reaction, index) => (
              <TouchableOpacity
                key={index}
                style={PostCardStyles.reactionButton}
                onPress={() => handleReaction(reaction.emoji, reaction.name)}
              >
                <Text style={PostCardStyles.reactionEmoji}>
                  {reaction.emoji}
                </Text>
                <Text
                  style={[PostCardStyles.reactionName, { color: theme.text }]}
                >
                  {reaction.name}
                </Text>
              </TouchableOpacity>
            ))}
          </Animated.View>
        </Pressable>
      </Modal>

      {/* Share Modal */}
      <Modal
        visible={showShareModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowShareModal(false)}
      >
        <View style={PostCardStyles.modalOverlay}>
          <View
            style={[PostCardStyles.shareModal, { backgroundColor: theme.card }]}
          >
            <View style={PostCardStyles.shareHeader}>
              <Text style={[PostCardStyles.shareTitle, { color: theme.text }]}>
                Share Post
              </Text>
              <TouchableOpacity onPress={() => setShowShareModal(false)}>
                <Ionicons name="close" size={24} color={theme.text} />
              </TouchableOpacity>
            </View>
            <View style={PostCardStyles.shareContent}>
              <View style={PostCardStyles.userShareInfo}>
                <Image
                  source={{ uri: post.userImage }}
                  style={PostCardStyles.shareUserImage}
                />
                <Text
                  style={[PostCardStyles.shareUserName, { color: theme.text }]}
                >
                  You
                </Text>
              </View>
              <TextInput
                style={[
                  PostCardStyles.shareInput,
                  { color: theme.text, borderColor: theme.border },
                ]}
                placeholder="Write something..."
                placeholderTextColor={theme.text}
                multiline
                value={shareMessage}
                onChangeText={setShareMessage}
              />
              <View style={PostCardStyles.postPreview}>
                <Image
                  source={{ uri: post.image }}
                  style={PostCardStyles.previewImage}
                />
                <View style={PostCardStyles.previewContent}>
                  <Text
                    style={[PostCardStyles.previewUser, { color: theme.text }]}
                  >
                    {post.isGroupPost
                      ? `${post.groupName} • /${post.user}`
                      : post.user}
                  </Text>
                  <Text
                    style={[
                      PostCardStyles.previewCaption,
                      { color: theme.text },
                    ]}
                    numberOfLines={2}
                  >
                    {post.caption}
                  </Text>
                </View>
              </View>
              <View style={PostCardStyles.shareOptions}>
                <Text
                  style={[
                    PostCardStyles.shareOptionTitle,
                    { color: theme.text },
                  ]}
                >
                  Share to:
                </Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <TouchableOpacity
                    style={[
                      PostCardStyles.shareOption,
                      { backgroundColor: theme.border },
                    ]}
                  >
                    <Ionicons
                      name="globe-outline"
                      size={20}
                      color={theme.text}
                    />
                    <Text
                      style={[
                        PostCardStyles.shareOptionText,
                        { color: theme.text },
                      ]}
                    >
                      Public
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      PostCardStyles.shareOption,
                      { backgroundColor: theme.border },
                    ]}
                  >
                    <Ionicons
                      name="people-outline"
                      size={20}
                      color={theme.text}
                    />
                    <Text
                      style={[
                        PostCardStyles.shareOptionText,
                        { color: theme.text },
                      ]}
                    >
                      Friends
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      PostCardStyles.shareOption,
                      { backgroundColor: theme.border },
                    ]}
                  >
                    <Ionicons
                      name="chatbubbles-outline"
                      size={20}
                      color={theme.text}
                    />
                    <Text
                      style={[
                        PostCardStyles.shareOptionText,
                        { color: theme.text },
                      ]}
                    >
                      Message
                    </Text>
                  </TouchableOpacity>
                </ScrollView>
              </View>
            </View>
            <TouchableOpacity
              style={[
                PostCardStyles.shareButton,
                { backgroundColor: theme.accent },
              ]}
              onPress={handleShare}
            >
              <Text style={PostCardStyles.shareButtonText}>Share Now</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

// Styles for image modal
const styles = StyleSheet.create({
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

export default PostCard;
