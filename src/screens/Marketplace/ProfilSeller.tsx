import {
  Image,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import React, { useState } from "react";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Icon } from "../../assets/Icons/Index";
import { profilIcon } from "../../assets/Index";
import { Ionicons } from "@expo/vector-icons";
import { Product } from "../../data/Marketplace";
import { useTheme } from "../../hooks/useTheme";
import { baseUrl } from "../../utils/api";
import { useFocusEffect } from "@react-navigation/native";

import { AppStackParamList } from "../../types/navigation";
import ProductSellerGrid from "../../components/Marketplace-Component/Products/ProductSellerGrid";

type ProfilSellerScreenProps = NativeStackScreenProps<
  AppStackParamList,
  "ProfilSeller"
>;

interface User {
  profileId: {
    fullName: string;
    profileImage: string;
  };
}

function ProfilSellerScreen({ route, navigation }: ProfilSellerScreenProps) {
  const { userId } = route.params;
  const [localProducts, setLocalProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const { theme } = useTheme();
  const [userById, setuserById] = useState<User>();
  const [liksCount, SetLiksCount] = useState<number>(0);
  const loadProducts = async () => {
    try {
      setLoading(true); // Set loading to true when refreshing

      const response = await fetch(`${baseUrl}/productsByUser/${userId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      const data = await response.json();
      setLocalProducts(data);

      setLoading(false);
    } catch (error) {
      console.error("Error fetching products:", error);
      setLoading(false);
    }
  };

  const fetUser = async () => {
    try {
      setLoading(true); // Set loading to true when refreshing

      const response = await fetch(`${baseUrl}/finduserById/${userId}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      const data = await response.json();
      setuserById(data?.findUser);
      SetLiksCount(data?.likes);

      setLoading(false);
    } catch (error) {
      console.error("Error fetching User:", error);
      setLoading(false);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      loadProducts();
      fetUser();
    }, []) // Dependencies to refetch when searchQuery or activeCategory changes
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#fff" barStyle="dark-content" />
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Icon name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>

        <View style={styles.headerActions}>
          <Image
            source={
              userById?.profileId?.profileImage
                ? { uri: userById?.profileId?.profileImage }
                : profilIcon
            }
            style={styles.sellerImage}
          />
          <View style={styles.sellerDetails}>
            <Text style={styles.sellerName}>
              {userById?.profileId?.fullName}
            </Text>
          </View>
        </View>
      </View>
      <View style={styles.actionRow}>
        <View style={[styles.actionItem, styles.actionItemLeft]}>
          <Icon name="heart" size={20} color="red" />
          <Text style={styles.actionText}>{liksCount} saved items</Text>
        </View>
        <View style={[styles.actionItem, styles.actionItemRight]}>
          <Icon name="chatbubble-ellipses" size={20} color="#000" />
          <Text style={styles.actionText}>Message</Text>
        </View>
      </View>
      <View style={styles.divider} />
      <View style={styles.listingsRow}>
        <Ionicons name="cart-sharp" size={24} color="black" />
        <Text style={styles.listingsText}>Your Listings</Text>
      </View>
      <View style={styles.divider} />
      {loading ? (
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <Text>Loading products...</Text>
        </View>
      ) : (
        <ScrollView style={{ paddingHorizontal: 0 }}>
          <ProductSellerGrid products={localProducts} navigation={navigation} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

export default ProfilSellerScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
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
    marginRight: 20,
  },
  headerActions: {
    marginLeft: 20,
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
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    paddingHorizontal: 15,
  },
  actionItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 10,
    backgroundColor: "#F7F7F9",
    height: "130%",
    borderRadius: 10,
  },
  actionItemLeft: {
    marginRight: 5,
  },
  actionItemRight: {
    marginLeft: 5,
  },
  actionText: {
    marginLeft: 8,
    fontSize: 14,
    color: "#000",
  },
  divider: {
    height: 1,
    backgroundColor: "#E4E6EB",
    marginHorizontal: 15,
    marginVertical: 7,
  },
  listingsRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    paddingVertical: 15,
    backgroundColor: "#F7F7F9",
  },
  listingsText: {
    marginLeft: 10,
    fontSize: 16,
    color: "#000",
    fontWeight: "500",
  },
});
