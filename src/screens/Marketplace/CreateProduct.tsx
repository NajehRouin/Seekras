import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Platform,
  KeyboardAvoidingView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Picker } from "@react-native-picker/picker";
import { AppStackParamList } from "../../types/navigation";
import { Icon } from "../../assets/Icons/Index";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { styles } from "../../styles/Marketplace-Styles/CreateProduct";
import * as ImagePicker from "expo-image-picker";
import { createProduct } from "../../utils/api";
import { useAuth } from "../../stores/authStore";
import Toast from "react-native-toast-message";
// Product condition options
export const CONDITIONS = ["New", "Like New", "Good", "Fair", "Poor"];

// Categories available for selection
export const CATEGORIES = [
  "Camping",
  "Hiking",
  "Rock Climbing",
  "Caving",
  "Wildlife Photography",
  "Volunteering",
  "Kayaking",
  "Cyclist",
  "Paragliding",
  "Scuba Diving",
  "Spearfishing",
  "Stargazing",
];

export const gouvernorats = [
  "Ariana",
  "Béja",
  "Ben Arous",
  "Bizerte",
  "Gabès",
  "Gafsa",
  "Jendouba",
  "Kairouan",
  "Kasserine",
  "Kebili",
  "Kef",
  "Mahdia",
  "La Manouba",
  "Médenine",
  "Monastir",
  "Nabeul",
  "Sfax",
  "Sidi Bouzid",
  "Siliana",
  "Sousse",
  "Tataouine",
  "Tozeur",
  "Tunis",
  "Zaghouan",
];

// Listing types
export const LISTING_TYPES = ["For Sale", "For Trade", "Free", "Wanted"];

// Explicitly type the props for CreateProductScreen
type CreateProductScreenProps = NativeStackScreenProps<
  AppStackParamList,
  "CreateProduct"
>;

const CreateProductScreen: React.FC<CreateProductScreenProps> = ({
  navigation,
}) => {
  const insets = useSafeAreaInsets();
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("");
  const [condition, setCondition] = useState("");
  const [listingType, setListingType] = useState("");
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);

  const [isgouvernoratsDropdownOpen, setIsGouvernoratsDropdownOpen] =
    useState(false);
  const dropdownRef = useRef<View>(null);

  const gouvernoratsdownRef = useRef<View>(null);

  const { token } = useAuth();
  // Maximum number of photos allowed
  const MAX_PHOTOS = 5;

  const handlePublish = async () => {
    try {
      console.log("first");
      setIsSubmitting(true);

      // Validate required fields
      if (!title || !price || !category || !condition || !listingType) {
        Alert.alert(
          "Missing Information",
          "Please fill in all required fields"
        );
        setIsSubmitting(false);
        return;
      }

      const result = await createProduct({
        images: selectedImages,
        title,
        price,
        description,
        location,
        category,
        condition,
        listingType,
        token: token || "",
      });
      if (result?.success) {
        Toast.show({
          type: "success",
          text1: "product created",
          text2: "Your Product has been successfully created!",
        });
        // navigation.goBack();
      }

      // Here you would typically send the data to your API
      console.log("Publishing product:", {
        title,
        price,
        description,
        location,
        category,
        condition,
        listingType,
        imageCount: selectedImages.length,
      });

      // Simulate API call
      setTimeout(() => {
        setIsSubmitting(false);
        Alert.alert("Success", "Your item has been published!");
        navigation.goBack(); // Navigate back after posting
      }, 1500);
    } catch (error) {
      console.error("Error publishing item:", error);
      Alert.alert("Error", "Failed to publish your item. Please try again.");
      setIsSubmitting(false);
    }
  };

  const handleAddPhoto = async () => {
    if (selectedImages.length >= MAX_PHOTOS) {
      Alert.alert(
        "Limit reached",
        `You can only upload up to ${MAX_PHOTOS} photos.`
      );
      return;
    }

    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permissionResult.granted) {
      Alert.alert(
        "Permission required",
        "You need to allow access to your photos."
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      const uri = result.assets[0].uri;
      setSelectedImages([...selectedImages, uri]);
    }
  };

  const removePhoto = (index: number) => {
    const newImages = [...selectedImages];
    newImages.splice(index, 1);
    setSelectedImages(newImages);
  };

  const handleCategorySelect = (cat: string) => {
    setCategory(cat);
    setIsCategoryDropdownOpen(false);
  };

  const handleGouvernoratSelect = (g: string) => {
    setLocation(g);
    setIsGouvernoratsDropdownOpen(false);
  };
  const isPublishEnabled = title.trim() !== "" && price.trim() !== "";

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={Platform.OS === "ios" ? 64 : 0}
    >
      {/* Header with back button and publish button */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="chevron-back" size={24} color="#000" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Sell item</Text>

        <TouchableOpacity
          style={[
            styles.publishButton,
            !isPublishEnabled || isSubmitting
              ? styles.publishButtonDisabled
              : null,
          ]}
          onPress={handlePublish}
          disabled={!isPublishEnabled || isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator size="small" color="#000" />
          ) : (
            <Text style={styles.publishButtonText}>Publish</Text>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollContent} nestedScrollEnabled>
        {/* Photos Section */}
        <View style={styles.photoSection}>
          <TouchableOpacity
            style={styles.addPhotoButton}
            onPress={handleAddPhoto}
            disabled={selectedImages.length >= MAX_PHOTOS}
          >
            <View style={styles.addPhotoCircle}>
              <Icon name="add" size={30} color="#333" />
            </View>
            <Text style={styles.addPhotoText}>Add photos</Text>
            <Text style={styles.photoCount}>
              {selectedImages.length}/{MAX_PHOTOS}
            </Text>
          </TouchableOpacity>

          {/* Photo Preview Grid */}
          {selectedImages.length > 0 && (
            <View style={styles.photoGrid}>
              {selectedImages.map((image, index) => (
                <View key={index} style={styles.photoContainer}>
                  <Image
                    source={{ uri: image }}
                    style={styles.photoThumbnail}
                  />
                  <TouchableOpacity
                    style={styles.removePhotoButton}
                    onPress={() => removePhoto(index)}
                  >
                    <Icon name="close" size={12} color="#000" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Product Information Form */}
        <View style={styles.formSection}>
          <TextInput
            style={styles.textInput}
            placeholder="Title"
            value={title}
            onChangeText={setTitle}
            placeholderTextColor="#999"
          />

          <TextInput
            style={styles.textInput}
            placeholder="Price"
            value={price}
            onChangeText={setPrice}
            keyboardType="numeric"
            placeholderTextColor="#999"
          />

          {/* Listing Type Picker */}
          <View style={styles.dropdownInput}>
            <Picker
              selectedValue={listingType}
              onValueChange={(itemValue) => setListingType(itemValue)}
              style={styles.picker}
            >
              <Picker.Item label="Listing type" value="" enabled={false} />
              {LISTING_TYPES.map((type) => (
                <Picker.Item key={type} label={type} value={type} />
              ))}
            </Picker>
            <Icon
              name="chevron-down"
              size={18}
              color="#333"
              style={styles.chevronIcon}
            />
          </View>

          {/* Category Picker */}
          <View style={styles.dropdownCategory} ref={dropdownRef}>
            <TouchableOpacity
              style={styles.dropdownButton}
              onPress={() => setIsCategoryDropdownOpen(!isCategoryDropdownOpen)}
            >
              <Text
                style={category ? styles.dropdownText : styles.placeholderText}
                numberOfLines={1}
              >
                {category || "Category"}
              </Text>
              <Icon
                name={isCategoryDropdownOpen ? "chevron-up" : "chevron-down"}
                size={18}
                color="#333"
                style={styles.chevronIcon}
              />
            </TouchableOpacity>
            {isCategoryDropdownOpen && (
              <View style={styles.dropdownList}>
                <ScrollView style={styles.dropdownScroll} nestedScrollEnabled>
                  {CATEGORIES.map((cat) => (
                    <TouchableOpacity
                      key={cat}
                      style={styles.dropdownItem}
                      onPress={() => handleCategorySelect(cat)}
                    >
                      <Text style={styles.dropdownItemText}>{cat}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}
          </View>

          {/* Condition Picker */}
          <View style={styles.dropdownInput}>
            <Picker
              selectedValue={condition}
              onValueChange={(itemValue) => setCondition(itemValue)}
              style={styles.picker}
            >
              <Picker.Item label="Condition" value="" enabled={false} />
              {CONDITIONS.map((cond) => (
                <Picker.Item key={cond} label={cond} value={cond} />
              ))}
            </Picker>
            <Icon
              name="chevron-down"
              size={18}
              color="#333"
              style={styles.chevronIcon}
            />
          </View>

          <TextInput
            style={[styles.textInput, styles.multilineInput]}
            placeholder="Description"
            value={description}
            onChangeText={setDescription}
            multiline
            placeholderTextColor="#999"
            textAlignVertical="top"
          />

          {/* Location Picker */}
          <View style={styles.dropdownLocation} ref={gouvernoratsdownRef}>
            <TouchableOpacity
              style={styles.dropdownButton}
              onPress={() =>
                setIsGouvernoratsDropdownOpen(!isgouvernoratsDropdownOpen)
              }
            >
              <Text
                style={location ? styles.dropdownText : styles.placeholderText}
                numberOfLines={1}
              >
                {location || "Location"}
              </Text>
              <Icon
                name={
                  isgouvernoratsDropdownOpen ? "chevron-up" : "chevron-down"
                }
                size={18}
                color="#333"
                style={styles.chevronIcon}
              />
            </TouchableOpacity>
            {isgouvernoratsDropdownOpen && (
              <View style={styles.dropdownListLocation}>
                <ScrollView style={styles.dropdownScroll} nestedScrollEnabled>
                  {gouvernorats.map((g) => (
                    <TouchableOpacity
                      key={g}
                      style={styles.dropdownItem}
                      onPress={() => handleGouvernoratSelect(g)}
                    >
                      <Text style={styles.dropdownItemText}>{g}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default CreateProductScreen;
