import React, { useEffect } from "react";
import { View, TouchableOpacity, Text, Alert } from "react-native";
import { LoginStyles } from "../../../styles/Auth-Styles/Login";
import CustomButton from "../../Reusables-Component/CustomButton";
import { useAuth } from "../../../stores/authStore";
import {
  GoogleSignin,
  statusCodes,
} from "@react-native-google-signin/google-signin";
import { loginGoogle } from "../../../utils/api";
import * as Facebook from "expo-auth-session/providers/facebook";
const Footer: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { setUser, setToken } = useAuth();
  const [request, response, promptAsync] = Facebook.useAuthRequest({
    clientId: "1513050003023440",
  });
  useEffect(() => {
    // Configure Google Sign-In
    GoogleSignin.configure({
      webClientId:
        "1045030991543-r5jnohrbi5g6dtn9ahbkfjphj9klfvh0.apps.googleusercontent.com",
      scopes: ["profile", "email"],
      iosClientId:
        "1045030991543-c1rh8t0tohi4vtfmdptlik5c1ibejkbi.apps.googleusercontent.com",
      offlineAccess: true,
    });
  }, []);

  const onGooglePress = async () => {
    let userInfo: any = null;
    try {
      await GoogleSignin.hasPlayServices();

      userInfo = await GoogleSignin.signIn();

      if (!userInfo?.data.idToken) {
        throw new Error("No ID token returned from Google Sign-In");
      }
      if (!userInfo?.data?.user) {
        throw new Error("No user information returned from Google Sign-In");
      }

      // Call backend with email and idToken
      const loginData = {
        email: userInfo?.data?.user.email,
      };
      const response = await loginGoogle(loginData);

      const user = {
        _id: response.user?._id,
        email: userInfo?.data.user.email || "",
        firstName: response.user?.firstName ?? userInfo?.data?.user?.familyName,
        lastName: response.user?.lastName ?? userInfo?.data?.user?.givenName,
        role: response.user?.role ?? "User",
        followers: response.user?.followers ?? ([] as any[]),
        following: response.user?.following ?? ([] as any[]),
        profileId: {
          profileImage:
            response.user?.profileId?.profileImage ??
            userInfo?.data.user.photo ??
            "",
          bio: response.user?.profileId?.bio ?? null,
          fullName:
            response.user?.profileId?.fullName ??
            userInfo?.data?.user.name ??
            "Unknown",
          city: response.user?.profileId?.city ?? null,
          birthday: response.user?.profileId?.birthday
            ? new Date(response.user.profileId.birthday)
            : new Date(),
          location: response.user?.profileId?.location ?? "",
          phoneNumber: response.user?.profileId?.phoneNumber ?? null,
          gender: response.user?.profileId?.gender ?? "unknown",
          points: response.user?.profileId?.points ?? 0,
          followRequestEnabled:
            response.user?.profileId?.followRequestEnabled ?? false,
          pushNotificationEnabled:
            response.user?.profileId?.pushNotificationEnabled ?? false,
          hobbiesId: response.user?.profileId?.hobbiesId ?? ([] as any[]),
          interestedId: response.user?.profileId?.interestedId ?? ([] as any[]),
        },
      };

      // Set token and user in auth store
      setToken(response.token);
      setUser(user, response.token);
    } catch (error: any) {
      // Handle case where user doesn't exist in backend
      if (
        (error.message?.includes("email n'existe pas") ||
          error.response?.status === 404) &&
        userInfo?.data?.user
      ) {
        navigation.navigate("Signup", {
          email: userInfo?.data?.user.email,
          photo: userInfo?.data?.user.photo,
          fullName: userInfo?.data?.user.name,
        });
        return;
      }

      let errorMessage = "Google login failed. Please try again.";
      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        errorMessage = "Google login was cancelled.";
      } else if (error.code === statusCodes.IN_PROGRESS) {
        errorMessage = "Google login is already in progress.";
      } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        errorMessage = "Google Play Services are not available or outdated.";
      } else if (error.message?.includes("invalid_client")) {
        errorMessage =
          "Invalid client configuration. Check Web Client ID and google-services.json.";
      } else {
        errorMessage = `Google login failed: ${
          error.message || "Invalid request. Check configuration."
        }`;
      }
    }
  };

  const FacebookeLogin = async () => {
    try {
      const result = await promptAsync();
      console.log("result", result);
    } catch (error: any) {
      if (
        (error.message?.includes("email n'existe pas") ||
          error.response?.status === 404) &&
        error.fbUserInfo
      ) {
        const [firstName] = (error.fbUserInfo.name || "").split(" ");
        navigation.navigate("Signup", {
          email: error.fbUserInfo.email,
          photo: error.fbUserInfo.picture?.data?.url ?? "",
          fullName: error.fbUserInfo.name ?? firstName ?? "Unknown",
        });
        return;
      }

      let errorMessage = "Facebook login failed. Please try again.";
      if (error.message?.includes("cancel")) {
        errorMessage = "Facebook login was cancelled.";
      } else if (error.message?.includes("invalid_client")) {
        errorMessage =
          "Invalid client configuration. Check Facebook App ID and configuration.";
      } else {
        errorMessage = `Facebook login failed: ${
          error.message || "Invalid request. Check configuration."
        }`;
      }
      Alert.alert("Error", errorMessage);
    }
  };

  return (
    <View style={LoginStyles.footerContainer}>
      <View style={LoginStyles.dividerContainer}>
        <View style={[LoginStyles.divider]} />
        <Text style={[LoginStyles.dividerText]}>Or continue with</Text>
        <View style={[LoginStyles.divider]} />
      </View>
      <View style={LoginStyles.socialButtonsContainer}>
        <CustomButton
          text="Google"
          onPress={onGooglePress}
          icon="logo-google"
          style={[LoginStyles.socialButton, { backgroundColor: "#ddddddff" }]}
          textStyle={{ color: "#4C4C4C" }}
          size="medium"
          iconColor="#4C4C4C"
        />
        <CustomButton
          text="Facebook"
          onPress={FacebookeLogin}
          icon="logo-facebook"
          style={[LoginStyles.socialButton, { backgroundColor: "#ddddddff" }]}
          textStyle={{ color: "#4C4C4C" }}
          size="medium"
          iconColor="#4C4C4C"
        />
      </View>
      <View style={LoginStyles.footerContainer}>
        <TouchableOpacity
          style={LoginStyles.linkButton}
          onPress={() => navigation.navigate("Signup")}
        >
          <Text style={[LoginStyles.linkText]}>Don't have an account?</Text>
          <Text style={[LoginStyles.linkTextBold]}> Register</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default Footer;
