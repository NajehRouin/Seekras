import React from "react";
import { Modal, View, Text, Pressable, StyleSheet } from "react-native";
import { baseUrl } from "../../../utils/api";
import { useAuth } from "../../../stores/authStore";
import Toast from "react-native-toast-message";
type DeletePostProps = {
  visible: boolean;
  postId: string | null;
  onCancel: () => void;
  onConfirm: () => void; // appel pour recharger les données
};

const DeletePost: React.FC<DeletePostProps> = ({
  visible,
  postId,
  onCancel,
  onConfirm,
}) => {
  const [loading, setLoading] = React.useState(false);
  const { token } = useAuth();
  const deletePost = async () => {
    if (!postId) return;
    setLoading(true);

    try {
      const res = await fetch(`${baseUrl}/delete-post`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `${token}`,
        },
        body: JSON.stringify({ postId: postId }),
      });

      if (res.ok) {
        Toast.show({
          type: "success",
          text1: "Post deleted",
          text2: "Your post has been successfully deleted!",
        });
        onConfirm();
      } else {
        Toast.show({
          type: "error",
          text1: "Deletion failed",
          text2: "Something went wrong while deleting the post.",
        });
        onCancel();
      }
    } catch (err) {
      console.error("Error deleting post:", err);
      onCancel();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal transparent animationType="fade" visible={visible}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Confirm Deletion</Text>
          <Text style={styles.modalText}>
            Are you sure you want to delete this post?
          </Text>
          <View style={styles.modalButtons}>
            <Pressable
              style={[styles.modalButton, { backgroundColor: "#ccc" }]}
              onPress={onCancel}
            >
              <Text style={styles.modalButtonText}>Cancel</Text>
            </Pressable>
            <Pressable
              style={[styles.modalButton, { backgroundColor: "#E63946" }]}
              onPress={deletePost}
            >
              <Text style={styles.modalButtonText}>Yes, Delete</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default DeletePost;

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  modalContainer: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 20,
    width: "80%",
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },
  modalText: {
    fontSize: 14,
    color: "#333",
    marginBottom: 20,
    textAlign: "center",
  },
  modalButtons: {
    flexDirection: "row",
    gap: 10,
  },
  modalButton: {
    flex: 1,
    padding: 10,
    borderRadius: 6,
    alignItems: "center",
  },
  modalButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
