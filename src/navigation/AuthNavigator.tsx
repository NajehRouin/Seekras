import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { AuthStackParamList } from "../types/navigation";
import Login from "../screens/Auth/Login";
import Signup from "../screens/Auth/Signup";
import CompleteProfile from "../screens/Auth/CompleteProfile";
import OnboardingScreen from "../screens/Auth/Onboarding";
import ResetPassword from "../screens/Auth/ResetPassword";
import ForgetPasswordScreen from "../screens/Auth/ForgetPassword";
import CodeInputScreen from "../screens/Auth/CodeInput";

const AuthStack = createNativeStackNavigator<AuthStackParamList>(); // Type the navigator

export function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Onboarding">
        {(props) => (
          <OnboardingScreen
            {...props}
            onNavigateToAuth={() => props.navigation.navigate("Login")}
          />
        )}
      </AuthStack.Screen>
      <AuthStack.Screen name="Login" component={Login} />
      <AuthStack.Screen name="Signup" component={Signup} />
      <AuthStack.Screen name="CompleteProfile" component={CompleteProfile} />

      <AuthStack.Screen name="ResetPassword" component={ResetPassword} />
      <AuthStack.Screen
        name="forgetpassword"
        component={ForgetPasswordScreen}
      />

      <AuthStack.Screen name="codInput" component={CodeInputScreen} />
    </AuthStack.Navigator>
  );
}
