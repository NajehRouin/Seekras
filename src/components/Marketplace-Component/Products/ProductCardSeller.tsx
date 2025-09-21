import React, { useState } from "react";
import { View, Text, TouchableOpacity, Image } from "react-native";
import { Icon } from "../../../assets/Icons/Index";
import { Product } from "../../../data/Marketplace";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import styles from "./MarketPlaceStyles";
import { AppStackParamList } from "../../../types/navigation";
import { baseUrl, toggleProductLike } from "../../../utils/api";
import { useAuth } from "../../../stores/authStore";

interface ProductCardProps {
  product: Product;
  navigation: NativeStackNavigationProp<AppStackParamList, "ProfilSeller">;
  onLikeToggle?: (productId: string, isLiked: boolean) => void;
}

const ProductCardSeller: React.FC<ProductCardProps> = ({
  product,
  navigation,
  onLikeToggle,
}) => {
  const { user, token } = useAuth();
  const [isLiked, setIsLiked] = useState<boolean>(
    product.likedBy.includes(user?._id || "")
  );

  const handleLikeToggle = async () => {
    if (!user || !token) {
      alert("Please log in to like products");
      return;
    }

    const previousIsLiked = isLiked;
    setIsLiked(!isLiked); // Optimistic update

    try {
      const updatedProduct = await toggleProductLike(product._id, token);
      if (!updatedProduct) {
        throw new Error("Failed to toggle like");
      }
      setIsLiked(updatedProduct.likedBy.includes(user._id));
      onLikeToggle?.(product._id, !previousIsLiked);
    } catch (error) {
      console.error("Error toggling like:", error);
      setIsLiked(previousIsLiked); // Revert on error
      alert("Failed to toggle like");
    }
  };
  return (
    <TouchableOpacity
      style={styles.productCard}
      //   onPress={() =>
      //     navigation.navigate("ProductDetails", { productId: product._id })
      //   }
    >
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: `${baseUrl}${product.image}` }}
          style={styles.productImage}
        />
        {product.isSaved && (
          <View style={styles.savedBadge}>
            <Icon name="bookmark" size={16} color="#fff" />
          </View>
        )}
      </View>
      <View style={styles.productInfo}>
        <View style={styles.priceRow}>
          <Text style={styles.price}>${product.price.toLocaleString()}</Text>
          <TouchableOpacity onPress={handleLikeToggle}>
            <Icon
              name={isLiked ? "heart" : "heart-outline"}
              size={20}
              color={isLiked ? "red" : "#65676B"}
            />
          </TouchableOpacity>
        </View>
        <Text style={styles.title} numberOfLines={2}>
          {product.title}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

export default ProductCardSeller;
