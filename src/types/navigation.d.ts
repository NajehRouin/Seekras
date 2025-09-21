import { NavigatorScreenParams } from "@react-navigation/native";

// Auth Stack Types
export type AuthStackParamList = {
  Login: undefined;
  Signup: {
    email?: string;
    fullName?: string;
    photo?: string;
  };
  Onboarding: undefined;
  ResetPassword: {
    email: string;
  };
  codInput: {
    email: string;
    codeVerived: string;
  };
  forgetpassword: undefined;
  CompleteProfile: {
    name: string;
    email: string;
    password: string;
    photo?: string;
  };
};

export type DrawerParamList = {
  MainTabs: undefined;
  Profile: { userId: string };
  Home: undefined;
  Notifications: undefined;
  AddNextTrip: undefined;
  CreateProduct: undefined;
  Weather: undefined;
};

// App Stack Types
export type AppStackParamList = {
  MainTabs: undefined;
  Profile: { userId: string };
  Settings: undefined;
  Feed: undefined;
  Marketplace: { openBottomSheet: boolean };
  MyWishlist: undefined;
  MyListings: undefined;
  CreateProduct: undefined;
  CreatePost: undefined;
  Notifications: undefined;
  Chat: undefined;
  chatProduct: undefined;
  group: undefined;
  AddGroup: undefined;
  ChatDetails: undefined;
  Comments: { postId: string };
  ProductDetails: { productId: string };
  ProfilSeller: { userId: string };
  CompleteProfile: undefined;
  EditProfile: undefined;
  AddProduct: undefined;
  AddTrip: undefined;
  AddnewTrip: undefined;
  TripDetails: { tripId: string };

  Weather: undefined;
  FeedDetails: { postId: string };
  Followings: undefined;
  followers: undefined;

  FollowingsUser: { userId: string };
  followersUser: { userId: string };
  DetailsProfile: { userId: string };
  SearchResults: { query: string };

  ChatDetails: {
    conversationId?: string;
    recipient?: {
      id: string;
      fullName: string;
      profileImage: string;
    };
  };

  ChatProductDetails: {
    conversationId?: string;
    recipient?: {
      id: string;
      fullName: string;
      profileImage: string;
    };
  };

  DetailsGroupe: {
    groupeId?: string;
    groupeInfo?: {
      name: string;
      avatar: string;
    };
  };
  InfoGroupe: {
    groupeId?: string;
  };
};

// Root Stack Types for Navigation between Auth and App
export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>; // Fix using NavigatorScreenParams correctly
  App: NavigatorScreenParams<AppStackParamList>; // Fix using NavigatorScreenParams correctly
};
