import { baseUrl } from "../utils/api";

export const fetchCurrentUser = async (token: string) => {
  try {
    const res = await fetch(`${baseUrl}/current-user`, {
      method: "GET",
      headers: {
        Authorization: `${token}`,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      if (
        res.status === 404 &&
        errorData.error === "Invalid or expired token."
      ) {
        throw new Error("INVALID_TOKEN");
      }
      throw new Error(`HTTP Error: ${res.status}`);
    }

    const data = await res.json();
    if (!data.user) {
      throw new Error("No user data in response");
    }

    return data.user;
  } catch (error: any) {
    throw error;
  }
};
