import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import {
  getFromStorage,
  saveToStorage,
  removeFromStorage,
} from "../utils/storageUtils";
import { fetchCurrentUser } from "../services/authService";

interface AuthContextType {
  user: LoginResponse["user"] | null;
  token: string | null;
  isLoading: boolean;
  setUser: (user: LoginResponse["user"], token: string) => void;
  setToken: (token: string) => void;
  clearAuth: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [user, setUserState] = useState<LoginResponse["user"] | null>(null);
  const [token, setTokenState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadAuthData = async () => {
      try {
        const savedToken = await getFromStorage<string>("token_key");
        const savedUser = await getFromStorage<LoginResponse["user"]>(
          "user_key"
        );

        if (savedToken && savedUser) {
          try {
            const currentUser = await fetchCurrentUser(savedToken);
            setTokenState(savedToken);
            setUserState(currentUser);
            await saveToStorage("user_key", currentUser);
          } catch (error: any) {
            if (error.message.includes("404")) {
              await clearAuth();
            }
          }
        } else {
          await clearAuth();
        }
      } catch (error) {
        await clearAuth();
      } finally {
        setIsLoading(false);
      }
    };

    loadAuthData();
  }, []);

  const storeUser = async (user: LoginResponse["user"], token: string) => {
    await saveToStorage("user_key", user);
    await saveToStorage("token_key", token);
    setUserState(user);
    setTokenState(token);
  };

  const setToken = async (token: string) => {
    await saveToStorage("token_key", token);
    setTokenState(token);
  };

  const clearAuth = async () => {
    await removeFromStorage("user_key");
    await removeFromStorage("token_key");
    setUserState(null);
    setTokenState(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        setUser: storeUser,
        setToken,
        clearAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
