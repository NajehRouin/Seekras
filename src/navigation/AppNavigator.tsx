import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { AppStackParamList } from "../types/navigation";
import MainTabs from "./MainTabs";
import Profile from "../screens/Profile/Profile";
import ChatDetails from "../screens/Chat/ChatDetails";
import ProductDetailsScreen from "../screens/Marketplace/ProductDetails";
import Notifications from "../screens/Profile/Notifications";

import TripDetails from "../screens/Trips/TripDetails";
import WeatherScreen from "../screens/Trips/Weather";
import CreateProductScreen from "../screens/Marketplace/CreateProduct";
import EditProfile from "../screens/Profile/EditProfile";
import AppDrawer from "./DrawerNavigator";
import CommentsScreen from "../components/Feed-Component/Feed/CommentsScreen";
import FeedDetails from "../components/Feed-Component/Feed/FeedDetails";
import AddNewTrip from "../screens/Trips/AddNewTrip";
import MarketplaceScreen from "../screens/Marketplace/Marketplace";
import MyListingsScreen from "../screens/Marketplace/MyListings";
import WishListScreen from "../screens/Marketplace/WishList";
import ProfilSellerScreen from "../screens/Marketplace/ProfilSeller";
import GroupScreen from "../screens/Group/GroupScreen";
import AddGroup from "../screens/Group/AddGroup";
import FollowingScreen from "../screens/Following/Following";
import FollowersScreen from "../screens/followers/followers";
import DetailsProfileScreen from "../screens/Profile/DetailsProfile";
import SearchResults from "../screens/Feed/SearchResults";

import FollowingByUserScreen from "../screens/Following/FollowingByUser";
import FollowerByUserScreen from "../screens/followers/FollowerByUser";
import DetailsGroupeScreen from "../screens/Group/DetailsGroupe";

import InfoGroupeScreen from "../screens/Group/InfoGroupe";
import ChatProductScreen from "../screens/ChatProduct/ChatProductScreen";
import ChatProductDetailsScreen from "../screens/ChatProduct/ChatProductDetails";

const AppStack = createNativeStackNavigator<AppStackParamList>(); // Type the navigator

export function AppNavigator() {
  return (
    <AppStack.Navigator>
      <AppStack.Screen
        name="MainTabs"
        component={AppDrawer}
        options={{ headerShown: false }}
      />
      <AppStack.Screen name="Profile" component={Profile} />
      <AppStack.Screen
        name="EditProfile"
        component={EditProfile}
        options={{ headerShown: false }}
      />
      <AppStack.Screen
        name="Notifications"
        component={Notifications}
        options={{ headerShown: false }}
      />

      <AppStack.Screen
        name="Marketplace"
        component={MarketplaceScreen}
        options={{
          headerShown: false, // Hide header for Settings screen
        }}
      />
      <AppStack.Screen
        name="MyListings"
        component={MyListingsScreen}
        options={{
          headerShown: false, // Hide header for Settings screen
        }}
      />

      <AppStack.Screen
        name="MyWishlist"
        component={WishListScreen}
        options={{
          headerShown: false, // Hide header for Settings screen
        }}
      />

      <AppStack.Screen
        name="ProfilSeller"
        component={ProfilSellerScreen}
        options={{
          headerShown: false, // Hide header for Settings screen
        }}
      />

      <AppStack.Screen
        name="AddTrip"
        component={AddNewTrip}
        options={{ headerShown: false }}
      />
      <AppStack.Screen
        name="ProductDetails"
        component={ProductDetailsScreen}
        options={{
          headerShown: false, // Hide header for Settings screen
        }}
      />
      <AppStack.Screen
        name="CreateProduct"
        component={CreateProductScreen}
        options={{
          headerShown: false, // Hide header for Settings screen
          presentation: "fullScreenModal",
        }}
      />
      <AppStack.Screen
        name="ChatDetails"
        component={ChatDetails}
        options={{ headerShown: false }}
      />

      <AppStack.Screen
        name="ChatProductDetails"
        component={ChatProductDetailsScreen}
        options={{ headerShown: false }}
      />

      <AppStack.Screen
        name="DetailsGroupe"
        component={DetailsGroupeScreen}
        options={{ headerShown: false }}
      />

      <AppStack.Screen
        name="InfoGroupe"
        component={InfoGroupeScreen}
        options={{ headerShown: false }}
      />
      <AppStack.Screen
        name="group"
        component={GroupScreen}
        options={{ headerShown: false }}
      />
      <AppStack.Screen
        name="AddGroup"
        component={AddGroup}
        options={{ headerShown: false }}
      />

      <AppStack.Screen
        name="Comments"
        component={CommentsScreen}
        options={{ headerShown: false }}
      />
      <AppStack.Screen name="TripDetails" component={TripDetails} />
      <AppStack.Screen name="FeedDetails" component={FeedDetails} />
      <AppStack.Screen name="Weather" component={WeatherScreen} />
      <AppStack.Screen
        name="Followings"
        component={FollowingScreen}
        options={{ headerShown: false }}
      />

      <AppStack.Screen
        name="followers"
        component={FollowersScreen}
        options={{ headerShown: false }}
      />

      <AppStack.Screen
        name="followersUser"
        component={FollowerByUserScreen}
        options={{ headerShown: false }}
      />

      <AppStack.Screen
        name="FollowingsUser"
        component={FollowingByUserScreen}
        options={{ headerShown: false }}
      />

      <AppStack.Screen
        name="DetailsProfile"
        component={DetailsProfileScreen}
        options={{ headerShown: false }}
      />

      <AppStack.Screen
        name="SearchResults"
        component={SearchResults}
        options={{ headerShown: false }}
      />

      <AppStack.Screen
        name="chatProduct"
        component={ChatProductScreen}
        options={{ headerShown: false }}
      />
    </AppStack.Navigator>
  );
}
