import React, { useRef, useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  ScrollView,
  Platform,
} from "react-native";
import { useTheme } from "../../../hooks/useTheme";
import { Icon } from "../../../assets/Icons/Index";
import { gouvernorats } from "../../../screens/Marketplace/CreateProduct";
export const CONDITIONS = ["New", "Like New", "Good", "Fair", "Poor"];
import { Picker } from "@react-native-picker/picker";

interface FilterProductProps {
  isFilterModalVisible: boolean;
  setIsFilterModalVisible: (visible: boolean) => void;
  location: string;
  setLocation: (location: string) => void;
  sortOrder: string | null;
  setSortOrder: (order: string | null) => void;
  condition: string | null;
  setCondition: (condition: string | null) => void;
  applyFilters: () => void;
}

const FilterProduct: React.FC<FilterProductProps> = React.memo(
  ({
    isFilterModalVisible,
    setIsFilterModalVisible,
    location,
    setLocation,
    sortOrder,
    setSortOrder,
    condition,
    setCondition,
    applyFilters,
  }) => {
    const { theme } = useTheme();
    const gouvernoratsdownRef = useRef<View>(null);
    const [isgouvernoratsDropdownOpen, setIsGouvernoratsDropdownOpen] =
      useState(false);

    // Reset all fields when the modal is opened
    useEffect(() => {
      if (isFilterModalVisible) {
        setLocation("");
        setSortOrder(null);
        setCondition(null);
        setIsGouvernoratsDropdownOpen(false);
      }
    }, [isFilterModalVisible, setLocation, setSortOrder, setCondition]);

    return (
      <Modal
        visible={isFilterModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setIsFilterModalVisible(false)}
      >
        <View style={filterModalStyles.overlay}>
          <TouchableOpacity
            style={filterModalStyles.overlayTouch}
            onPress={() => setIsFilterModalVisible(false)}
          />
          <View
            style={[
              filterModalStyles.modalContainer,
              { backgroundColor: theme.background },
            ]}
          >
            <View style={filterModalStyles.header}>
              <Text style={[filterModalStyles.title, { color: theme.text }]}>
                Filters
              </Text>
              <TouchableOpacity onPress={() => setIsFilterModalVisible(false)}>
                <Icon name="close" size={24} color={theme.text} />
              </TouchableOpacity>
            </View>

            {/* Location Picker */}
            <View
              style={filterModalStyles.dropdownLocation}
              ref={gouvernoratsdownRef}
            >
              <TouchableOpacity
                style={filterModalStyles.dropdownButton}
                onPress={() =>
                  setIsGouvernoratsDropdownOpen(!isgouvernoratsDropdownOpen)
                }
              >
                <Text
                  style={
                    location
                      ? filterModalStyles.dropdownText
                      : filterModalStyles.placeholderText
                  }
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
                  style={filterModalStyles.chevronIcon}
                />
              </TouchableOpacity>
              {isgouvernoratsDropdownOpen && (
                <View style={filterModalStyles.dropdownListLocation}>
                  <ScrollView
                    style={filterModalStyles.dropdownScroll}
                    nestedScrollEnabled
                  >
                    {gouvernorats.map((g) => (
                      <TouchableOpacity
                        key={g}
                        style={filterModalStyles.dropdownItem}
                        onPress={() => {
                          console.log("g", g);
                          setLocation(g);
                          setIsGouvernoratsDropdownOpen(false);
                        }}
                      >
                        <Text style={filterModalStyles.dropdownItemText}>
                          {g}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}
            </View>

            {/* Sort By Price */}
            <View style={filterModalStyles.dropdownInput}>
              <Picker
                selectedValue={sortOrder}
                onValueChange={(itemValue) => setSortOrder(itemValue)}
                style={filterModalStyles.picker}
              >
                <Picker.Item label="Sort By Price" value="" enabled={false} />
                <Picker.Item label="Ascending" value="asc" />
                <Picker.Item label="Descending" value="desc" />
              </Picker>
              <Icon
                name="chevron-down"
                size={18}
                color="#333"
                style={filterModalStyles.chevronIcon}
              />
            </View>

            {/* Condition Picker */}
            <View style={filterModalStyles.dropdownInput}>
              <Picker
                selectedValue={condition}
                onValueChange={(itemValue) => setCondition(itemValue)}
                style={filterModalStyles.picker}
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
                style={filterModalStyles.chevronIcon}
              />
            </View>

            {/* Apply Button */}
            <TouchableOpacity
              style={[
                filterModalStyles.applyButton,
                { backgroundColor: theme.button },
              ]}
              onPress={applyFilters}
            >
              <Text style={filterModalStyles.applyButtonText}>
                Apply Filters
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  }
);

const filterModalStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  overlayTouch: {
    flex: 1,
  },
  modalContainer: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: 400,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
    marginBottom: 15,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
  },
  dropdownInput: {
    backgroundColor: "#F5F5F5",
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 1,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    position: "relative",
  },
  picker: {
    width: "90%",
    height: 55,
    color: "#333",
    textAlign: "center",
    ...Platform.select({
      ios: {
        paddingHorizontal: 0,
      },
      android: {
        paddingHorizontal: 0,
      },
    }),
  },
  dropdownLocation: {
    backgroundColor: "#F5F5F5",
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    position: "relative",
  },
  dropdownButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 8,
  },
  dropdownText: {
    fontSize: 16,
    color: "#333",
    flex: 1,
  },
  placeholderText: {
    fontSize: 16,
    color: "#999",
  },
  chevronIcon: {
    position: "absolute",
    right: 16,
    top: "50%",
    transform: [{ translateY: -9 }],
  },
  dropdownListLocation: {
    position: "absolute",
    bottom: 50,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#EAECEF",
    maxHeight: 300,
    zIndex: 1000,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  dropdownScroll: {
    flexGrow: 1,
  },
  dropdownItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#EAECEF",
  },
  dropdownItemText: {
    fontSize: 16,
    color: "#333",
    textAlign: "center",
  },
  applyButton: {
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  applyButtonText: {
    color: "white",
    fontWeight: "bold",
  },
});

export default FilterProduct;
