import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  TextInput,
  Alert,
  Modal,
  ScrollView,
} from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { sizes } from "../../constants";
import { useTheme } from "../../hooks/useTheme";
import * as ImagePicker from "expo-image-picker";
import CustomInput from "../../components/Reusables-Component/CustomInput";
import { Icon } from "../../assets/Icons/Index";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AppStackParamList } from "../../types/navigation";
import { useAuth } from "../../stores/authStore";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { createGroup, findAllUsers } from "../../utils/api";
import Toast from "react-native-toast-message";
import { profilIcon } from "../../assets/Index";
interface User {
  id: string;
  name: string;
  avatar: string;
}

interface TaggedUsers {
  _id: string;
  firstName: string;
  profileId: {
    fullName: string;
    profileImage: string;
  };
}

type AddGrouptScreenProps = NativeStackScreenProps<
  AppStackParamList,
  "AddGroup"
>;

const AddGroup: React.FC<AddGrouptScreenProps> = ({ navigation }) => {
  const { theme } = useTheme();
  const { user, token } = useAuth();
  const [allUsers, setAllUsers] = useState<TaggedUsers[]>([]);
  const [image, setImage] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [membres, setMembres] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [membresModalVisible, setMembresModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState(""); // State for search input

  // Map API response to User interface
  const availableUsers: User[] = allUsers.map((user) => ({
    id: user._id,
    name: user.profileId.fullName,
    avatar: user.profileId.profileImage,
  }));

  // Filter users based on search query
  const filteredUsers = availableUsers.filter((user) =>
    user.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useFocusEffect(
    React.useCallback(() => {
      setName("");
      setMembres(user?._id ? [user._id] : []);
      setImage(null);
    }, [user?._id])
  );

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const data = await findAllUsers();
        setAllUsers(data);
      } catch (error) {
        console.error(
          "Erreur lors de la récupération des utilisateurs :",
          error
        );
      }
    };

    fetchUsers();
  }, []);

  const selectImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission denied",
        "Please allow access to your photo library"
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled && result.assets[0]) {
      setImage(result.assets[0]);
    }
  };

  const selectMembres = (userId: string) => {
    if (!membres.includes(userId)) {
      setMembres([...membres, userId]);
    }
  };

  const removeTeammate = (userId: string) => {
    setMembres(membres.filter((id) => id !== userId));
  };

  // Helper function to get display name
  const getDisplayName = (userId: string, name: string) => {
    return userId === user?._id ? `${name} (Admin)` : name;
  };

  const handleMembresSelection = () => {
    setMembresModalVisible(true);
  };

  const handleCreateGroup = async () => {
    // Implement group creation logic here (e.g., API call with name, membres, image)
    if (!image || !name || membres.length === 0) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }
    const response = await createGroup({
      image,
      name: name,
      members: membres,
      token: token || "",
    });
    if (response?.success) {
      Toast.show({
        type: "success",
        text1: "groupe created",
        text2: "groupe created successfully!",
      });
      navigation.goBack();
    }
  };

  return (
    <View style={styles.container}>
      {/* En-tête avec icône de caméra et input pour le nom du groupe */}
      <View style={styles.header}>
        <View style={styles.back}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Icon name="chevron-back" size={24} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Add Group</Text>
        </View>

        <TouchableOpacity
          style={styles.createButton}
          onPress={handleCreateGroup}
        >
          <Text style={styles.createButtonText}>Create</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.groupinfo}>
        <TouchableOpacity onPress={selectImage}>
          {image ? (
            <Image source={{ uri: image.uri }} style={styles.headerIcon} />
          ) : (
            <View style={styles.cameraCircle}>
              <MaterialIcons name="camera-alt" size={50} color="#18707E" />
            </View>
          )}
        </TouchableOpacity>

        <CustomInput
          placeholder="Enter group name"
          value={name}
          onChangeText={setName}
          containerStyle={styles.groupNameInput}
          inputStyle={{ color: theme.inputText }}
          placeholderStyle={{ color: "#4C4C4C" }}
        />
      </View>

      {/* Liste des membres */}
      <View style={styles.membersContainer}>
        <View style={styles.viewMember}>
          <Text style={styles.membersTitle}>{membres.length}</Text>
          <TouchableOpacity onPress={handleMembresSelection}>
            <MaterialIcons
              name="add"
              size={sizes.icon.large}
              color={theme.text}
            />
          </TouchableOpacity>
        </View>

        {/* Teammates Section */}
        <View style={styles.section}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            style={styles.teammatesContainer}
          >
            {membres.map((userId) => {
              const User = availableUsers.find((u) => u.id === userId);
              return (
                <View key={userId} style={styles.teammate}>
                  <View style={styles.teammateContainer}>
                    <Image
                      source={User?.avatar ? { uri: User?.avatar } : profilIcon}
                      style={styles.teammateAvatar}
                    />
                    {userId !== user?._id && (
                      <TouchableOpacity
                        style={styles.deleteIcon}
                        onPress={() => removeTeammate(userId)}
                      >
                        <Icon name="trash-outline" size={16} color="#fff" />
                      </TouchableOpacity>
                    )}
                  </View>
                  <Text style={styles.teammateName}>
                    {User ? getDisplayName(userId, User.name) : "Unknown"}
                  </Text>
                </View>
              );
            })}
          </ScrollView>
        </View>
      </View>

      <Modal
        animationType="slide"
        transparent={true}
        visible={membresModalVisible}
        onRequestClose={() => setMembresModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Members</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Search by name"
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor="#4C4C4C"
            />
            <FlatList
              data={filteredUsers}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.hobbyItem}
                  onPress={() => selectMembres(item.id)}
                >
                  <Image
                    source={item.avatar ? { uri: item.avatar } : profilIcon}
                    style={styles.hobbyImage}
                  />
                  <Text style={styles.hobbyText}>
                    {getDisplayName(item.id, item.name)}
                  </Text>
                </TouchableOpacity>
              )}
            />
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setMembresModalVisible(false)}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default AddGroup;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
    padding: 10,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    marginBottom: 10,
    borderBottomColor: "#EAECEF",
    justifyContent: "space-between",
  },

  back: {
    flexDirection: "row",
    alignItems: "center",
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#000",
  },
  createButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: "#18707E",

    borderRadius: 5,
  },
  createButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "500",
  },
  groupinfo: {
    flexDirection: "column",
    alignItems: "center",
    marginBottom: 20,
  },
  cameraCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#ffffff",
    justifyContent: "center",
    alignItems: "center",
  },
  headerIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginRight: 10,
  },
  groupNameInput: {
    marginBottom: 16,
    width: "60%",
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
    marginTop: 20,
    textAlign: "center",
  },
  viewMember: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  membersContainer: {
    flex: 1,
  },
  membersTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10,
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 20,
    width: "80%",
    maxHeight: "80%",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },
  searchInput: {
    height: 40,
    borderColor: "#ccc",
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 10,
    marginBottom: 10,
    fontSize: 16,
    color: "#000",
  },
  hobbyItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  hobbyImage: {
    width: 40,
    height: 40,
    marginRight: 10,
    borderRadius: 5,
  },
  hobbyText: {
    fontSize: 16,
  },
  closeButton: {
    marginTop: 10,
    padding: 10,
    backgroundColor: "#007AFF",
    borderRadius: 5,
    alignItems: "center",
  },
  closeButtonText: {
    color: "#fff",
    fontSize: 16,
  },
  section: {
    marginVertical: 2,
  },
  teammatesContainer: {
    flexGrow: 0, // Ensures ScrollView doesn't take unnecessary space
  },
  teammate: {
    flexDirection: "row", // Keep row for avatar and name alignment
    alignItems: "center",
    marginBottom: 16, // Adds spacing between each teammate
    paddingHorizontal: 10, // Adds horizontal padding for better appearance
  },
  teammateContainer: {
    position: "relative",
    marginRight: 10, // Adds spacing between avatar and name
  },
  teammateAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  teammateName: {
    fontSize: 12,
    textAlign: "left", // Align text to left for better readability
  },
  deleteIcon: {
    position: "absolute",
    top: 1,
    right: 2,
    backgroundColor: "#FF3B30",
    borderRadius: 10,
    padding: 3,
  },
});
