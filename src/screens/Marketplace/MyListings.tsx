import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import AsyncStorage from "@react-native-async-storage/async-storage"; // For token storage
import { AppStackParamList } from "../../types/navigation";
import { useTheme } from "../../hooks/useTheme";
import { Icon } from "../../assets/Icons/Index";
import { fonts, sizes } from "../../constants";

import { baseUrl, ListingProducts } from "../../utils/api";
import { useAuth } from "../../stores/authStore";
import Toast from "react-native-toast-message";
type MyListingsScreenProps = NativeStackScreenProps<
  AppStackParamList,
  "MyListings"
>;

interface ProcustUser {
  _id: string;
  title: string;
  price: string;
  location: string;
  image: string;
  status: "active" | "sold" | "reserved";
}

const MyListingsScreen: React.FC<MyListingsScreenProps> = ({ navigation }) => {
  const { token } = useAuth();
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState<"active" | "sold" | "reserved">(
    "active"
  );
  const [products, setProducts] = useState<ProcustUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch products when component mounts
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);
        const tokenToUse = token ?? undefined;
        const data = await ListingProducts(tokenToUse);
        setProducts(data);
      } catch (err) {
        setError("Failed to load products. Please try again.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // Function to update product status via API
  // Function to update product status via API
  const updateProductStatus = async (
    productId: string,
    newStatus: "active" | "sold" | "reserved"
  ) => {
    try {
      const response = await fetch(`${baseUrl}/products/${productId}/status`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));

        throw new Error(
          errorData.error ||
            `Failed to update product status (Status: ${response.status})`
        );
      }

      const data = await response.json();

      if (data?.success) {
        // Update local state after successful API call
        setProducts((prevProducts) =>
          prevProducts.map((product) =>
            product._id === productId
              ? { ...product, status: newStatus }
              : product
          )
        );

        Toast.show({
          type: "success",
          text1: "product updated",
          text2: `Product status updated to ${newStatus}`,
        });
        // navigation.goBack();
      }

      // Optional: Show success message to user
    } catch (error: any) {
      console.error(error);
    }
  };

  // Confirm status update with Alert
  const confirmUpdateStatus = (
    productId: string,
    newStatus: "active" | "sold" | "reserved"
  ) => {
    Alert.alert(
      `Mark as ${newStatus}`,
      `Are you sure you want to mark this product as ${newStatus}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm",
          onPress: () => updateProductStatus(productId, newStatus),
        },
      ]
    );
  };

  const getFilteredProducts = () => {
    switch (activeTab) {
      case "active":
        return products.filter((p) => p.status === "active");
      case "sold":
        return products.filter((p) => p.status === "sold");
      case "reserved":
        return products.filter((p) => p.status === "reserved");
      default:
        return [];
    }
  };

  const renderProductItem = ({ item }: { item: ProcustUser }) => (
    <View style={[styles.productCard, { backgroundColor: theme.background }]}>
      <Image
        source={{ uri: `${baseUrl}${item.image}` }}
        style={styles.productImage}
      />
      <View style={styles.productInfo}>
        <Text style={[styles.productTitle, { color: theme.text }]}>
          {item.title}
        </Text>
        <Text style={[styles.productPrice, { color: theme.text }]}>
          {item.price}
        </Text>
        <View style={styles.locationContainer}>
          <Icon name="location-outline" size={16} color={theme.textSecondary} />
          <Text
            style={[styles.productLocation, { color: theme.textSecondary }]}
          >
            {item.location}
          </Text>
        </View>

        {activeTab === "active" && (
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.actionButton, styles.soldButton]}
              onPress={() => confirmUpdateStatus(item._id, "sold")}
            >
              <Text style={styles.actionButtonText}>Mark as sold</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.reservedButton]}
              onPress={() => confirmUpdateStatus(item._id, "reserved")}
            >
              <Text style={styles.actionButtonText}>Mark as reserved</Text>
            </TouchableOpacity>
          </View>
        )}

        {activeTab !== "active" && (
          <View style={styles.statusContainer}>
            <View
              style={[
                styles.statusBadge,
                item.status === "sold"
                  ? styles.soldBadge
                  : styles.reservedBadge,
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  item.status === "sold"
                    ? styles.soldText
                    : styles.reservedText,
                ]}
              >
                {item.status === "sold" ? "SOLD" : "RESERVED"}
              </Text>
            </View>
            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={[styles.actionButton, styles.soldButton]}
                onPress={() => confirmUpdateStatus(item._id, "active")}
              >
                <Text style={styles.actionButtonText}>Mark as active</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, styles.reservedButton]}
                onPress={() =>
                  confirmUpdateStatus(
                    item._id,
                    item.status === "sold" ? "reserved" : "sold"
                  )
                }
              >
                {item.status === "sold" ? (
                  <Text style={styles.actionButtonText}>
                    {" "}
                    Mark as reserved{" "}
                  </Text>
                ) : (
                  <Text style={styles.actionButtonText}> Mark as sold</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>

      <TouchableOpacity style={styles.moreButton}>
        <Icon name="ellipsis-vertical" size={20} color={theme.textSecondary} />
      </TouchableOpacity>
    </View>
  );

  const TabButton = ({
    title,
    isActive,
    onPress,
    count,
  }: {
    title: string;
    isActive: boolean;
    onPress: () => void;
    count?: number;
  }) => (
    <TouchableOpacity
      style={[
        styles.tabButton,
        isActive && [styles.activeTab, { backgroundColor: theme.accent }],
      ]}
      onPress={onPress}
    >
      <Text
        style={[styles.tabText, { color: isActive ? "white" : theme.text }]}
      >
        {title} {count !== undefined && count > 0 ? `(${count})` : ""}
      </Text>
    </TouchableOpacity>
  );

  const activeProducts = products.filter((p) => p.status === "active");
  const soldProducts = products.filter((p) => p.status === "sold");
  const reservedProducts = products.filter((p) => p.status === "reserved");

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.navigate("MainTabs")}>
          <Icon name="chevron-back" size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>
          Listings
        </Text>
      </View>

      <View style={styles.tabContainer}>
        <TabButton
          title="Active"
          isActive={activeTab === "active"}
          onPress={() => setActiveTab("active")}
          count={activeProducts.length}
        />
        <TabButton
          title="Sold"
          isActive={activeTab === "sold"}
          onPress={() => setActiveTab("sold")}
          count={soldProducts.length}
        />
        <TabButton
          title="Reserved"
          isActive={activeTab === "reserved"}
          onPress={() => setActiveTab("reserved")}
          count={reservedProducts.length}
        />
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.accent} />
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={[styles.errorText, { color: theme.text }]}>{error}</Text>
        </View>
      ) : (
        <FlatList
          data={getFilteredProducts()}
          keyExtractor={(item) => item._id}
          renderItem={renderProductItem}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={[styles.emptyText, { color: theme.text }]}>
                No products found
              </Text>
            </View>
          }
        />
      )}

      <TouchableOpacity
        style={[styles.floatingButton, { backgroundColor: theme.accent }]}
        onPress={() => navigation.navigate("CreateProduct" as never)}
      >
        <Icon name="add" size={24} color="white" />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

// Updated styles to include loading and error states
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
    marginTop: 20,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginLeft: 16,
  },
  tabContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  tabButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#f0f0f0",
  },
  activeTab: {
    backgroundColor: "#007AFF",
  },
  tabText: {
    fontSize: 14,
    fontWeight: "500",
  },
  listContainer: {
    padding: 16,
  },
  productCard: {
    flexDirection: "row",
    padding: 12,
    marginBottom: 12,
    borderRadius: 12,
    backgroundColor: "white",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  productImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: "#f0f0f0",
  },
  productInfo: {
    flex: 1,
    marginLeft: 12,
  },
  productTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 4,
  },
  locationContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  productLocation: {
    fontSize: 14,
    marginLeft: 4,
  },
  actionButtons: {
    flexDirection: "row",
    gap: 8,
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
  },
  soldButton: {
    borderColor: "#FF3B30",
    backgroundColor: "#FFF5F5",
  },
  reservedButton: {
    borderColor: "#FF9500",
    backgroundColor: "#FFF8F0",
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: "500",
  },
  statusContainer: {
    alignItems: "flex-start",
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginBottom: 4,
  },
  soldBadge: {
    backgroundColor: "#FF3B30",
  },
  reservedBadge: {
    backgroundColor: "#FF9500",
  },
  statusText: {
    fontSize: 10,
    fontWeight: "bold",
  },
  soldText: {
    color: "white",
  },
  reservedText: {
    color: "white",
  },
  moreButton: {
    padding: 8,
  },
  floatingButton: {
    position: "absolute",
    bottom: 30,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    fontSize: 16,
    textAlign: "center",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  emptyText: {
    fontSize: 16,
    textAlign: "center",
  },
});

export default MyListingsScreen;
