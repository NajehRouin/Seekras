import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  FlatList,
  Image,
  Platform,
  Alert,
  TextInput,
  KeyboardAvoidingView,
  ImageSourcePropType,
} from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { Icon } from "../../assets/Icons/Index";
import CustomInput from "../../components/Reusables-Component/CustomInput";
import Header from "../../components/Navigation-Component/Header";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as ImagePicker from "expo-image-picker";
import { Picker } from "@react-native-picker/picker";
import { styles } from "../../styles/Trips-Styles/AddNewTrip";
import { hobbies } from "../../data/CompleteProfile";
import { createTrip, findAllUsers } from "../../utils/api";
import { useAuth } from "../../stores/authStore";
import Toast from "react-native-toast-message";
import { profilIcon } from "../../assets/Index";
// Interface Hobby
interface Hobby {
  id: number;
  name: string;
  image?: ImageSourcePropType | string;
}

// Interface Supply
interface Supply {
  name: string;
  assigned: string; // Stores user name (e.g., "Rouin Najeh")
  status: "pending" | "confirmed";
}

// Interface User (pour teammates)
interface User {
  id: string;
  name: string;
  avatar: string;
}

// Types
interface TaggedUsers {
  _id: string;
  firstName: string;
  profileId: {
    fullName: string;
    profileImage: string;
  };
}

const AddNewTrip: React.FC = () => {
  const navigation = useNavigation();
  const [tripName, setTripName] = useState("");
  const [location, setLocation] = useState("");
  const [tripPeriod, setTripPeriod] = useState("");
  const [sportType, setSportType] = useState("Camping");
  const [description, setDescription] = useState("");
  const [teammates, setTeammates] = useState<string[]>([]);
  const [supplies, setSupplies] = useState<Supply[]>([]);
  const [image, setImage] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [teammatesModalVisible, setTeammatesModalVisible] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [dateType, setDateType] = useState<"start" | "end">("start");
  const [startDate, setStartDate] = useState<Date>(new Date());
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [newSupplyName, setNewSupplyName] = useState("");
  const [newSupplyAssigned, setNewSupplyAssigned] = useState("You");
  const [suppliesModalVisible, setSuppliesModalVisible] = useState(false);
  const { user } = useAuth();

  // Refs for ScrollView, description section, and content container
  const scrollViewRef = useRef<ScrollView>(null);
  const descriptionRef = useRef<View>(null);
  const contentRef = useRef<View>(null);
  const [allUsers, setAllUsers] = useState<TaggedUsers[]>([]);

  // Map API response to User interface
  const availableUsers: User[] = allUsers.map((user) => ({
    id: user._id,
    name: user.profileId.fullName,
    avatar: user?.profileId?.profileImage,
  }));

  // Filter users to include only those in the teammates array
  const assignableUsers = availableUsers.filter((user) =>
    teammates.includes(user.id)
  );

  // Reset form when screen is focused
  useFocusEffect(
    React.useCallback(() => {
      setTripName("");
      setLocation("");
      setTripPeriod("");
      setSportType("Camping");
      setDescription("");
      setTeammates(user?._id ? [user._id] : []);
      setSupplies([]);
      setImage(null);
      setStartDate(new Date());
      setEndDate(null);
      setNewSupplyName("");
      setNewSupplyAssigned("You");
      setModalVisible(false);
      setTeammatesModalVisible(false);
      setSuppliesModalVisible(false);
      setShowDatePicker(false);
      setDateType("start");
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

  const handleBack = () => {
    navigation.goBack();
  };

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

  const handleNext = async () => {
    if (
      !tripName ||
      !location ||
      !tripPeriod ||
      !sportType ||
      !description ||
      !image ||
      teammates.length === 0
    ) {
      Alert.alert(
        "Error",
        "Please fill in all required fields, select an image, and add at least one teammate"
      );
      return;
    }

    try {
      const response = await createTrip({
        image,
        name: tripName,
        location,
        date: tripPeriod,
        description,
        sportType,
        teammates,
        supplies, // Send supplies with assigned as names
      });

      if (response?.success) {
        Toast.show({
          type: "success",
          text1: "Trip created",
          text2: "Trip created successfully!",
        });
        navigation.goBack();
      }
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to create trip");
    }
  };

  const handleDatePicker = () => {
    setShowDatePicker(true);
    setDateType("start");
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    if (event.type === "dismissed" || !selectedDate) {
      setShowDatePicker(false);
      return;
    }

    if (dateType === "start") {
      setStartDate(selectedDate);
      setDateType("end");
    } else {
      if (selectedDate < startDate) {
        Alert.alert("Error", "End date cannot be before start date");
        return;
      }
      setEndDate(selectedDate);
      setShowDatePicker(false);

      const formatDate = (date: Date) =>
        date
          .toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "long",
            year: "numeric",
          })
          .replace(/ /g, " ");
      const formattedPeriod = `${formatDate(startDate).slice(
        0,
        2
      )} - ${formatDate(selectedDate)}`;
      setTripPeriod(formattedPeriod);
    }
  };

  const handleSportTypeSelection = () => {
    setModalVisible(true);
  };

  const selectSportType = (hobby: Hobby) => {
    setSportType(hobby.name);
    setModalVisible(false);
  };

  const handleTeammatesSelection = () => {
    setTeammatesModalVisible(true);
  };

  const selectTeammate = (userId: string) => {
    if (!teammates.includes(userId)) {
      setTeammates([...teammates, userId]);
    }
  };

  const removeTeammate = (userId: string) => {
    setTeammates(teammates.filter((id) => id !== userId));
  };

  const addSupply = () => {
    if (!newSupplyName) {
      Alert.alert("Error", "Please enter a supply name");
      return;
    }
    // Use the selected name directly
    const assignedName =
      newSupplyAssigned === "You"
        ? availableUsers.find((u) => u.id === user?._id)?.name || "You"
        : newSupplyAssigned;
    setSupplies([
      ...supplies,
      { name: newSupplyName, assigned: assignedName, status: "pending" },
    ]);
    setNewSupplyName("");
    setNewSupplyAssigned(
      assignableUsers.length > 0
        ? assignableUsers.find((u) => u.id === user?._id)?.name ||
            assignableUsers[0].name
        : "You"
    );
    setSuppliesModalVisible(false);
  };

  const removeSupply = (index: number) => {
    setSupplies(supplies.filter((_, i) => i !== index));
  };

  // Scroll to description section when textarea is focused
  const handleDescriptionFocus = () => {
    if (descriptionRef.current && contentRef.current && scrollViewRef.current) {
      descriptionRef.current.measureLayout(
        contentRef.current,
        (x, y, width, height) => {
          scrollViewRef.current?.scrollTo({ y: y - 50, animated: true }); // Offset by 50px for padding
        },
        () => {
          console.warn("Failed to measure description section layout");
        }
      );
    }
  };

  // Helper function to get display name
  const getDisplayName = (userId: string, name: string) => {
    return userId === user?._id ? `${name} (You)` : name;
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "padding"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 120 : -80}
      style={{ flex: 1 }}
    >
      <View style={styles.safeArea}>
        <Header
          title="Add New Trip"
          leftIconName="arrow-back"
          rightIconName="checkmark"
          onLeftPress={handleBack}
          leftClick={handleNext}
          leftText="New Trip"
          isFeed={false}
        />
        <View style={styles.container}>
          <ScrollView
            ref={scrollViewRef}
            style={styles.content}
            contentContainerStyle={{ paddingBottom: 100 }}
            showsVerticalScrollIndicator={false}
            automaticallyAdjustContentInsets={true}
          >
            <View ref={contentRef}>
              {/* Image Selection Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Trip Image</Text>
                <TouchableOpacity
                  style={modalStyles.imagePicker}
                  onPress={selectImage}
                >
                  {image ? (
                    <Image
                      source={{ uri: image.uri }}
                      style={modalStyles.imagePreview}
                    />
                  ) : (
                    <Text style={modalStyles.imagePickerText}>
                      Select an image
                    </Text>
                  )}
                </TouchableOpacity>
              </View>

              {/* Trip Name Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Trip Name</Text>
                <CustomInput
                  placeholder="Enter trip name"
                  value={tripName}
                  onChangeText={setTripName}
                  containerStyle={{ marginBottom: 20 }}
                />
              </View>

              {/* Location Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Where to?</Text>
                <CustomInput
                  placeholder="Enter location"
                  value={location}
                  leftIcon="location-outline"
                  onChangeText={setLocation}
                  containerStyle={{ marginBottom: 20 }}
                />
              </View>

              {/* Teammates Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Teammates</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.teammatesContainer}
                >
                  <TouchableOpacity
                    style={styles.addTeammate}
                    onPress={handleTeammatesSelection}
                  >
                    <Icon name="add-outline" size={32} color="#000" />
                  </TouchableOpacity>
                  {teammates.map((userId) => {
                    const User = availableUsers.find((u) => u.id === userId);
                    return (
                      <View key={userId} style={modalStyles.teammate}>
                        <View style={modalStyles.teammateContainer}>
                          <Image
                            source={
                              User?.avatar ? { uri: User?.avatar } : profilIcon
                            }
                            style={modalStyles.teammateAvatar}
                          />
                          {userId !== user?._id && (
                            <TouchableOpacity
                              style={modalStyles.deleteIcon}
                              onPress={() => removeTeammate(userId)}
                            >
                              <Icon
                                name="trash-outline"
                                size={16}
                                color="#fff"
                              />
                            </TouchableOpacity>
                          )}
                        </View>
                        <Text style={modalStyles.teammateName}>
                          {User ? getDisplayName(userId, User.name) : "Unknown"}
                        </Text>
                      </View>
                    );
                  })}
                </ScrollView>
              </View>

              {/* Trip Period Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Trip Period</Text>
                <CustomInput
                  placeholder="Select trip period"
                  value={tripPeriod}
                  rightIcon="calendar-outline"
                  onPress={handleDatePicker}
                  editable={false}
                  containerStyle={{ marginBottom: 20 }}
                />
              </View>

              {/* Type of Sports Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Type of Sports</Text>
                <TouchableOpacity
                  style={[modalStyles.inputContainer, { marginBottom: 20 }]}
                  onPress={handleSportTypeSelection}
                >
                  <Text
                    style={
                      sportType
                        ? modalStyles.inputText
                        : modalStyles.placeholderText
                    }
                  >
                    {sportType || "Select sport type"}
                  </Text>
                  <Icon name="chevron-down-outline" size={24} color="#666" />
                </TouchableOpacity>
              </View>

              {/* Supplies Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Supplies</Text>
                <TouchableOpacity
                  style={styles.addTeammate}
                  onPress={() => setSuppliesModalVisible(true)}
                >
                  <Icon name="add-outline" size={32} color="#000" />
                </TouchableOpacity>
                <View style={styles.suppliesContainer}>
                  {supplies.map((supply, index) => {
                    const assignedUser = availableUsers.find(
                      (u) => u.name === supply.assigned
                    );
                    const displayAssigned = assignedUser
                      ? getDisplayName(assignedUser.id, assignedUser.name)
                      : supply.assigned;
                    return (
                      <View key={index} style={styles.supplyItem}>
                        <View style={styles.checkmarkContainer}>
                          <Icon
                            name="checkmark-outline"
                            size={18}
                            color={
                              supply.status === "confirmed" ? "#007AFF" : "#666"
                            }
                          />
                        </View>
                        <View style={styles.supplyContent}>
                          <Text>{supply.name}</Text>
                        </View>
                        <View style={styles.supplyAssigned}>
                          <Text>Assigned: {displayAssigned}</Text>
                        </View>
                        <TouchableOpacity
                          style={modalStyles.supplyDeleteIcon}
                          onPress={() => removeSupply(index)}
                        >
                          <Icon
                            name="trash-outline"
                            size={18}
                            color="#FF3B30"
                          />
                        </TouchableOpacity>
                      </View>
                    );
                  })}
                </View>
              </View>

              {/* Trip Description Section */}
              <View ref={descriptionRef} style={styles.section}>
                <Text style={styles.sectionTitle}>Description</Text>
                <TextInput
                  placeholder="Enter trip description"
                  value={description}
                  onChangeText={setDescription}
                  multiline={true}
                  numberOfLines={4}
                  style={[modalStyles.textArea, { marginBottom: 20 }]}
                  placeholderTextColor="#999"
                  onFocus={handleDescriptionFocus}
                />
              </View>
            </View>
          </ScrollView>

          {/* Modal pour sélectionner le sport */}
          <Modal
            animationType="slide"
            transparent={true}
            visible={modalVisible}
            onRequestClose={() => setModalVisible(false)}
          >
            <View style={modalStyles.modalContainer}>
              <View style={modalStyles.modalContent}>
                <Text style={modalStyles.modalTitle}>Select Sport Type</Text>
                <FlatList
                  data={hobbies}
                  keyExtractor={(item: any) => item.id.toString()}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={modalStyles.hobbyItem}
                      onPress={() => selectSportType(item)}
                    >
                      <Image
                        source={item?.image}
                        style={modalStyles.hobbyImage}
                      />
                      <Text style={modalStyles.hobbyText}>{item.name}</Text>
                    </TouchableOpacity>
                  )}
                />
                <TouchableOpacity
                  style={modalStyles.closeButton}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={modalStyles.closeButtonText}>Close</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>

          {/* Modal pour sélectionner les teammates */}
          <Modal
            animationType="slide"
            transparent={true}
            visible={teammatesModalVisible}
            onRequestClose={() => setTeammatesModalVisible(false)}
          >
            <View style={modalStyles.modalContainer}>
              <View style={modalStyles.modalContent}>
                <Text style={modalStyles.modalTitle}>Select Teammates</Text>
                <FlatList
                  data={availableUsers}
                  keyExtractor={(item) => item.id}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={modalStyles.hobbyItem}
                      onPress={() => selectTeammate(item.id)}
                    >
                      <Image
                        source={
                          item?.avatar ? { uri: item?.avatar } : profilIcon
                        }
                        style={modalStyles.hobbyImage}
                      />
                      <Text style={modalStyles.hobbyText}>
                        {getDisplayName(item.id, item.name)}
                      </Text>
                    </TouchableOpacity>
                  )}
                />
                <TouchableOpacity
                  style={modalStyles.closeButton}
                  onPress={() => setTeammatesModalVisible(false)}
                >
                  <Text style={modalStyles.closeButtonText}>Close</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>

          {/* Modal pour ajouter une fourniture */}
          <Modal
            animationType="slide"
            transparent={true}
            visible={suppliesModalVisible}
            onRequestClose={() => setSuppliesModalVisible(false)}
          >
            <View style={modalStyles.modalContainer}>
              <View style={modalStyles.modalContent}>
                <Text style={modalStyles.modalTitle}>Add Supply</Text>
                <CustomInput
                  placeholder="Supply name"
                  value={newSupplyName}
                  onChangeText={setNewSupplyName}
                  containerStyle={{ marginBottom: 10 }}
                />
                <View
                  style={[modalStyles.inputContainer, { marginBottom: 10 }]}
                >
                  <Picker
                    selectedValue={newSupplyAssigned}
                    onValueChange={(itemValue) =>
                      setNewSupplyAssigned(itemValue)
                    }
                    style={modalStyles.picker}
                  >
                    {assignableUsers.length > 0 ? (
                      assignableUsers.map((user) => (
                        <Picker.Item
                          key={user.id}
                          label={getDisplayName(user.id, user.name)}
                          value={user.name}
                        />
                      ))
                    ) : (
                      <Picker.Item label="No teammates selected" value="You" />
                    )}
                  </Picker>
                </View>
                <TouchableOpacity
                  style={modalStyles.closeButton}
                  onPress={addSupply}
                >
                  <Text style={modalStyles.closeButtonText}>Add</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={modalStyles.closeButton}
                  onPress={() => setSuppliesModalVisible(false)}
                >
                  <Text style={modalStyles.closeButtonText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
        </View>

        {/* Sélecteur de dates */}
        {showDatePicker && (
          <DateTimePicker
            value={dateType === "start" ? startDate : endDate || new Date()}
            mode="date"
            display={Platform.OS === "ios" ? "inline" : "default"}
            onChange={onDateChange}
            minimumDate={dateType === "end" ? startDate : undefined}
          />
        )}
      </View>
    </KeyboardAvoidingView>
  );
};

// Styles supplémentaires
const modalStyles = StyleSheet.create({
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
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    padding: 10,
    justifyContent: "space-between",
  },
  picker: {
    flex: 1,
    height: 50,
  },
  inputText: {
    fontSize: 16,
    color: "#000",
  },
  placeholderText: {
    fontSize: 16,
    color: "#999",
  },
  imagePicker: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    padding: 10,
    alignItems: "center",
    justifyContent: "center",
    height: 150,
    marginBottom: 20,
  },
  imagePickerText: {
    fontSize: 16,
    color: "#999",
  },
  imagePreview: {
    width: "100%",
    height: "100%",
    borderRadius: 5,
  },
  teammate: {
    alignItems: "center",
    marginRight: 10,
  },
  teammateContainer: {
    position: "relative",
  },
  teammateAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  teammateName: {
    fontSize: 12,
    marginTop: 5,
    textAlign: "center",
  },
  deleteIcon: {
    position: "absolute",
    top: 1,
    right: 2,
    backgroundColor: "#FF3B30",
    borderRadius: 10,
    padding: 3,
  },
  supplyDeleteIcon: {
    justifyContent: "center",
    alignItems: "center",
    padding: 1,
  },
  textArea: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    padding: 10,
    height: 100,
    textAlignVertical: "top",
    fontSize: 16,
    color: "#000",
    backgroundColor: "#fff",
  },
});

export default AddNewTrip;
