import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Dimensions,
  Share,
  Alert,
  FlatList,
  TextInput,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Icon } from "../../assets/Icons/Index";
import { colors } from "../../constants";
import {
  baseUrl,
  createChatProduct,
  createConversation,
  fetchProductById,
  fetchProducts,
  getAllChatProduct,
  sendMessageProduct,
  toggleProductLike,
} from "../../utils/api";
import { profilIcon } from "../../assets/Index";
import { formatTimeAgo } from "../../utils/dateUtils";
import { useAuth } from "../../stores/authStore";

// Types
type AppStackParamList = {
  Home: undefined;
  Marketplace: undefined;
  ProductDetails: { productId: string };
  ProfilSeller: { userId: string };
  ChatProductDetails: {
    conversationId: string;
    recipient?: {
      id: string;
      fullName: string;
      profileImage: string;
    };
  };
};

type ProductDetailsScreenProps = NativeStackScreenProps<
  AppStackParamList,
  "ProductDetails"
>;

type Product = {
  _id: string;
  userId: {
    _id: string;
    profileId: {
      fullName: string;
      profileImage?: string;
    };
  };
  title: string;
  price: number;
  image?: string;
  location: string;
  postedTime: string;
  isSponsored?: boolean;
  isSaved?: boolean;
  category?: string;
  description?: string;
  condition?: string;
  views?: number;
  additionalImages?: string[];
  status: string;
  sellerRating?: number;
  sellerJoined?: string;
  likedBy: string[];
  listingType: string;
};

function ProductDetailsScreen({
  route,
  navigation,
}: ProductDetailsScreenProps) {
  const { productId } = route.params;
  const [product, setProduct] = useState<Product | null>(null);
  const [similarProducts, setSimilarProducts] = useState<Product[]>([]);
  const [isSaved, setIsSaved] = useState<boolean>(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const { user, token } = useAuth();

  // Fetch product details and similar products
  useEffect(() => {
    const loadProductData = async () => {
      try {
        setLoading(true);
        const productData = await fetchProductById(productId);
        if (!productData) {
          throw new Error("Product not found");
        }
        setProduct(productData);
        setIsSaved(productData.isSaved || false);

        try {
          const tokenToUse = token ?? undefined;
          const allProducts = await fetchProducts(
            undefined,
            undefined,
            tokenToUse
          );

          if (allProducts.length > 0) {
            const filteredSimilarProducts = allProducts.filter(
              (p) =>
                p.category === productData.category && p._id !== productData._id
            );
            setSimilarProducts(filteredSimilarProducts);
          } else {
            setSimilarProducts([]);
          }
        } catch (err) {
          setSimilarProducts([]);
        }

        setLoading(false);
      } catch (err) {
        setError("Failed to load product details.");
        setLoading(false);
      }
    };

    loadProductData();
  }, [productId]);

  const handleSave = () => {
    setIsSaved(!isSaved);
  };

  const handleShare = async () => {
    if (product) {
      try {
        await Share.share({
          message: `Check out this ${product.title} for $${product.price} on Marketplace!`,
        });
      } catch (error) {
        Alert.alert("Error sharing product");
      }
    }
  };

  const handleSendMessage = async (id: string) => {
    if (!token || !user?._id) {
      setError("Authentification requise");
      return;
    }

    try {
      setLoading(true);
      const conversations = await getAllChatProduct({ token });
      const existingConversation = conversations.find(
        (conv: any) =>
          conv.participants.some(
            (p: any) => p._id === id && p._id !== user._id
          ) && conv.participants.some((p: any) => p._id === user._id)
      );

      let conversationId: string;

      if (existingConversation) {
        conversationId = existingConversation._id;
        const response = await sendMessageProduct(
          conversationId,
          "Is this item still available?",
          id,
          {
            token,
          },
          product?.image
        );
      } else {
        const response = await createChatProduct({
          userId: id,
          message: "Is this item still available?",
          image: product?.image,
          token,
        });
        conversationId = response._id;
      }

      navigation.navigate("ChatProductDetails", {
        conversationId,
        recipient: {
          id,
          fullName: product?.userId?.profileId?.fullName || "Unknown",
          profileImage:
            product?.userId?.profileId?.profileImage ||
            "https://via.placeholder.com/50",
        },
      });
    } catch (error) {
      console.error("Erreur lors de la gestion de la conversation:", error);
      setError(
        "Erreur lors de la création ou de l'ouverture de la conversation"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleImagePress = (index: number) => {
    setSelectedImageIndex(index);
  };

  const handleSimilarProductPress = (productId: string) => {
    navigation.push("ProductDetails", { productId });
  };

  const HandleProfilSeller = (userId: string) => {
    navigation.navigate("ProfilSeller", { userId: userId });
  };

  const handleLikeToggle = async (
    productId: string,
    currentIsLiked: boolean
  ) => {
    if (!user || !token) {
      Alert.alert("Login Required", "Please log in to like products.");
      return;
    }

    // Optimistic update
    setSimilarProducts((prev) =>
      prev.map((p) =>
        p._id === productId
          ? {
              ...p,
              likedBy: currentIsLiked
                ? p.likedBy.filter((id) => id !== user._id)
                : [...p.likedBy, user._id],
            }
          : p
      )
    );

    try {
      const updatedProduct = await toggleProductLike(productId, token);
      if (!updatedProduct) {
        throw new Error("Failed to toggle like");
      }
      // Sync with backend
      setSimilarProducts((prev) =>
        prev.map((p) =>
          p._id === productId ? { ...p, likedBy: updatedProduct.likedBy } : p
        )
      );
    } catch (error) {
      console.error("Error toggling like:", error);
      // Revert optimistic update
      setSimilarProducts((prev) =>
        prev.map((p) =>
          p._id === productId
            ? {
                ...p,
                likedBy: currentIsLiked
                  ? [...p.likedBy, user._id]
                  : p.likedBy.filter((id) => id !== user._id),
              }
            : p
        )
      );
      Alert.alert("Error", "Failed to toggle like.");
    }
  };

  const renderSimilarProduct = ({ item }: { item: Product }) => {
    const isLiked = item.likedBy.includes(user?._id || "");
    return (
      <TouchableOpacity
        style={styles.similarProductCard}
        onPress={() => handleSimilarProductPress(item._id)}
      >
        <Image
          source={item.image ? { uri: `${baseUrl}${item.image}` } : profilIcon}
          style={styles.similarProductImage}
        />
        <View style={styles.similarProductInfo}>
          <Text style={styles.similarProductTitle} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={styles.similarProductPrice}>${item.price}</Text>
          <Text style={styles.similarProductLocation}>{item.location}</Text>
          <Text style={styles.similarProductTime}>
            {formatTimeAgo(item.postedTime)}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.similarProductHeart}
          onPress={() => handleLikeToggle(item._id, isLiked)}
        >
          <Icon
            name={isLiked ? "heart" : "heart-outline"}
            size={20}
            color={isLiked ? "red" : "#65676B"}
          />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <Text>Loading product details...</Text>
      </SafeAreaView>
    );
  }

  if (error || !product) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <Text>{error || "Product not found."}</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#fff" barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Icon name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.iconButton} onPress={handleShare}>
            <Icon name="share-outline" size={24} color="#000" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton} onPress={handleSave}>
            <Icon
              name={isSaved ? "bookmark" : "bookmark-outline"}
              size={24}
              color={isSaved ? "#1877F2" : "#000"}
            />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton}>
            <Icon name="ellipsis-vertical" size={24} color="#000" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Main Image */}
        <View style={styles.mainImageContainer}>
          <Image
            source={
              product.additionalImages &&
              product.additionalImages[selectedImageIndex]
                ? {
                    uri: `${baseUrl}${product.additionalImages[selectedImageIndex]}`,
                  }
                : product.image
                ? { uri: `${baseUrl}${product.image}` }
                : profilIcon
            }
            style={styles.mainImage}
            resizeMode="cover"
          />
          <View style={styles.imageCounter}>
            <Text style={styles.imageCounterText}>
              {selectedImageIndex + 1}/{product.additionalImages?.length || 1}
            </Text>
          </View>
        </View>

        {/* Thumbnail Images */}
        {product.additionalImages && product.additionalImages.length > 1 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.thumbnailsContainer}
          >
            {product.additionalImages.map((image, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => handleImagePress(index)}
                style={[
                  styles.thumbnailWrapper,
                  selectedImageIndex === index && styles.selectedThumbnail,
                ]}
              >
                <Image
                  source={image ? { uri: `${baseUrl}${image}` } : profilIcon}
                  style={styles.thumbnailImage}
                />
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {/* Product Info */}
        <View style={styles.productInfoContainer}>
          <Text style={styles.price}>${product.price.toLocaleString()}</Text>
          <View
            style={{
              position: "absolute",
              left: 100,
              top: 14,
              backgroundColor: colors.accent,
              padding: 5,
              borderRadius: 10,
            }}
          >
            <Text style={{ color: "white" }}>{product.status}</Text>
          </View>
          <Text style={styles.title}>{product.title}</Text>
          <Text style={styles.location}>
            {product.location} • {formatTimeAgo(product.postedTime)}
          </Text>
          <View style={styles.divider} />

          {/* Product Details */}
          <View style={styles.detailsSection}>
            <Text style={styles.sectionTitle}>Details</Text>
            <View style={styles.detailsRow}>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Condition</Text>
                <Text style={styles.detailValue}>
                  {product.condition || "N/A"}
                </Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Category</Text>
                <Text style={styles.detailValue}>
                  {product.category || "N/A"}
                </Text>
              </View>
            </View>
            <View style={styles.detailsRow}>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Views</Text>
                <Text style={styles.detailValue}>{product.views || 0}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Posted</Text>
                <Text style={styles.detailValue}>
                  {formatTimeAgo(product.postedTime) || "N/A"}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Description */}
          <View style={styles.descriptionSection}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.description}>
              {product.description || "No description available."}
            </Text>
          </View>

          <View style={styles.divider} />

          {/* Seller Info */}
          <View style={styles.sellerSection}>
            <Text style={styles.sectionTitle}>Seller Information</Text>
            <View style={styles.sellerInfo}>
              <Image
                source={
                  product.userId.profileId.profileImage
                    ? { uri: product.userId.profileId.profileImage }
                    : profilIcon
                }
                style={styles.sellerImage}
              />
              <View style={styles.sellerDetails}>
                <Text
                  style={styles.sellerName}
                  onPress={() => {
                    HandleProfilSeller(product?.userId?._id);
                  }}
                >
                  {product.userId.profileId.fullName || "Unknown Seller"}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Chat Section */}
          <View style={styles.chatSection}>
            <View style={styles.chatHeader}>
              <Image
                source={
                  product.userId.profileId.profileImage
                    ? { uri: product.userId.profileId.profileImage }
                    : {
                        uri: "https://randomuser.me/api/portraits/women/45.jpg",
                      }
                }
                style={styles.chatUserImage}
              />
              <TextInput
                placeholder="Is this item still available?"
                value="Is this item still available?"
                style={styles.chatInput}
                editable={false}
              />
              <TouchableOpacity
                style={styles.sendButton}
                onPress={() => handleSendMessage(product?.userId?._id)}
              >
                <Icon name="send" size={16} color="#18707e" />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Similar Items */}
          {similarProducts.length > 0 && (
            <View style={styles.similarItemsSection}>
              <Text style={styles.sectionTitle}>You may also like:</Text>
              <FlatList
                data={similarProducts}
                renderItem={renderSimilarProduct}
                keyExtractor={(item) => item._id}
                scrollEnabled={false}
                showsVerticalScrollIndicator={false}
                ItemSeparatorComponent={() => (
                  <View style={styles.similarProductSeparator} />
                )}
              />
            </View>
          )}
        </View>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View style={styles.actionBar}>
        <TouchableOpacity
          style={styles.messageButton}
          onPress={() => handleSendMessage(product?.userId?._id)}
        >
          <Icon name="chatbubble-outline" size={20} color="#fff" />
          <Text style={styles.messageButtonText}>Message</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const windowWidth = Dimensions.get("window").width;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F0F2F5",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 15,
    marginTop: 20,
    paddingVertical: 10,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E4E6EB",
    zIndex: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 20,
    backgroundColor: "#E4E6EB",
  },
  headerActions: {
    flexDirection: "row",
  },
  iconButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 10,
    borderRadius: 20,
    backgroundColor: "#E4E6EB",
  },
  mainImageContainer: {
    width: "100%",
    position: "relative",
  },
  mainImage: {
    width: "100%",
    height: 300,
    backgroundColor: "#E4E6EB",
  },
  imageCounter: {
    position: "absolute",
    right: 15,
    bottom: 15,
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },
  imageCounterText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  thumbnailsContainer: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: "#fff",
  },
  thumbnailWrapper: {
    marginRight: 10,
    borderRadius: 10,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "transparent",
  },
  selectedThumbnail: {
    borderColor: "#1877F2",
  },
  thumbnailImage: {
    width: 60,
    height: 60,
    backgroundColor: "#E4E6EB",
  },
  productInfoContainer: {
    backgroundColor: "#fff",
    padding: 15,
  },
  price: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 5,
  },
  title: {
    fontSize: 18,
    color: "#000",
    marginBottom: 5,
    fontWeight: "500",
  },
  location: {
    fontSize: 14,
    color: "#65676B",
    marginBottom: 15,
  },
  divider: {
    height: 1,
    backgroundColor: "#E4E6EB",
    marginVertical: 15,
  },
  detailsSection: {
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 10,
  },
  detailsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  detailItem: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 14,
    color: "#65676B",
    marginBottom: 3,
  },
  detailValue: {
    fontSize: 16,
    color: "#000",
  },
  descriptionSection: {
    marginBottom: 10,
  },
  description: {
    fontSize: 16,
    color: "#000",
    lineHeight: 22,
  },
  sellerSection: {
    marginBottom: 15,
  },
  sellerInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  sellerImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#E4E6EB",
  },
  sellerDetails: {
    marginLeft: 15,
  },
  sellerName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 5,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  sellerRating: {
    marginLeft: 5,
    fontSize: 14,
    color: "#65676B",
  },
  chatSection: {
    marginBottom: 50,
  },
  chatHeader: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0F2F5",
    padding: 12,
    borderRadius: 10,
  },
  chatUserImage: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 10,
  },
  chatInput: {
    flex: 1,
    fontSize: 14,
    color: "#65676B",
    paddingVertical: 8,
  },
  sendButton: {
    padding: 5,
  },
  similarItemsSection: {
    marginTop: -15,
    marginBottom: 90,
  },
  similarProductCard: {
    flexDirection: "row",
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  similarProductImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: "#E4E6EB",
  },
  similarProductInfo: {
    flex: 1,
    marginLeft: 12,
  },
  similarProductTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000",
    marginBottom: 4,
  },
  similarProductPrice: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 2,
  },
  similarProductLocation: {
    fontSize: 12,
    color: "#65676B",
    marginBottom: 2,
  },
  similarProductTime: {
    fontSize: 12,
    color: "#65676B",
  },
  similarProductHeart: {
    padding: 8,
  },
  similarProductSeparator: {
    height: 8,
  },
  actionBar: {
    position: "absolute",
    bottom: 10,
    width: "100%",
    flexDirection: "row",
    backgroundColor: "#fff",
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: "#E4E6EB",
    elevation: 5,
    marginBlock: 5,
  },
  messageButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#18707e",
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    flex: 1,
    marginRight: 10,
  },
  messageButtonText: {
    color: "#fff",
    fontWeight: "bold",
    marginLeft: 8,
    fontSize: 16,
  },
  offerButton: {
    alignItems: "center",
    justifyContent: "center",

    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    flex: 1,
  },
  offerButtonText: {
    color: "#000",
    fontWeight: "bold",
    fontSize: 16,
  },
});

export default ProductDetailsScreen;
