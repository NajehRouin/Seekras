import React from "react";
import { FlatList, View } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import ProductCard from "./ProductCard";
import styles from "./MarketPlaceStyles";
import { Product } from "../../../data/Marketplace";
import { AppStackParamList } from "../../../types/navigation";

interface ProductGridProps {
  products: Product[];
  navigation: NativeStackNavigationProp<AppStackParamList, "Marketplace">;
  onLikeToggle?: (productId: string, isLiked: boolean) => void;
}

const ProductGrid: React.FC<ProductGridProps> = ({
  products,
  navigation,
  onLikeToggle,
}) => {
  return (
    <FlatList
      data={products}
      renderItem={({ item }) => (
        <ProductCard
          product={item}
          navigation={navigation}
          onLikeToggle={onLikeToggle}
        />
      )}
      keyExtractor={(item) => item._id}
      numColumns={2}
      scrollEnabled={false}
      contentContainerStyle={styles.productsGrid}
      showsVerticalScrollIndicator={false}
      columnWrapperStyle={styles.productRow}
    />
  );
};

export default ProductGrid;
