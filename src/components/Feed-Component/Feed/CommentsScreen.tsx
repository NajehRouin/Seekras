import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../../hooks/useTheme";
import { sizes, fonts } from "../../../constants";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useAuth } from "../../../stores/authStore";
import { formatTimeAgo } from "../../../utils/dateUtils";
import { baseUrl, createComment } from "../../../utils/api";

interface Comment {
  _id: string;
  userId: string;
  userImage: string;
  username: string;
  content: string;
  createdAt: string;
  replies?: Comment[];
  parentCommentId?: string | null;
  parentUsername?: string;
}

interface RouteParams {
  postId: string;
}

const CommentsScreen: React.FC = () => {
  const { theme } = useTheme();
  const navigation = useNavigation();
  const route = useRoute();
  const { postId } = route.params as RouteParams;
  const { user, token } = useAuth();

  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");

  const fetchComments = async () => {
    if (!token) {
      console.error("No token available for fetching comments");
      Alert.alert(
        "Error",
        "Authentication token missing. Please log in again."
      );
      return;
    }

    try {
      setIsLoading(true);
      const response = await fetch(`${baseUrl}/posts/${postId}/comments`, {
        headers: {
          Authorization: `${token}`,
        },
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch comments");
      }

      // Ajouter parentUsername aux réponses avec gestion défensive
      const commentsWithParentUsername = data.comments.map((comment: any) => {
        const repliesWithParent = (comment.replies || []).map((reply: any) => ({
          ...reply,
          parentUsername: comment.username || "Unknown User",
        }));
        return { ...comment, replies: repliesWithParent };
      });

      setComments(commentsWithParentUsername || []);
    } catch (error) {
      console.error("Error fetching comments:", error);
      Alert.alert("Error", "Failed to load comments. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [postId, token]);

  const handleAddComment = async (
    parentCommentId: string | null = null,
    content: string
  ) => {
    if (!content.trim() || !user?._id || !token) {
      Alert.alert(
        "Error",
        "Cannot add comment: Missing user, token, or content"
      );
      return;
    }

    try {
      setIsLoading(true);
      const response: CommentResponseData = await createComment({
        postId,
        parentCommentId,
        content,
        token,
      });

      const newCommentData = response.comment;

      // Trouver le nom d'utilisateur du commentaire parent pour les réponses
      let parentUsername = "Unknown User";
      if (parentCommentId) {
        const parentComment = comments.find((c) => c._id === parentCommentId);
        parentUsername = parentComment?.username || "Unknown User";
      }

      const newCommentObj: Comment = {
        _id: newCommentData._id,
        userId: newCommentData.userId,
        userImage: user?.profileId?.profileImage,
        username: user?.firstName,
        content: newCommentData.content,
        createdAt: newCommentData.createdAt,
        replies: newCommentData.replies || [],
        parentCommentId,
        parentUsername: parentCommentId ? parentUsername : undefined,
      };

      if (parentCommentId) {
        // Ajouter la réponse localement au commentaire parent
        setComments((prev) =>
          prev.map((comment) =>
            comment._id === parentCommentId
              ? {
                  ...comment,
                  replies: [...(comment.replies || []), newCommentObj],
                }
              : comment
          )
        );
      } else {
        // Ajouter un commentaire principal
        setComments((prev) => [...prev, newCommentObj]);
      }

      setNewComment("");
      setReplyText("");
      setReplyingTo(null);
    } catch (error) {
      console.error("Error adding comment:", error);
      Alert.alert("Error", "Failed to add comment. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const renderComment = ({
    item,
    parentUsername,
  }: {
    item: Comment;
    parentUsername?: string;
  }) => (
    <View
      style={[
        styles.commentContainer,
        item.parentCommentId && styles.replyContainer,
      ]}
    >
      <Image source={{ uri: item.userImage }} style={styles.commentUserImage} />
      <View style={styles.commentContent}>
        <Text style={[styles.commentUsername, { color: theme.text }]}>
          {item.username}
        </Text>
        {item.parentCommentId && item.parentUsername && (
          <Text style={[styles.replyIndicator, { color: theme.textSecondary }]}>
            Reply to {item.parentUsername}
          </Text>
        )}
        <Text style={[styles.commentText, { color: theme.text }]}>
          {item.content}
        </Text>
        <Text style={[styles.commentTime, { color: theme.textSecondary }]}>
          {formatTimeAgo(item.createdAt)}
        </Text>
        {user?._id !== item.userId && (
          <TouchableOpacity onPress={() => setReplyingTo(item._id)}>
            <Text style={[styles.replyText, { color: theme.accent }]}>
              Reply
            </Text>
          </TouchableOpacity>
        )}
        {replyingTo === item._id && (
          <View style={styles.replyInputContainer}>
            <TextInput
              style={[
                styles.replyInput,
                { color: theme.text, borderColor: theme.border },
              ]}
              value={replyText}
              onChangeText={setReplyText}
              placeholder="Write your reply..."
              placeholderTextColor={theme.textSecondary}
              multiline
            />
            <TouchableOpacity
              style={[
                styles.replySendButton,
                { backgroundColor: theme.accent },
              ]}
              onPress={() => handleAddComment(item._id, replyText)}
              disabled={isLoading}
            >
              <Ionicons name="send" size={sizes.icon.medium} color="#fff" />
            </TouchableOpacity>
          </View>
        )}
        {item.replies && item.replies.length > 0 && (
          <FlatList
            data={item.replies}
            renderItem={({ item: reply }) =>
              renderComment({ item: reply, parentUsername: item.username })
            }
            keyExtractor={(reply) => reply._id}
            style={styles.repliesContainer}
          />
        )}
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons
            name="arrow-back"
            size={sizes.icon.medium}
            color={theme.text}
          />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>
          Comments
        </Text>
        <View style={{ width: sizes.icon.medium }} />
      </View>

      <FlatList
        data={comments}
        renderItem={({ item }) => renderComment({ item })}
        keyExtractor={(item) => item._id}
        ListEmptyComponent={
          <Text style={[styles.emptyText, { color: theme.text }]}>
            No comments yet.
          </Text>
        }
        contentContainerStyle={styles.commentsList}
      />

      <View style={styles.inputContainer}>
        <Image
          source={{
            uri:
              user?.profileId?.profileImage || "https://via.placeholder.com/40",
          }}
          style={styles.inputUserImage}
        />
        <TextInput
          style={[
            styles.input,
            { color: theme.text, borderColor: theme.border },
          ]}
          value={newComment}
          onChangeText={setNewComment}
          placeholder="Write a comment..."
          placeholderTextColor={theme.textSecondary}
          multiline
        />
        <TouchableOpacity
          style={[styles.sendButton, { backgroundColor: theme.accent }]}
          onPress={() => handleAddComment(null, newComment)}
          disabled={isLoading}
        >
          <Ionicons name="send" size={sizes.icon.medium} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: sizes.spacing.medium,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: sizes.spacing.large,
    marginTop: sizes.spacing.small,
  },
  headerTitle: {
    fontSize: sizes.text.large,
    fontFamily: fonts.semiBold,
  },
  commentsList: {
    paddingBottom: sizes.spacing.large,
  },
  emptyText: {
    textAlign: "center",
    marginTop: sizes.spacing.large,
    fontFamily: fonts.regular,
  },
  commentContainer: {
    flexDirection: "row",
    marginBottom: sizes.spacing.medium,
    padding: sizes.spacing.small,
    backgroundColor: "#fff",
    borderRadius: 8,
  },
  replyContainer: {
    marginLeft: sizes.spacing.medium,
    backgroundColor: "#f9f9f9",
  },
  commentUserImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: sizes.spacing.small,
  },
  commentContent: {
    flex: 1,
  },
  commentUsername: {
    fontSize: sizes.text.regular,
    fontFamily: fonts.semiBold,
    marginBottom: 2,
  },
  replyIndicator: {
    fontSize: sizes.text.small,
    fontFamily: fonts.regular,
    fontStyle: "italic",
    marginBottom: 2,
  },
  commentText: {
    fontSize: sizes.text.label,
    fontFamily: fonts.regular,
    marginBottom: 4,
  },
  commentTime: {
    fontSize: sizes.text.extraSmall,
    fontFamily: fonts.regular,
  },
  replyText: {
    fontSize: sizes.text.small,
    fontFamily: fonts.regular,
    marginTop: 4,
  },
  repliesContainer: {
    marginLeft: sizes.spacing.medium,
    marginTop: sizes.spacing.small,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: sizes.spacing.small,
    borderTopWidth: 1,
    borderColor: "#ccc",
    marginBlockEnd: 28,
  },
  inputUserImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: sizes.spacing.small,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 20,
    padding: sizes.spacing.small,
    marginRight: sizes.spacing.small,
    minHeight: 40,
  },
  sendButton: {
    borderRadius: 20,
    padding: sizes.spacing.small,
  },
  replyInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: sizes.spacing.small,
    marginLeft: sizes.spacing.medium,
  },
  replyInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 20,
    padding: sizes.spacing.small,
    marginRight: sizes.spacing.small,
    minHeight: 40,
  },
  replySendButton: {
    borderRadius: 20,
    padding: sizes.spacing.small,
  },
});

export default CommentsScreen;
