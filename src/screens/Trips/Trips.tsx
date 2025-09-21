import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  SafeAreaView,
  ActivityIndicator,
} from "react-native";
import {
  useNavigation,
  NavigationProp,
  useFocusEffect,
} from "@react-navigation/native"; // Importez useFocusEffect
import { Icon } from "../../assets/Icons/Index";
import CustomInput from "../../components/Reusables-Component/CustomInput";
import { styles } from "../../styles/Trips-Styles/Trips";
import { baseUrl, getAllTrips } from "../../utils/api";
import { useAuth } from "../../stores/authStore";

interface Trip {
  id: string;
  name: string;
  date: string;
  location: string;
  image: string;
}

type AppStackParamList = {
  TripDetails: { tripId: string };
};

const TripsScreen: React.FC = () => {
  const navigation = useNavigation();
  const nav = useNavigation<NavigationProp<AppStackParamList, "TripDetails">>();
  const [searchQuery, setSearchQuery] = useState("");
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { token } = useAuth();

  // Fonction pour récupérer les trips
  const fetchTrips = async () => {
    try {
      setLoading(true);
      const response = await getAllTrips({ token });
      const formattedTrips: Trip[] = response.trips.map((trip: any) => ({
        id: trip._id,
        name: trip.name,
        date: trip.date,
        location: trip.location,
        image: trip.Image.startsWith("http")
          ? trip.Image
          : `${baseUrl}/${trip.Image}`,
      }));
      setTrips(formattedTrips);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch trips");
    } finally {
      setLoading(false);
    }
  };

  // Utilisez useFocusEffect pour recharger les données lorsque l'écran est affiché
  useFocusEffect(
    React.useCallback(() => {
      fetchTrips();
    }, [token]) // Dépendance sur le token pour recharger si le token change
  );

  // Filter trips based on search query
  const filteredTrips = trips.filter(
    (trip) =>
      trip.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trip.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Navigate to trip details
  const navigateToTripDetails = (tripId: string) => {
    nav?.navigate("TripDetails", { tripId: tripId });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Indicateur de chargement */}
        {loading && <ActivityIndicator size="large" color="#0000ff" />}
        {error && <Text style={styles.errorText}>{error}</Text>}

        <CustomInput
          placeholder="Search trips..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          rightIcon="search-outline"
          containerStyle={{ marginBottom: 20 }}
        />
        <Text style={styles.tripName}>{"My latest trips"}</Text>

        <ScrollView
          style={styles.tripsList}
          showsVerticalScrollIndicator={false}
        >
          {filteredTrips.map((trip) => (
            <TouchableOpacity
              key={trip.id}
              style={styles.tripItem}
              onPress={() => navigateToTripDetails(trip.id)}
            >
              <Image
                source={{ uri: trip.image }}
                style={styles.tripImage}
                resizeMode="cover"
              />
              <View style={styles.tripDetails}>
                <Text style={styles.tripName}>{trip.name}</Text>
                <View style={styles.tripInfo}>
                  <Icon name="calendar-outline" size={16} color="#555" />
                  <Text style={styles.tripDate}>{trip.date}</Text>
                </View>
                <View style={styles.tripInfo}>
                  <Icon name="location-outline" size={16} color="#555" />
                  <Text style={styles.tripLocation}>{trip.location}</Text>
                </View>
              </View>
              <Icon name="chevron-forward-outline" size={24} color="#555" />
            </TouchableOpacity>
          ))}

          {filteredTrips.length === 0 && !loading && (
            <View style={styles.noTripsContainer}>
              <Icon name="sad-outline" size={48} color="#ccc" />
              <Text style={styles.noTripsText}>No trips found</Text>
              <Text style={styles.noTripsSubtext}>
                Try a different search or add a new trip
              </Text>
            </View>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

export default TripsScreen;
