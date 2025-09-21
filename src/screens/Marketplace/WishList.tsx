import React, { useState, useEffect, createContext, useContext } from "react";
import {
  View,
  SafeAreaView,
  ScrollView,
  Text,
  TouchableOpacity,
} from "react-native";

import { useFocusEffect } from "@react-navigation/native"; // Import useFocusEffect
import { Product } from "../../data/Marketplace";
import CustomInput from "../../components/Reusables-Component/CustomInput";
import CategoryList from "../../components/Marketplace-Component/Products/CategoryList";
import ProductGrid from "../../components/Marketplace-Component/Products/ProductGrid";
import styles from "../../components/Marketplace-Component/Products/MarketPlaceStyles";

import { fonts, sizes } from "../../constants";
import { Icon } from "../../assets/Icons/Index";
import { useTheme } from "../../hooks/useTheme";
import { whishLitsProducts } from "../../utils/api";
import { useAuth } from "../../stores/authStore";

const BottomSheetContext = createContext({
  showBottomSheet: () => {},
  hideBottomSheet: () => {},
});

// Custom hook to use bottom sheet
export const useBottomSheet = () => {
  const context = useContext(BottomSheetContext);
  if (!context) {
    throw new Error("useBottomSheet must be used within BottomSheetProvider");
  }
  return context;
};

interface WishListScreenProps {
  navigation?: any; // Optional navigation prop if needed
}
const WishListScreen: React.FC<WishListScreenProps> = ({ navigation }) => {
  const { user, token } = useAuth();
  const [localProducts, setLocalProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const [loading, setLoading] = useState<boolean>(true);
  const { theme } = useTheme();

  // Function to fetch products
  const loadProducts = async () => {
    try {
      setLoading(true); // Set loading to true when refreshing
      const tokenToUse = token ?? undefined;

      const data = await whishLitsProducts(
        searchQuery,
        activeCategory,
        tokenToUse
      );

      setLocalProducts(data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching products:", error);
      setLoading(false);
    }
  };

  // Refresh data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      loadProducts();
    }, []) // Dependencies to refetch when searchQuery or activeCategory changes
  );

  // Handle route params to trigger bottom sheet

  // Filter products based on search query and category (optional if server-side filtering is used)
  const filteredProducts = localProducts.filter((product) => {
    const matchesSearch = product.title
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesCategory =
      activeCategory === "all" || product.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const handleLikeToggle = (productId: string, isLiked: boolean) => {
    setLocalProducts((prev) =>
      prev.map((p) =>
        p._id === productId
          ? {
              ...p,
              likedBy: isLiked
                ? [...p.likedBy, user?._id || ""]
                : p.likedBy.filter((id) => id !== user?._id),
            }
          : p
      )
    );
    loadProducts();
  };

  return (
    <SafeAreaView style={styles.container}>
      {loading ? (
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <Text>Loading products...</Text>
        </View>
      ) : (
        <ScrollView style={{ paddingHorizontal: 0 }}>
          <View style={styles.headerWhishList}>
            <TouchableOpacity onPress={() => navigation.navigate("MainTabs")}>
              <Icon name="chevron-back" size={24} color={theme.text} />
            </TouchableOpacity>
            <Text style={[styles.headerTitle, { color: theme.text }]}>
              WishList
            </Text>
          </View>
          <View style={{ paddingHorizontal: 15 }}>
            <CustomInput
              placeholder="Search products..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              rightIcon="search-outline"
              containerStyle={{ height: 44 }}
            />
          </View>

          <View style={{ marginTop: 10 }}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                paddingHorizontal: 13,
                marginBottom: 10,
              }}
            >
              <Text
                style={{
                  fontFamily: fonts.medium,
                  fontSize: sizes.text.label,
                }}
              >
                Categories
              </Text>
              <Text
                style={{
                  fontFamily: fonts.medium,
                  fontSize: sizes.text.small,
                }}
              >
                See More
              </Text>
            </View>
            <CategoryList
              activeCategory={activeCategory}
              setActiveCategory={setActiveCategory}
            />
          </View>

          <View style={{ marginTop: 10 }}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                paddingHorizontal: 13,
                marginBottom: 10,
              }}
            >
              <Text
                style={{
                  fontFamily: fonts.medium,
                  fontSize: sizes.text.label,
                }}
              >
                Featured Products
              </Text>
            </View>
            <ProductGrid
              products={filteredProducts}
              navigation={navigation}
              onLikeToggle={handleLikeToggle}
            />
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

export default WishListScreen;
