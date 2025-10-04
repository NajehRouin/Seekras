import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  TextInput,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";

import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { AppStackParamList } from "../../types/navigation";
import {
  baseUrl,
  deleteMembre,
  inforgroupe,
  getListUser,
  addMembreGroupe,
  updateGroupe,
} from "../../utils/api";
import { useAuth } from "../../stores/authStore";
import { Icon } from "../../assets/Icons/Index";
import { profilIcon } from "../../assets/Index";

// Types
interface Member {
  _id: string;
  firstName: string;
  profileId: {
    _id: string;
    fullName: string;
    profileImage: string;
  };
}

interface Groupe {
  _id: string;
  name: string;
  image: string;
  creatorId: Member;
  members: Member[];
  createdAt: string;
  active: boolean;
  updatedAt: string;
  __v: number;
}

interface SelectedImage {
  uri: string;
  fileName?: string;
  mimeType?: string;
}

type RootStackParamList = {
  Profile: undefined;
  DetailsProfile: { userId: string };
};

// Props
interface InfoGroupeScreenProps {
  navigation: NativeStackNavigationProp<AppStackParamList, "InfoGroupe">;
}

type InfoGroupeScreenRouteProp = RouteProp<AppStackParamList, "InfoGroupe">;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const InfoGroupeScreen: React.FC<InfoGroupeScreenProps> = ({ navigation }) => {
  const route = useRoute<InfoGroupeScreenRouteProp>();
  const { groupeId } = route.params;
  const [error, setError] = useState<string | null>(null);
  const [groupe, setGroupe] = useState<Groupe | null>(null);
  const navigate = useNavigation<NavigationProp>();
  // Modal ajouter membre
  const [isModalVisible, setModalVisible] = useState(false);
  const [nonMembers, setNonMembers] = useState<Member[]>([]);
  const [loadingNonMembers, setLoadingNonMembers] = useState(false);

  // Modal édition
  const [isEditModalVisible, setEditModalVisible] = useState(false);
  const [editName, setEditName] = useState("");
  const [editImage, setEditImage] = useState<SelectedImage | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { user } = useAuth();

  // Récupérer les infos du groupe
  const getInfoGroupe = async () => {
    if (!groupeId) {
      setError("groupe id manquante");
      return;
    }
    try {
      const response = await inforgroupe(groupeId);
      setGroupe(response);
      setEditName(response.name);
    } catch (err) {
      setError("Erreur lors du chargement des infos du groupe");
      console.error(err);
    }
  };

  // Supprimer un membre (réservé à l'admin)
  const deletMembre = async (userId: string) => {
    if (!groupeId) {
      setError("groupe id manquante");
      return;
    }
    try {
      await deleteMembre(groupeId, userId);
      getInfoGroupe();
    } catch (err) {
      setError("Erreur lors de la suppression du membre");
      console.error(err);
    }
  };

  // Handle navigation to profile screen
  const navigateToProfile = (userId: string) => {
    if (userId && user?._id === userId) {
      navigate.navigate("Profile");
    } else {
      navigate.navigate("DetailsProfile", { userId });
    }
  };
  // Charger les non-membres
  const loadNonMembers = async () => {
    setLoadingNonMembers(true);
    try {
      if (!groupeId) {
        setError("groupe id manquante");
        return;
      }
      const data = await getListUser(groupeId);
      if (Array.isArray(data)) {
        const currentMemberIds = groupe?.members.map((m) => m._id) || [];
        const filteredNonMembers = data.filter(
          (user) => !currentMemberIds.includes(user._id)
        );
        setNonMembers(filteredNonMembers);
      } else {
        throw new Error("Format de données invalide");
      }
    } catch (err: any) {
      setError("Erreur lors du chargement des utilisateurs disponibles");
      console.error(err);
    } finally {
      setLoadingNonMembers(false);
    }
  };

  // Ajouter un membre
  const handleAddMember = async (userId: string) => {
    try {
      if (!groupeId) {
        setError("groupe id manquante");
        return;
      }
      await addMembreGroupe(groupeId, userId);
      setModalVisible(false);
      getInfoGroupe();
    } catch (err) {
      setError("Erreur lors de l'ajout du membre");
      console.error(err);
    }
  };

  // Sélectionner une image
  const pickImage = async () => {
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert(
        "Permission refusée",
        "Autorisez l'accès à la galerie pour changer l'image."
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      const asset = result.assets[0];
      setEditImage({
        uri: asset.uri,
        fileName: asset.fileName || `image-${Date.now()}.jpg`,
        mimeType: asset.mimeType || "image/jpeg",
      });
    }
  };

  // Mettre à jour le groupe
  const handleUpdateGroupe = async () => {
    if (!groupeId || !editName) {
      Alert.alert("Erreur", "Le nom du groupe est requis.");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: { name?: string; image?: SelectedImage | null } = {};

      if (editName !== groupe?.name) {
        payload.name = editName;
      }

      if (editImage) {
        payload.image = editImage;
      }

      if (Object.keys(payload).length === 0) {
        setEditModalVisible(false);
        return;
      }

      await updateGroupe(groupeId, payload);
      await getInfoGroupe();
      setEditModalVisible(false);
      Alert.alert("Succès", "Groupe mis à jour avec succès !");
    } catch (err: any) {
      Alert.alert("Erreur", err.message || "Échec de la mise à jour");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 👇 NOUVEAU : Quitter le groupe
  const leaveGroup = async () => {
    if (!groupeId || !user?._id) return;
    const response = await deleteMembre(groupeId, user._id);

    navigation.navigate("group");
  };

  useEffect(() => {
    getInfoGroupe();
  }, [groupeId]);

  if (!groupe) {
    return (
      <View style={styles.container}>
        <Text>Chargement...</Text>
      </View>
    );
  }

  const formattedDate = new Date(groupe.createdAt).toLocaleDateString("fr-FR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const renderMember = ({ item }: { item: Member }) => {
    const isCurrentUser = item._id === user?._id;
    const isAdmin = user?._id === groupe.creatorId._id;

    return (
      <View style={styles.memberItem}>
        <TouchableOpacity
          style={styles.memberTouchable}
          onPress={() => navigateToProfile(item._id)}
          activeOpacity={0.8}
        >
          <Image
            source={
              item.profileId.profileImage
                ? { uri: item.profileId.profileImage }
                : profilIcon
            }
            style={styles.memberAvatar}
          />
          <Text style={styles.memberName}>{item.profileId.fullName}</Text>
        </TouchableOpacity>

        {isAdmin && !isCurrentUser && (
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => {
              deletMembre(item._id);
            }}
          >
            <Icon name="trash-outline" size={18} color="#d10d0dff" />
          </TouchableOpacity>
        )}
        {isCurrentUser && !isAdmin && (
          <TouchableOpacity style={styles.leaveButton} onPress={leaveGroup}>
            <Icon name="exit-outline" size={18} color="#d10d0dff" />
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const renderHeader = () => {
    const isAdmin = user?._id === groupe.creatorId._id;

    return (
      <>
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: `${groupe.image}` }}
            style={styles.groupeImage}
          />

          {isAdmin && (
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => {
                setEditName(groupe.name);
                setEditImage(null);
                setEditModalVisible(true);
              }}
            >
              <Icon name="pencil-outline" size={20} color="#007AFF" />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.infoContainer}>
          <Text style={styles.groupeName}>{groupe.name}</Text>
          <Text style={styles.groupeDate}>Créé le {formattedDate}</Text>
          <Text style={styles.adminText}>
            Admin : {groupe.creatorId.profileId.fullName}
          </Text>
        </View>

        <View style={styles.membersHeader}>
          <View style={styles.sectionTitleContainer}>
            <Text style={styles.sectionTitle}>
              Membres ({groupe.members.length})
            </Text>

            {isAdmin && (
              <TouchableOpacity
                onPress={() => {
                  setModalVisible(true);
                  loadNonMembers();
                }}
                style={styles.addButton}
              >
                <Icon name="add-circle-outline" size={24} color="#28a745" />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </>
    );
  };

  const renderNonMember = ({ item }: { item: Member }) => (
    <View style={styles.nonMemberItem}>
      <Image
        source={
          item.profileId.profileImage
            ? { uri: item.profileId.profileImage }
            : profilIcon
        }
        style={styles.memberAvatar}
      />
      <Text style={styles.memberName}>{item.profileId.fullName}</Text>
      <TouchableOpacity
        style={styles.addMemberButton}
        onPress={() => handleAddMember(item._id)}
      >
        <Text style={styles.addMemberButtonText}>Ajouter</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={groupe.members}
        keyExtractor={(item) => item._id}
        renderItem={renderMember}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={styles.flatListContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Modal d’ajout de membres */}
      <Modal
        visible={isModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Ajouter un membre</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Icon name="close-outline" size={24} color="#888" />
              </TouchableOpacity>
            </View>

            {loadingNonMembers ? (
              <ActivityIndicator
                size="large"
                color="#007AFF"
                style={styles.loader}
              />
            ) : nonMembers.length > 0 ? (
              <FlatList
                data={nonMembers}
                keyExtractor={(item) => item._id}
                renderItem={renderNonMember}
                showsVerticalScrollIndicator={false}
                style={styles.modalList}
              />
            ) : (
              <Text style={styles.emptyText}>
                {groupe?.members.length >= 100
                  ? "Le groupe est complet"
                  : "Tous les utilisateurs sont déjà dans ce groupe"}
              </Text>
            )}
          </View>
        </View>
      </Modal>

      {/* Modal d’édition du groupe */}
      <Modal
        visible={isEditModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.editModalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Modifier le groupe</Text>
              <TouchableOpacity onPress={() => setEditModalVisible(false)}>
                <Icon name="close-outline" size={24} color="#888" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity onPress={pickImage} style={styles.imagePicker}>
              <Image
                source={{
                  uri: editImage?.uri || `${groupe.image}`,
                }}
                style={styles.editImage}
              />
              <Text style={styles.changeImageText}>Changer l'image</Text>
            </TouchableOpacity>

            <TextInput
              style={styles.input}
              placeholder="Nom du groupe"
              value={editName}
              onChangeText={setEditName}
            />

            <TouchableOpacity
              style={[
                styles.submitButton,
                isSubmitting && styles.submitButtonDisabled,
              ]}
              onPress={handleUpdateGroupe}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.submitButtonText}>Modifier</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default InfoGroupeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  flatListContent: {
    paddingBottom: 30,
  },
  imageContainer: {
    alignItems: "center",
    paddingVertical: 20,
    backgroundColor: "#f5f5f5",
  },
  groupeImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: "#e0e0e0",
  },
  editButton: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "#fff",
    padding: 6,
    borderRadius: 12,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  infoContainer: {
    alignItems: "center",
    paddingVertical: 15,
  },
  groupeName: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
  },
  groupeDate: {
    fontSize: 14,
    color: "#777",
    marginTop: 5,
  },
  adminText: {
    fontSize: 14,
    color: "#555",
    marginTop: 5,
    fontStyle: "italic",
  },
  membersHeader: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  sectionTitleContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
  },
  addButton: {
    padding: 4,
  },
  memberItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },

  memberTouchable: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  memberAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 15,
  },
  memberName: {
    fontSize: 16,
    color: "#333",
    flex: 1,
  },
  deleteButton: {
    padding: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "white",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: "80%",
  },
  editModalContent: {
    backgroundColor: "white",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: "90%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  modalList: {
    maxHeight: 400,
  },
  nonMemberItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  addMemberButton: {
    backgroundColor: "#28a745",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginLeft: 10,
  },
  addMemberButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
  loader: {
    marginTop: 20,
  },
  emptyText: {
    textAlign: "center",
    color: "#888",
    marginTop: 20,
    fontSize: 16,
  },
  imagePicker: {
    alignItems: "center",
    marginVertical: 20,
  },
  editImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: "#ddd",
  },
  changeImageText: {
    marginTop: 10,
    color: "#007AFF",
    fontSize: 14,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 20,
  },
  submitButton: {
    backgroundColor: "#007AFF",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  submitButtonDisabled: {
    backgroundColor: "#ccc",
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },

  // 👇 Styles pour le bouton "Quitter le groupe"
  leaveGroupContainer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: "#eee",
    backgroundColor: "#fff",
  },
  leaveButton: {
    padding: 8,
  },
  leaveButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },
});
