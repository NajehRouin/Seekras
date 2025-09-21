// CreatePostContent.tsx
import React, { useState, useCallback, useEffect } from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { Icon } from "../../../assets/Icons/Index";
import { useFocusEffect } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";

// Import Components
import UserInfo from "./UserInfo";
import PostContentInput from "./PostContentInput";
import LocationInput from "./LocationInput";
import ImagePreview from "./ImagePreview";
import TaggedPeople from "./TaggedPeople";
import TagPeopleModal from "./TaggedPeopleModal";
import { CreatePostStyles } from "../../../styles/Feed-Styles/CreatePost";
import { useAuth } from "../../../stores/authStore";
import ButtonCreate from "./ButtonCreate";
import { createPost, getallUsers } from "../../../utils/api";

import Toast from "react-native-toast-message";

// Types
interface TaggedUsers {
  _id: string;
  firstName: string;
  profileId: {
    fullName: string;
    profileImage: string;
  };
}

interface CreatePostContentProps {
  navigation: any;
  userProfileOverride?: string;
  userNameOverride?: string;
  userIdOverride?: string;
}

const CreatePostContent: React.FC<CreatePostContentProps> = ({
  navigation,
}) => {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [destination, setDestination] = useState("");
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [tagModalVisible, setTagModalVisible] = useState(false);
  const [taggedPeople, setTaggedPeople] = useState<TaggedUsers[]>([]);
  const [allUsers, setAllUsers] = useState<TaggedUsers[]>([]);

  const { user, token } = useAuth();

  useFocusEffect(
    useCallback(() => {
      return () => {
        setTitle("");
        setBody("");
        setDestination("");
        setSelectedImages([]);
        setTaggedPeople([]);
        setIsSubmitting(false);
        setTagModalVisible(false);
      };
    }, [])
  );

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const data = await getallUsers({ token });
        setAllUsers(data);
      } catch (error) {
        console.error(
          "Erreur lors de la récupération des utilisateurs :",
          error
        );
      }
    };

    fetchUsers();
  }, [token]);

  const handleAddPhotos = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        allowsMultipleSelection: true,
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 1,
      });

      if (!result.canceled) {
        const uris = result.assets.map((asset) => asset.uri);
        setSelectedImages((prevImages) => [
          ...prevImages,
          ...uris.filter((uri): uri is string => typeof uri === "string"),
        ]);
      }
    } catch (error) {
      console.error("Error picking images:", error);
    }
  };

  const handleRemoveImage = (index: number) => {
    const newImages = [...selectedImages];
    newImages.splice(index, 1);
    setSelectedImages(newImages);
  };

  const toggleTagPeople = () => {
    setTagModalVisible(!tagModalVisible);
  };

  const handleTagPerson = (person: TaggedUsers) => {
    if (taggedPeople.some((p) => p._id === person._id)) {
      setTaggedPeople(taggedPeople.filter((p) => p._id !== person._id));
    } else {
      setTaggedPeople([...taggedPeople, person]);
    }
  };

  const handleCreatePost = async () => {
    const result = await createPost({
      title,
      content: body,
      postType: "post",
      visibility: "public",
      locationName: destination,
      mediaUrls: selectedImages,
      token: token || "",
      peopleTag: taggedPeople,
    });

    if (result?.success) {
      Toast.show({
        type: "success",
        text1: "Post created",
        text2: "Your post has been successfully created!",
      });
      navigation.goBack();
    }
  };

  return (
    <>
      <ScrollView style={CreatePostStyles.scrollContent}>
        <UserInfo
          avatarUrl={user?.profileId.profileImage ?? ""}
          userName={user?.firstName ?? "Utilisateur"}
        />

        <PostContentInput
          title={title}
          body={body}
          onTitleChange={setTitle}
          onBodyChange={setBody}
        />

        <LocationInput
          destination={destination}
          onDestinationChange={setDestination}
        />

        <TouchableOpacity
          style={CreatePostStyles.optionContainer}
          onPress={handleAddPhotos}
        >
          <Icon name="image-outline" size={24} color="#666" />
          <Text style={CreatePostStyles.optionText}>Add photos</Text>
        </TouchableOpacity>

        <ImagePreview
          images={selectedImages}
          onRemoveImage={handleRemoveImage}
        />

        <TouchableOpacity
          style={CreatePostStyles.optionContainer}
          onPress={toggleTagPeople}
        >
          <Icon name="people-outline" size={24} color="#666" />
          <Text style={CreatePostStyles.optionText}>Tag people</Text>
        </TouchableOpacity>

        <TaggedPeople taggedPeople={taggedPeople} />

        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            marginTop: "20%",
          }}
        >
          <ButtonCreate
            label="Create"
            onPress={handleCreatePost}
            color="gray"
            textColor="#fff"
            size="large"
          />
        </View>
      </ScrollView>

      <TagPeopleModal
        visible={tagModalVisible}
        contacts={allUsers}
        taggedPeople={taggedPeople}
        onClose={() => setTagModalVisible(false)}
        onTagPerson={handleTagPerson}
      />
    </>
  );
};

export default CreatePostContent;
