import React, {
  useState,
  useEffect,
  createContext,
  useContext,
  useCallback,
} from "react";
import {
  View,
  SafeAreaView,
  ScrollView,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useFocusEffect } from "@react-navigation/native";
import { Product } from "../../data/Marketplace";
import CustomInput from "../../components/Reusables-Component/CustomInput";
import CategoryList from "../../components/Marketplace-Component/Products/CategoryList";
import ProductGrid from "../../components/Marketplace-Component/Products/ProductGrid";
import styles from "../../components/Marketplace-Component/Products/MarketPlaceStyles";
import { AppStackParamList } from "../../types/navigation";
import { colors, fonts, sizes } from "../../constants";
import { Icon } from "../../assets/Icons/Index";
import { useTheme } from "../../hooks/useTheme";
import { fetchProducts } from "../../utils/api";
import { useAuth } from "../../stores/authStore";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import FilterProduct from "../../components/Marketplace-Component/ProductDetails/filterProduct";

// Create a context for bottom sheet control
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

type MarketplaceScreenProps = NativeStackScreenProps<
  AppStackParamList,
  "Marketplace"
>;

const MarketplaceScreen: React.FC<MarketplaceScreenProps> = ({
  navigation,
  route,
}) => {
  const { user, token } = useAuth();
  const [localProducts, setLocalProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [isBottomSheetVisible, setIsBottomSheetVisible] =
    useState<boolean>(false);
  const [isFilterModalVisible, setIsFilterModalVisible] =
    useState<boolean>(false);
  const [location, setLocation] = useState<string>("");
  const [sortOrder, setSortOrder] = useState<string | null>(null);
  const [condition, setCondition] = useState<string | null>(null);
  const { theme } = useTheme();
  const [loading, setLoading] = useState(false);
  let filteredProducts: Product[];

  // Function to fetch products
  const loadProducts = async () => {
    try {
      setLoading(true);
      const tokenToUse = token ?? undefined;
      const data = await fetchProducts(searchQuery, activeCategory, tokenToUse);
      setLocalProducts(data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching products:", error);
      setLoading(false);
    }
  };

  // Refresh data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadProducts();
    }, [searchQuery, activeCategory])
  );

  filteredProducts = localProducts.filter((product) => {
    const matchesSearch = product.title
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesCategory =
      activeCategory === "all" || product.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  // Handle route params to trigger bottom sheet
  useEffect(() => {
    if (route.params?.openBottomSheet) {
      setIsBottomSheetVisible(true);
      navigation.setParams({ openBottomSheet: undefined });
    }
  }, [route.params?.openBottomSheet, navigation]);

  // Apply filters and sorting when Apply Filters button is clicked
  const applyFilters = () => {
    let filtered = localProducts;

    // Apply location filter
    if (location) {
      filtered = filtered.filter((product) =>
        product.location?.toLowerCase().includes(location.toLowerCase())
      );
    }

    // Apply condition filter
    if (condition) {
      filtered = filtered.filter((product) =>
        product.condition?.toLowerCase().includes(condition.toLowerCase())
      );
    }

    // Apply sort order
    if (sortOrder) {
      filtered = [...filtered].sort((a, b) =>
        sortOrder === "asc" ? a.price - b.price : b.price - a.price
      );
    }

    setLocalProducts(filtered);
    setIsFilterModalVisible(false);
  };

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
  };

  const handleSellOption = (option: string) => {
    setIsBottomSheetVisible(false);
    switch (option) {
      case "create":
        navigation.navigate("CreateProduct" as never);
        break;
      case "listings":
        navigation.navigate("MyListings" as never);
        break;
      case "wishlist":
        navigation.navigate("MyWishlist" as never);
        break;
      case "chatProduct":
        navigation.navigate("chatProduct" as never);
        break;

      default:
        break;
    }
  };

  const bottomSheetContextValue = {
    showBottomSheet: () => setIsBottomSheetVisible(true),
    hideBottomSheet: () => setIsBottomSheetVisible(false),
  };

  // BottomSheet Component
  const BottomSheet = () => (
    <Modal
      visible={isBottomSheetVisible}
      transparent={true}
      animationType="slide"
      onRequestClose={() => setIsBottomSheetVisible(false)}
    >
      <View style={bottomSheetStyles.overlay}>
        <TouchableOpacity
          style={bottomSheetStyles.overlayTouch}
          onPress={() => setIsBottomSheetVisible(false)}
        />
        <View
          style={[
            bottomSheetStyles.bottomSheet,
            { backgroundColor: theme.background },
          ]}
        >
          <View style={bottomSheetStyles.header}>
            <Text style={[bottomSheetStyles.title, { color: theme.text }]}>
              Sell
            </Text>
            <TouchableOpacity onPress={() => setIsBottomSheetVisible(false)}>
              <Icon name="close" size={24} color={theme.text} />
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            style={bottomSheetStyles.option}
            onPress={() => handleSellOption("create")}
          >
            <Icon name="add-outline" size={24} color={theme.text} />
            <Text style={[bottomSheetStyles.optionText, { color: theme.text }]}>
              Create new listing
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={bottomSheetStyles.option}
            onPress={() => handleSellOption("listings")}
          >
            <Icon name="list-outline" size={24} color={theme.text} />
            <Text style={[bottomSheetStyles.optionText, { color: theme.text }]}>
              My listings
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={bottomSheetStyles.option}
            onPress={() => handleSellOption("wishlist")}
          >
            <Icon name="heart-outline" size={24} color={theme.accent} />
            <Text style={[bottomSheetStyles.optionText, { color: theme.text }]}>
              My wishlist
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={bottomSheetStyles.option}
            onPress={() => handleSellOption("chatProduct")}
          >
            <Icon name="chatbubble-outline" size={24} color={theme.accent} />
            <Text style={[bottomSheetStyles.optionText, { color: theme.text }]}>
              Messages
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  return (
    <BottomSheetContext.Provider value={bottomSheetContextValue}>
      <SafeAreaView style={styles.container}>
        {loading ? (
          <View
            style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
          >
            <Text>Loading products...</Text>
          </View>
        ) : (
          <ScrollView
            style={{ paddingHorizontal: 0 }}
            keyboardShouldPersistTaps="handled"
          >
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
                <TouchableOpacity onPress={() => setIsFilterModalVisible(true)}>
                  <MaterialCommunityIcons
                    name="filter-outline"
                    size={sizes.icon.medium}
                    color={theme.text}
                  />
                </TouchableOpacity>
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
        <BottomSheet />
        <FilterProduct
          isFilterModalVisible={isFilterModalVisible}
          setIsFilterModalVisible={setIsFilterModalVisible}
          location={location}
          setLocation={setLocation}
          sortOrder={sortOrder}
          setSortOrder={setSortOrder}
          condition={condition}
          setCondition={setCondition}
          applyFilters={applyFilters}
        />
      </SafeAreaView>
    </BottomSheetContext.Provider>
  );
};

const bottomSheetStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  overlayTouch: {
    flex: 1,
  },
  bottomSheet: {
    backgroundColor: "white",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingBottom: 20,
    minHeight: 300,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
    marginBottom: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  optionText: {
    fontSize: 16,
    marginLeft: 15,
    fontWeight: "500",
  },
});

export default MarketplaceScreen;
