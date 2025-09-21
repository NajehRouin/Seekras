import React from "react";
import {
  FlatList,
  TouchableOpacity,
  Text,
  View,
  ImageSourcePropType,
  Image,
} from "react-native";

import { Icon, IconName } from "../../../assets/Icons/Index";
import styles from "./MarketPlaceStyles";
import { fonts } from "../../../constants";
import campingImage from "../../../assets/hobies/Camping.jpg";
import hikingImage from "../../../assets/hobies/Hiking.jpg";
import rockClimbingImage from "../../../assets/hobies/Rock_Climbing.jpg";
import cavingImage from "../../../assets/hobies/Caving.jpg";
import wildlifePhotographyImage from "../../../assets/hobies/Wildlife_Photography.jpg";
import volunteeringImage from "../../../assets/hobies/Volunteering.jpg";
import kayakingImage from "../../../assets/hobies/Kayaking.jpg";
import cyclistImage from "../../../assets/hobies/Cyclist.jpg";
import paraglidingImage from "../../../assets/hobies/Paragliding.jpg";
import scubaDivingImage from "../../../assets/hobies/ScubaDiving.jpg";
import spearfishingImage from "../../../assets/hobies/Spearfishing.jpg";
import stargazingImage from "../../../assets/hobies/Stargazing.jpg";

type IconName =
  | "grid"
  | "car"
  | "home"
  | "bed"
  | "laptop"
  | "shirt"
  | "game-controller"
  | "flower"
  | "bonfire"; // Ajoute toutes les icônes utilisées

interface Category {
  id: string;
  name: string;
  icon?: IconName; // Pour la catégorie "All"
  image?: ImageSourcePropType; // Pour les autres catégories
}

interface CategoryListProps {
  activeCategory: string;
  setActiveCategory: (category: string) => void;
}

const categories: Category[] = [
  { id: "all", name: "All", icon: "grid" },
  { id: "Camping", name: "Camping", image: campingImage },
  { id: "Hiking", name: "Hiking", image: hikingImage },
  { id: "Rock Climbing", name: "Rock Climbing", image: rockClimbingImage },
  { id: "Caving", name: "Caving", image: cavingImage },
  {
    id: "Wildlife Photography",
    name: "Wildlife Photography",
    image: wildlifePhotographyImage,
  },
  { id: "Volunteering", name: "Volunteering", image: volunteeringImage },
  { id: "Kayaking", name: "Kayaking", image: kayakingImage },
  { id: "Cyclist", name: "Cyclist", image: cyclistImage },
  { id: "Paragliding", name: "Paragliding", image: paraglidingImage },
  { id: "Scuba Diving", name: "Scuba Diving", image: scubaDivingImage },
  { id: "Spearfishing", name: "Spearfishing", image: spearfishingImage },
  { id: "Stargazing", name: "Stargazing", image: stargazingImage },
];
const CategoryList: React.FC<CategoryListProps> = ({
  activeCategory,
  setActiveCategory,
}) => {
  return (
    <View style={styles.categoriesContainer}>
      <FlatList
        data={categories}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.categoryItem]}
            onPress={() => setActiveCategory(item.id)}
          >
            <TouchableOpacity
              onPress={() => setActiveCategory(item.id)}
              style={{
                backgroundColor:
                  activeCategory === item.id ? "#E7F3FF" : "#fff",
                padding: 10,
                borderRadius: 10,
              }}
            >
              {item.icon ? (
                <Icon
                  name={item.icon}
                  size={24}
                  color={activeCategory === item.id ? "#1877F2" : "#65676B"}
                />
              ) : item.image ? (
                <Image
                  source={item.image}
                  style={{
                    width: 26,
                    height: 26,
                  }}
                />
              ) : null}
            </TouchableOpacity>

            <Text
              style={[
                styles.categoryText,
                { fontFamily: fonts.medium },
                activeCategory === item.id && styles.activeCategoryText,
              ]}
            >
              {item.name}
            </Text>
          </TouchableOpacity>
        )}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoriesList}
      />
    </View>
  );
};

export default CategoryList;
