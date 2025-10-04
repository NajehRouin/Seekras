import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Switch,
  Alert,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { MaterialIcons } from "@expo/vector-icons";
import CustomButton from "../../components/Reusables-Component/CustomButton";
import { Icon } from "../../assets/Icons/Index";
import { styles } from "../../styles/Profile-Styles/EditProfile";
import { useAuth } from "../../stores/authStore";
import { profilIcon } from "../../assets/Index";
import * as ImagePicker from "expo-image-picker";
import {
  updateBasicInfo,
  updateNotificationSettings,
  updatePrivacySettings,
} from "../../utils/api";

interface UserProfile {
  username: string;
  bio: string;
  email: string;
  location: string;
  favoriteActivities: string[];
  privacySettings: {
    showVisitedPlaces: boolean;
    showAchievements: boolean;
    allowTagging: boolean;
    publicProfile: boolean;
  };
  notificationSettings: {
    newComments: boolean;
    newLikes: boolean;
    newFollowers: boolean;
    appUpdates: boolean;
  };
}

type NavigationProp = {
  goBack(): void;
  navigate: (screen: string) => void;
};

const ACTIVITIES = [
  "Hiking",
  "Camping",
  "Fishing",
  "Kayaking",
  "Stargazing",
  "Wildlife Spotting",
  "Photography",
  "Climbing",
  "Backpacking",
  "Birdwatching",
];

const EditProfile: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { user, token, setUser } = useAuth();

  const [profile, setProfile] = useState<UserProfile>({
    username: user?.firstName || "AdventureSeeker",
    bio:
      user?.profileId?.bio ||
      "Passionate outdoor enthusiast and camping lover. Always seeking new adventures in the wild. Hiking, fishing, and stargazing are my favorite activities when camping.",
    email: user?.email || "",
    location: user?.profileId?.location || "",
    favoriteActivities: user?.profileId?.favoriteActivities || [
      "Hiking",
      "Camping",
      "Fishing",
      "Stargazing",
    ],
    privacySettings: user?.profileId?.privacySettings || {
      showVisitedPlaces: true,
      showAchievements: true,
      allowTagging: true,
      publicProfile: true,
    },
    notificationSettings: user?.profileId?.notificationSettings || {
      newComments: true,
      newLikes: true,
      newFollowers: true,
      appUpdates: false,
    },
  });

  const [profileImageUri, setProfileImageUri] = useState<string | null>(
    user?.profileId?.profileImage || null
  );

  const [activeSection, setActiveSection] = useState<
    "basic" | "privacy" | "notifications"
  >("basic");

  const updateProfile = (field: keyof UserProfile, value: any) => {
    setProfile((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const updateSettings = (
    settingType: "privacySettings" | "notificationSettings",
    setting: string,
    value: boolean
  ) => {
    setProfile((prev) => ({
      ...prev,
      [settingType]: {
        ...prev[settingType],
        [setting]: value,
      },
    }));
  };

  const toggleActivity = (activity: string) => {
    setProfile((prev) => {
      const activities = [...prev.favoriteActivities];
      if (activities.includes(activity)) {
        return {
          ...prev,
          favoriteActivities: activities.filter((a) => a !== activity),
        };
      } else {
        if (activities.length >= 5) {
          Alert.alert(
            "Limit Reached",
            "You can select up to 5 favorite activities"
          );
          return prev;
        }
        return {
          ...prev,
          favoriteActivities: [...activities, activity],
        };
      }
    });
  };

  const openImagePicker = async () => {
    if (Platform.OS !== "web") {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission required",
          "We need permission to access your photo library to change your profile picture."
        );
        return;
      }
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      setProfileImageUri(result.assets[0].uri);
    }
  };

  const saveChanges = async () => {
    try {
      if (!token) {
        Alert.alert("Error", "No authentication token found");
        return;
      }

      const response = await updateBasicInfo({
        image: profileImageUri
          ? { uri: profileImageUri, name: "profile.jpg", type: "image/jpeg" }
          : undefined,
        username: profile.username,
        bio: profile.bio,
        email: profile.email,
        location: profile.location,
        favoriteActivities: profile.favoriteActivities,
        token,
      });

      if (response && user) {
        setUser(
          {
            ...user,
            firstName: profile.username || user.firstName,
            lastName: profile.username || user.lastName,
            email: profile.email || user.email,
            role: user.role,
            followers: user.followers,
            following: user.following,
            profileId: {
              ...user.profileId,
              fullName: profile.username || user.profileId.fullName,
              bio: profile.bio || user.profileId.bio,
              location: profile.location || user.profileId.location,
              profileImage: profileImageUri || user.profileId.profileImage,
              favoriteActivities:
                profile.favoriteActivities ||
                user.profileId.favoriteActivities ||
                [],
              city: user.profileId.city,
              birthday: user.profileId.birthday,
              phoneNumber: user.profileId.phoneNumber,
              gender: user.profileId.gender,
              points: user.profileId.points,
              followRequestEnabled: user.profileId.followRequestEnabled,
              pushNotificationEnabled: user.profileId.pushNotificationEnabled,
              hobbiesId: user.profileId.hobbiesId,
              interestedId: user.profileId.interestedId,
              privacySettings: user.profileId.privacySettings,
              notificationSettings: user.profileId.notificationSettings,
            },
          },
          token
        );
        Alert.alert(
          "Profile Updated",
          "Your profile has been updated successfully!",
          [{ text: "OK", onPress: () => navigation.goBack() }]
        );
      }
    } catch (error: any) {
      console.error("Erreur lors de la mise à jour :", error);
      Alert.alert("Error", error.message || "Failed to update profile");
    }
  };

  const savePrivacy = async () => {
    try {
      if (!token) {
        Alert.alert("Error", "No authentication token found");
        return;
      }

      const response = await updatePrivacySettings({
        privacySettings: profile.privacySettings,
        token,
      });

      if (response.profile && user) {
        setUser(
          {
            ...user,
            profileId: {
              ...user.profileId,
              privacySettings:
                response.profile.privacySettings ||
                user.profileId.privacySettings,
            },
          },
          token
        );

        Alert.alert(
          "Privacy Settings Updated",
          "Your privacy settings have been updated successfully!",
          [{ text: "OK", onPress: () => navigation.goBack() }]
        );
      }
    } catch (error: any) {
      Alert.alert(
        "Error",
        error.message || "Failed to update privacy settings"
      );
    }
  };

  const saveNotification = async () => {
    try {
      if (!token) {
        Alert.alert("Error", "No authentication token found");
        return;
      }

      const response = await updateNotificationSettings({
        notificationSettings: profile.notificationSettings,
        token,
      });

      if (response.profile && user) {
        setUser(
          {
            ...user,
            profileId: {
              ...user.profileId,
              notificationSettings:
                response.profile.notificationSettings ||
                user.profileId.notificationSettings,
            },
          },
          token
        );

        Alert.alert(
          "notification Settings Updated",
          "Your notifications settings have been updated successfully!",
          [{ text: "OK", onPress: () => navigation.goBack() }]
        );
      }
    } catch (error: any) {
      Alert.alert(
        "Error",
        error.message || "Failed to update privacy settings"
      );
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
    >
      <ScrollView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Icon name="chevron-back" color="#3C6E47" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Profile</Text>
          <View style={{ width: 24 }} />
        </View>

        <View style={styles.imageSection}>
          <Image
            source={profileImageUri ? { uri: profileImageUri } : profilIcon}
            style={styles.profileImage}
          />
          <TouchableOpacity
            style={styles.editImageButton}
            onPress={openImagePicker}
          >
            <MaterialIcons name="camera-alt" size={18} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.changePhotoText}>Change Profile Photo</Text>
        </View>

        <View style={styles.tabsContainer}>
          {["Basic Info", "Privacy", "Notifications"].map((tab) => {
            const sectionKey = tab.toLowerCase().replace(" info", "") as
              | "basic"
              | "privacy"
              | "notifications";
            return (
              <TouchableOpacity
                key={tab}
                style={[
                  styles.tab,
                  activeSection === sectionKey && styles.activeTab,
                ]}
                onPress={() => setActiveSection(sectionKey)}
              >
                <Text
                  style={[
                    styles.tabText,
                    activeSection === sectionKey && styles.activeTabText,
                  ]}
                >
                  {tab}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {activeSection === "basic" && (
          <>
            <View style={styles.section}>
              <View style={styles.formGroup}>
                <Text style={styles.label}>Username</Text>
                <TextInput
                  style={styles.input}
                  value={profile.username}
                  onChangeText={(text) => updateProfile("username", text)}
                  placeholder="Enter username"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Bio</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={profile.bio}
                  onChangeText={(text) => updateProfile("bio", text)}
                  placeholder="Tell us about yourself..."
                  multiline
                  numberOfLines={4}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Email</Text>
                <TextInput
                  style={styles.input}
                  value={profile.email}
                  onChangeText={(text) => updateProfile("email", text)}
                  placeholder="Enter email"
                  keyboardType="email-address"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Location</Text>
                <TextInput
                  style={styles.input}
                  value={profile.location}
                  onChangeText={(text) => updateProfile("location", text)}
                  placeholder="Enter location"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Favorite Activities (max 5)</Text>
                <View style={styles.activitiesContainer}>
                  {ACTIVITIES.map((activity) => (
                    <TouchableOpacity
                      key={activity}
                      style={[
                        styles.activityTag,
                        profile.favoriteActivities.includes(activity) &&
                          styles.selectedActivity,
                      ]}
                      onPress={() => toggleActivity(activity)}
                    >
                      <Text
                        style={[
                          styles.activityText,
                          profile.favoriteActivities.includes(activity) &&
                            styles.selectedActivityText,
                        ]}
                      >
                        {activity}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>

            <View style={styles.actionButtons}>
              <CustomButton
                text="Cancel"
                onPress={() => navigation.goBack()}
                buttonType="outline"
                size="medium"
                style={styles.cancelButton}
              />
              <CustomButton
                text="Save Changes"
                onPress={saveChanges}
                buttonType="primary"
                size="medium"
                style={styles.saveButton}
              />
            </View>
          </>
        )}

        {activeSection === "privacy" && (
          <>
            <View style={styles.section}>
              <Text style={styles.sectionDescription}>
                Manage what information other users can see on your profile
              </Text>

              {Object.entries(profile.privacySettings).map(([key, value]) => (
                <View key={key} style={styles.settingItem}>
                  <View style={styles.settingTextContainer}>
                    <Text style={styles.settingTitle}>
                      {key
                        .replace(/([A-Z])/g, " $1")
                        .replace(/^./, (str) => str.toUpperCase())}
                    </Text>
                    <Text style={styles.settingDescription}>
                      {key === "showVisitedPlaces"
                        ? "Allow others to see places you've visited"
                        : key === "showAchievements"
                        ? "Allow others to see your achievements"
                        : key === "allowTagging"
                        ? "Allow others to tag you in posts"
                        : "Make your profile visible to everyone"}
                    </Text>
                  </View>
                  <Switch
                    value={value}
                    onValueChange={(newValue) =>
                      updateSettings("privacySettings", key, newValue)
                    }
                    trackColor={{ false: "#D1D1D1", true: "#81B29A" }}
                    thumbColor={value ? "#3C6E47" : "#f4f3f4"}
                  />
                </View>
              ))}
            </View>

            <View style={styles.actionButtons}>
              <CustomButton
                text="Cancel"
                onPress={() => navigation.goBack()}
                buttonType="outline"
                size="medium"
                style={styles.cancelButton}
              />
              <CustomButton
                text="Save Changes"
                onPress={savePrivacy}
                buttonType="primary"
                size="medium"
                style={styles.saveButton}
              />
            </View>
          </>
        )}

        {activeSection === "notifications" && (
          <>
            <View style={styles.section}>
              <Text style={styles.sectionDescription}>
                Manage which notifications you want to receive
              </Text>

              {Object.entries(profile.notificationSettings).map(
                ([key, value]) => (
                  <View key={key} style={styles.settingItem}>
                    <View style={styles.settingTextContainer}>
                      <Text style={styles.settingTitle}>
                        {key
                          .replace(/([A-Z])/g, " $1")
                          .replace(/^./, (str) => str.toUpperCase())}
                      </Text>
                      <Text style={styles.sectionDescription}>
                        {key === "newComments"
                          ? "Get notifications when someone comments on your posts"
                          : key === "newLikes"
                          ? "Get notifications when someone likes your posts"
                          : key === "newFollowers"
                          ? "Get notifications when someone follows you"
                          : "Get notifications about new features and updates"}
                      </Text>
                    </View>
                    <Switch
                      value={value}
                      onValueChange={(newValue) =>
                        updateSettings("notificationSettings", key, newValue)
                      }
                      trackColor={{ false: "#D1D1D1", true: "#81B29A" }}
                      thumbColor={value ? "#3C6E47" : "#f4f3f4"}
                    />
                  </View>
                )
              )}
            </View>

            <View style={styles.actionButtons}>
              <CustomButton
                text="Cancel"
                onPress={() => navigation.goBack()}
                buttonType="outline"
                size="medium"
                style={styles.cancelButton}
              />
              <CustomButton
                text="Save Changes"
                onPress={saveNotification}
                buttonType="primary"
                size="medium"
                style={styles.saveButton}
              />
            </View>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default EditProfile;
