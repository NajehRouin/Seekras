import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  SafeAreaView,
  StatusBar,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Icon } from "../../assets/Icons/Index";
import { styles } from "../../styles/Trips-Styles/TripDetails";
import { baseUrl, getTripById } from "../../utils/api";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import { Picker } from "@react-native-picker/picker"; // Correct import
import moment from "moment";
import { useAuth } from "../../stores/authStore";
import Toast from "react-native-toast-message";
interface RouteParams {
  tripId: string;
}

interface Teammate {
  id: string;
  name: string;
  avatar: any;
}

interface Supply {
  id: string;
  name: string;
  assigned: string;
  status: "pending" | "confirmed";
}

interface Activity {
  id: string;
  name: string;
  time: string;
  location: string;
}

const TripDetails: React.FC = () => {
  const { user } = useAuth();
  const navigation = useNavigation();
  const route = useRoute();
  const { tripId } = route.params as RouteParams;

  const [tripDetails, setTripDetails] = useState({
    id: tripId,
    name: "",
    location: "",
    date: "",
    description: "",
    sportType: "",
    Image: "",
  });

  const [teammates, setTeammates] = useState<Teammate[]>([]);
  const [supplies, setSupplies] = useState<Supply[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);

  const [activeTab, setActiveTab] = useState<
    "details" | "supplies" | "activities"
  >("details");

  // Activity modal and picker states
  const [modalVisible, setModalVisible] = useState(false);
  const [newActivity, setNewActivity] = useState({
    name: "",
    time: new Date(),
    location: "",
  });
  const [isDatePickerVisible, setDatePickerVisible] = useState(false);
  const [isTimePickerVisible, setTimePickerVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  // Supply modal state
  const [supplyModalVisible, setSupplyModalVisible] = useState(false);
  const [newSupply, setNewSupply] = useState({
    name: "",
    assigned: "",
  });

  useEffect(() => {
    const fetchTripDetails = async () => {
      try {
        const response = await getTripById({ id: tripId });
        const trip = response.trip;

        setTripDetails({
          id: trip._id,
          name: trip.name,
          location: trip.location,
          date: trip.date,
          description: trip.description,
          sportType: trip.sportType,
          Image: trip.Image.startsWith("http")
            ? trip.Image
            : `${baseUrl}/${trip.Image}`,
        });

        setTeammates(
          trip.teammates.map((teammate: any) => ({
            id: teammate._id,
            name: teammate.profileId?.fullName || teammate.firstName,
            avatar:
              teammate.profileId?.profileImage ||
              "https://via.placeholder.com/50",
          }))
        );

        setSupplies(
          trip.supplies.map((supply: any) => ({
            id: supply._id,
            name: supply.name,
            assigned: supply.assigned,
            status: supply.status,
          }))
        );

        setActivities(
          trip.activities.length > 0
            ? trip.activities.map((activity: any) => ({
                id: activity._id,
                name: activity.name,
                time: activity.time,
                location: activity.location,
              }))
            : []
        );
      } catch (error) {
        console.log("Error fetching trip details:", error);
      }
    };

    fetchTripDetails();
  }, [tripId]);

  const confirmSupply = async (supplyId: string) => {
    try {
      const response = await fetch(`${baseUrl}/updateSupplyStatus`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ tripId, supplyId }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to update supply status");
      }

      const updatedTrip = await response.json();
      setSupplies(
        updatedTrip.trip.supplies.map((supply: any) => ({
          id: supply._id,
          name: supply.name,
          assigned: supply.assigned,
          status: supply.status,
        }))
      );
    } catch (error) {
      console.log("Error updating supply status:", error);
    }
  };

  const addActivity = async () => {
    try {
      const formattedTime = moment(newActivity.time).format("MMM DD, h:mm A");
      const response = await fetch(`${baseUrl}/addActivity`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          tripId,
          activity: {
            name: newActivity.name,
            time: formattedTime,
            location: newActivity.location,
          },
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to add activity");
      } else {
        Toast.show({
          type: "success",
          text1: `activity ${newActivity.name} Added `,
          text2: "activity Added successfully!",
        });
        const updatedTrip = await response.json();
        setActivities(
          updatedTrip.trip.activities.map((activity: any) => ({
            id: activity._id,
            name: activity.name,
            time: activity.time,
            location: activity.location,
          }))
        );

        setNewActivity({ name: "", time: new Date(), location: "" });
        setModalVisible(false);
        setSelectedDate(null);
      }
    } catch (error) {
      console.log("Error adding activity:", error);
    }
  };

  const addSupply = async () => {
    try {
      const response = await fetch(`${baseUrl}/addSupply`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          tripId,
          supply: {
            name: newSupply.name,
            assigned: newSupply.assigned,
            status: "pending",
          },
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to add supply");
      } else {
        Toast.show({
          type: "success",
          text1: `Supply ${newSupply.name} Added `,
          text2: "Supply Added successfully!",
        });
        const updatedTrip = await response.json();
        setSupplies(
          updatedTrip.trip.supplies.map((supply: any) => ({
            id: supply._id,
            name: supply.name,
            assigned: supply.assigned,
            status: supply.status,
          }))
        );

        setNewSupply({ name: "", assigned: "" });
        setSupplyModalVisible(false);
      }
    } catch (error) {
      console.log("Error adding supply:", error);
    }
  };

  const handleBack = () => {
    navigation.goBack();
  };

  const handleEditTrip = () => {
    // navigation.navigate('EditTrip', { tripId });
  };

  // Activity Date and Time Picker Handlers
  const showDatePicker = () => setDatePickerVisible(true);
  const hideDatePicker = () => setDatePickerVisible(false);

  const showTimePicker = () => setTimePickerVisible(true);
  const hideTimePicker = () => setTimePickerVisible(false);

  const handleDateConfirm = (date: Date) => {
    console.log("Date selected:", date);
    setSelectedDate(date);
    hideDatePicker();
    showTimePicker();
  };

  const handleTimeConfirm = (time: Date) => {
    if (selectedDate) {
      const combinedDateTime = new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth(),
        selectedDate.getDate(),
        time.getHours(),
        time.getMinutes()
      );
      setNewActivity({ ...newActivity, time: combinedDateTime });
    } else {
      setNewActivity({ ...newActivity, time });
    }
    hideTimePicker();
    setSelectedDate(null);
  };

  const handleActivityCancel = () => {
    hideDatePicker();
    hideTimePicker();
    setSelectedDate(null);
  };

  // Supply Modal Handlers
  const openSupplyModal = () => {
    setNewSupply({ name: "", assigned: teammates[0]?.name || "" });
    setSupplyModalVisible(true);
  };

  const closeSupplyModal = () => {
    setNewSupply({ name: "", assigned: "" });
    setSupplyModalVisible(false);
  };

  return (
    <View style={styles.safeArea}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent
      />

      {/* Header Image */}
      <View style={styles.imageContainer}>
        <Image
          source={{
            uri: tripDetails.Image || "https://via.placeholder.com/150",
          }}
          style={styles.headerImage}
          resizeMode="cover"
        />
        <View style={styles.overlay} />

        {/* Header Buttons */}
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Icon name="chevron-back-outline" size={28} color="#fff" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.editButton} onPress={handleEditTrip}>
          <Icon name="create-outline" size={24} color="#fff" />
        </TouchableOpacity>

        {/* Trip Title */}
        <View style={styles.titleContainer}>
          <Text style={styles.title}>{tripDetails.name}</Text>
          <View style={styles.locationContainer}>
            <Icon name="location-outline" size={16} color="#fff" />
            <Text style={styles.location}>{tripDetails.location}</Text>
          </View>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "details" && styles.activeTab]}
          onPress={() => setActiveTab("details")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "details" && styles.activeTabText,
            ]}
          >
            Details
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "supplies" && styles.activeTab]}
          onPress={() => setActiveTab("supplies")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "supplies" && styles.activeTabText,
            ]}
          >
            Supplies
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "activities" && styles.activeTab]}
          onPress={() => setActiveTab("activities")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "activities" && styles.activeTabText,
            ]}
          >
            Activities
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView style={styles.contentContainer}>
        {activeTab === "details" && (
          <View style={styles.detailsContainer}>
            <View style={styles.infoRow}>
              <Icon name="calendar-outline" size={20} color="#666" />
              <Text style={styles.infoText}>{tripDetails.date}</Text>
            </View>
            <View style={styles.infoRow}>
              <Icon name="bicycle-outline" size={20} color="#666" />
              <Text style={styles.infoText}>{tripDetails.sportType}</Text>
            </View>
            <View style={styles.descriptionContainer}>
              <Text style={styles.sectionTitle}>Description</Text>
              <Text style={styles.description}>{tripDetails.description}</Text>
            </View>
            <View style={styles.teammatesContainer}>
              <Text style={styles.sectionTitle}>Teammates</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.teammatesList}
              >
                {teammates.map((teammate) => (
                  <View key={teammate.id} style={styles.teammateItem}>
                    <Image
                      source={{ uri: teammate.avatar }}
                      style={styles.teammateAvatar}
                    />
                    <Text style={styles.teammateName}>{teammate.name}</Text>
                  </View>
                ))}
                <TouchableOpacity style={styles.addTeammate}>
                  <Icon name="add-outline" size={28} color="#666" />
                  <Text style={styles.addTeammateText}>Add</Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
            <View style={styles.weatherContainer}>
              <Text style={styles.sectionTitle}>Weather Forecast</Text>
              <View style={styles.weatherRow}>
                <View style={styles.weatherDay}>
                  <Text style={styles.weatherDate}>Jan 6</Text>
                  <Icon name="sunny-outline" size={28} color="#FFB800" />
                  <Text style={styles.weatherTemp}>23°C</Text>
                </View>
                <View style={styles.weatherDay}>
                  <Text style={styles.weatherDate}>Jan 7</Text>
                  <Icon name="partly-sunny-outline" size={28} color="#FFB800" />
                  <Text style={styles.weatherTemp}>22°C</Text>
                </View>
                <View style={styles.weatherDay}>
                  <Text style={styles.weatherDate}>Jan 8</Text>
                  <Icon name="rainy-outline" size={28} color="#4A90E2" />
                  <Text style={styles.weatherTemp}>19°C</Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {activeTab === "supplies" && (
          <View style={styles.suppliesContainer}>
            <View style={styles.suppliesHeader}>
              <Text style={styles.sectionTitle}>Trip Supplies</Text>
              <TouchableOpacity
                style={styles.addSupplyButton}
                onPress={openSupplyModal}
              >
                <Text style={styles.addSupplyText}>+ Add Item</Text>
              </TouchableOpacity>
            </View>

            {supplies.map((supply) => (
              <View key={supply.id} style={styles.supplyItem}>
                <View style={styles.supplyInfo}>
                  <Text style={styles.supplyName}>{supply.name}</Text>
                  <View style={styles.supplyAssigned}>
                    <Text style={styles.assignedLabel}>Assigned to: </Text>
                    <Text style={styles.assignedName}>{supply.assigned}</Text>
                  </View>
                </View>
                <View
                  style={[
                    styles.supplyStatus,
                    supply.status === "confirmed"
                      ? styles.confirmedStatus
                      : styles.pendingStatus,
                  ]}
                >
                  {user?.profileId?.fullName === supply.assigned ? (
                    <TouchableOpacity onPress={() => confirmSupply(supply.id)}>
                      <Text style={styles.statusText}>
                        {supply.status === "confirmed"
                          ? "Confirmed"
                          : "Pending"}
                      </Text>
                    </TouchableOpacity>
                  ) : (
                    <Text style={styles.statusText}>
                      {supply.status === "confirmed" ? "Confirmed" : "Pending"}
                    </Text>
                  )}
                </View>
              </View>
            ))}
          </View>
        )}

        {activeTab === "activities" && (
          <View style={styles.activitiesContainer}>
            <View style={styles.activitiesHeader}>
              <Text style={styles.sectionTitle}>Trip Schedule</Text>
              <TouchableOpacity
                style={styles.addActivityButton}
                onPress={() => setModalVisible(true)}
              >
                <Text style={styles.addActivityText}>+ Add Activity</Text>
              </TouchableOpacity>
            </View>

            {activities.map((activity) => (
              <View key={activity.id} style={styles.activityItem}>
                <View style={styles.activityTimeline}>
                  <View style={styles.timelineDot} />
                  <View style={styles.timelineLine} />
                </View>
                <View style={styles.activityContent}>
                  <Text style={styles.activityName}>{activity.name}</Text>
                  <View style={styles.activityDetails}>
                    <View style={styles.activityDetail}>
                      <Icon name="time-outline" size={16} color="#666" />
                      <Text style={styles.detailText}>{activity.time}</Text>
                    </View>
                    <View style={styles.activityDetail}>
                      <Icon name="location-outline" size={16} color="#666" />
                      <Text style={styles.detailText}>{activity.location}</Text>
                    </View>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Bottom Action Button */}
      <View style={styles.bottomButtonContainer}>
        <TouchableOpacity style={styles.mainActionButton}>
          <Text style={styles.mainActionText}>Chat with Team</Text>
        </TouchableOpacity>
      </View>

      {/* Add Activity Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => {
          setModalVisible(false);
          setSelectedDate(null);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add New Activity</Text>

            <Text style={styles.inputLabel}>Name</Text>
            <TextInput
              style={styles.input}
              value={newActivity.name}
              onChangeText={(text) =>
                setNewActivity({ ...newActivity, name: text })
              }
              placeholder="Enter activity name"
            />

            <Text style={styles.inputLabel}>Time</Text>
            <TouchableOpacity style={styles.input} onPress={showDatePicker}>
              <Text style={styles.timeText}>
                {moment(newActivity.time).format("MMM DD, h:mm A")}
              </Text>
            </TouchableOpacity>

            <DateTimePickerModal
              isVisible={isDatePickerVisible}
              mode="date"
              onConfirm={handleDateConfirm}
              onCancel={handleActivityCancel}
              date={newActivity.time}
            />
            <DateTimePickerModal
              isVisible={isTimePickerVisible}
              mode="time"
              onConfirm={handleTimeConfirm}
              onCancel={handleActivityCancel}
              date={newActivity.time}
            />

            <Text style={styles.inputLabel}>Location</Text>
            <TextInput
              style={styles.input}
              value={newActivity.location}
              onChangeText={(text) =>
                setNewActivity({ ...newActivity, location: text })
              }
              placeholder="Enter location"
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setModalVisible(false);
                  setSelectedDate(null);
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.saveButton,
                  (!newActivity.name || !newActivity.location) && {
                    opacity: 0.5,
                  },
                ]}
                onPress={addActivity}
                disabled={!newActivity.name || !newActivity.location}
              >
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Add Supply Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={supplyModalVisible}
        onRequestClose={closeSupplyModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add New Supply</Text>

            <Text style={styles.inputLabel}>Name</Text>
            <TextInput
              style={styles.input}
              value={newSupply.name}
              onChangeText={(text) =>
                setNewSupply({ ...newSupply, name: text })
              }
              placeholder="Enter supply name"
            />

            <Text style={styles.inputLabel}>Assigned To</Text>
            <Picker
              selectedValue={newSupply.assigned}
              onValueChange={(value) =>
                setNewSupply({ ...newSupply, assigned: value })
              }
              style={styles.picker}
            >
              {teammates.map((teammate) => (
                <Picker.Item
                  key={teammate.id}
                  label={teammate.name}
                  value={teammate.name}
                />
              ))}
            </Picker>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={closeSupplyModal}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.saveButton,
                  (!newSupply.name || !newSupply.assigned) && { opacity: 0.5 },
                ]}
                onPress={addSupply}
                disabled={!newSupply.name || !newSupply.assigned}
              >
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default TripDetails;
