export const baseUrl: string = "http://10.201.126.140:5000/api";
export const API_URL = "http://10.201.126.140:5000";
import * as ImagePicker from "expo-image-picker";
import { Product, ProcustUser } from "../data/Marketplace";

interface ApiConfig {
  token: string;
}

interface Sender {
  id: string;
  firstName: string;
  fullName: string;
  profileImage: string;
}

interface LastMessage {
  id: string;
  message: string;
  createdAt: string;
}

interface ChatMessage {
  id: string;
  sender: Sender;
  message: string;
  sender_id?: string;
  time: string;
  unreadCount?: number;
  isAdmin?: boolean;
  type?: "sent" | "received";
  is_read?: boolean;
  createdAt: string;
}

interface OnlineFriend {
  id: string;
  name: string;
  avatar: string;
  status: boolean;
}

interface Conversation {
  _id: string;
  participants: Sender[];
  lastMessage: LastMessage;
  createdAt: string;
  updatedAt: string;
  unreadCount?: number;
}

export const login = async (body: LoginBody): Promise<LoginResponse> => {
  try {
    const response = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const data: LoginResponse = await response.json();

    if (response.status == 400) {
      throw new Error(`${data?.message}`);
    }
    return data;
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : "Login failed");
  }
};

export const loginGoogle = async (body: LoginBody): Promise<LoginResponse> => {
  try {
    const response = await fetch(`${baseUrl}/auth/loginGoogle`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const data: LoginResponse = await response.json();

    if (response.status == 400) {
      throw new Error(`${data?.message}`);
    }
    return data;
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : "Login failed");
  }
};

export const Register = async (
  body: RegisterBody
): Promise<RegisterResponse> => {
  try {
    const response = await fetch(`${baseUrl}/auth/signup`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const data: RegisterResponse = await response.json();

    if (response.status == 400) {
      throw new Error(`${data?.message}`);
    }

    return data;
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : "register failed");
  }
};

export const createPost = async ({
  title,
  content,
  groupId,
  postType,
  postCategoryId,
  visibility,
  locationName,
  mediaUrls,
  peopleTag,
  token,
}: CreatePostParams) => {
  try {
    const formData = new FormData();

    formData.append("title", title);
    if (content) formData.append("content", content);
    if (groupId) formData.append("groupId", groupId);
    formData.append("postType", postType);
    if (postCategoryId) formData.append("postCategoryId", postCategoryId);
    formData.append("visibility", visibility);
    if (locationName) formData.append("locationName", locationName);
    // Convertir peopleTag en tableau d'IDs et le sérialiser en JSON
    if (peopleTag && peopleTag.length > 0) {
      const peopleTagIds = peopleTag.map((user) =>
        typeof user === "string" ? user : user._id
      );
      formData.append("peopleTag", JSON.stringify(peopleTagIds));
    }

    for (let i = 0; i < mediaUrls.length; i++) {
      const uri = mediaUrls[i];
      const fileName = uri.split("/").pop() || `image_${i}.jpg`;
      const type = `image/${fileName.split(".").pop()}`;

      const response = await fetch(uri);
      const blob = await response.blob();

      formData.append("mediaUrls", {
        uri,
        filename: fileName,
        name: fileName,
        type,
      } as any); // Ajout correct d'une image à FormData
    }

    const response = await fetch(`${baseUrl}/create-post`, {
      method: "POST",
      headers: {
        Authorization: `${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error creating post:", errorData);
      throw new Error(errorData.message || "Failed to create post");
    }

    return await response.json();
  } catch (error: any) {
    console.error("Error creating post:", error.message);
    throw error;
  }
};

export const fetchPosts = async ({ token }: any): Promise<any> => {
  try {
    const response = await fetch(`${baseUrl}/posts`, {
      headers: {
        Authorization: `${token}`,
      },
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch posts");
    }

    return data;
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "Something went wrong"
    );
  }
};

export const fetchPostByser = async ({ token }: any): Promise<any> => {
  try {
    const response = await fetch(`${baseUrl}/PostCurrentUser`, {
      headers: {
        Authorization: `${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error creating post:", errorData);
      throw new Error(errorData.message || "Failed to create post");
    }

    return await response.json();
  } catch (error) {}
};

export const getallUsers = async ({ token }: any): Promise<TaggedUsers[]> => {
  try {
    const response = await fetch(`${baseUrl}/allUsers`, {
      headers: {
        Authorization: `${token}`,
      },
    });
    const data: GetAllUsersResponse = await response.json();

    return data.findUsers;
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "error fetching users"
    );
  }
};

export const findAllUsers = async (): Promise<TaggedUsers[]> => {
  try {
    const response = await fetch(`${baseUrl}/findAllUsers`, {});
    const data: GetAllUsersResponse = await response.json();

    return data.findUsers;
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "error fetching users"
    );
  }
};

// const handlePost = async () => {
//   try {
//     setIsSubmitting(true);

//     // Prepare post data
//     const postData = {
//       userId: currentUserId,
//       title: title,
//       content: body,
//       mediaUrls: selectedImages.length ? selectedImages.join(",") : null,
//       postType: getPostType(),
//       locationName: destination || null,
//       taggedUsers: taggedPeople.map(person => person.id).join(",")
//     };

//     console.log("Submitting post:", postData);

//     // Send post to API
//     const response = await axios.post(API_URL, postData);

//     console.log("Post created successfully:", response.data);
//     Alert.alert("Success", "Your post has been published!");
//     navigation.goBack();
//   } catch (error) {
//     console.error("Error creating post:", error);
//     Alert.alert("Error", "Failed to publish your post. Please try again.");
//   } finally {
//     setIsSubmitting(false);
//   }
// };

export const createComment = async ({
  postId,
  parentCommentId,
  content,
  token,
}: CommentParams): Promise<CommentResponseData> => {
  try {
    const response = await fetch(`${baseUrl}/comment-post`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `${token}`,
      },
      body: JSON.stringify({
        postId,
        parentCommentId,
        content,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to create comment");
    }

    return data; // Retourne toute la réponse de l'API
  } catch (error) {
    console.error("Error in createComment:", error);
    throw error;
  }
};

export const createTrip = async ({
  image,
  name,
  location,
  date,
  description,
  sportType,
  teammates,
  supplies,
}: CreateTripParams) => {
  try {
    const formData = new FormData();
    formData.append("image", {
      uri: image.uri,
      name: image.fileName || `image-${Date.now()}.jpg`,
      type: image.mimeType || "image/jpeg",
    } as any);
    formData.append("name", name);
    formData.append("location", location);
    formData.append("date", date);
    formData.append("description", description);
    formData.append("sportType", sportType);
    formData.append("teammates", JSON.stringify(teammates));
    formData.append("supplies", JSON.stringify(supplies));

    const response = await fetch(`${baseUrl}/create-trip`, {
      method: "POST",
      headers: {
        "Content-Type": "multipart/form-data",
      },
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Error creating trip:", data);
      throw new Error(data.message || "Failed to create trip");
    }

    return data; // Returns { message: "Trip created successfully", trip: { id, name, ... } }
  } catch (error: any) {
    console.error("Error creating trip:", error.message);
    throw error;
  }
};

export const getAllTrips = async ({ token }: any): Promise<any> => {
  try {
    const response = await fetch(`${baseUrl}/Alltrips`, {
      headers: {
        Authorization: `${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error creating post:", errorData);
      throw new Error(errorData.message || "Failed to create post");
    }

    return await response.json();
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "error fetching Trips"
    );
  }
};

export const getTripById = async ({ id }: { id: string }): Promise<any> => {
  try {
    const response = await fetch(`${baseUrl}/tripById`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ id }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || "Failed to fetch trip");
    }

    return await response.json();
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "Error fetching trip"
    );
  }
};

export const createProduct = async ({
  images,
  title,
  price,
  description,
  location,
  category,
  condition,
  listingType,
  token,
}: ProductParams) => {
  try {
    const formData = new FormData();

    formData.append("title", title);
    formData.append("price", price);
    formData.append("description", description);
    formData.append("location", location);
    formData.append("category", category);
    formData.append("condition", condition);
    formData.append("listingType", listingType);
    for (let i = 0; i < images.length; i++) {
      const uri = images[i];
      const fileName = uri.split("/").pop() || `image_${i}.jpg`;
      const type = `image/${fileName.split(".").pop()}`;

      const response = await fetch(uri);
      const blob = await response.blob();

      formData.append("images", {
        uri,
        filename: fileName,
        name: fileName,
        type,
      } as any); // Ajout correct d'une image à FormData
    }

    const response = await fetch(`${baseUrl}/create-product`, {
      method: "POST",
      headers: {
        Authorization: `${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error creating Product:", errorData);
      throw new Error(errorData.message || "Failed to create Product");
    }

    return await response.json();
  } catch (error: any) {
    console.error("Error creating product:", error.message);
    throw error;
  }
};

export const fetchProducts = async (
  searchQuery?: string,
  category?: string,
  token?: string
): Promise<Product[]> => {
  try {
    let url = `${baseUrl}/products`;
    const params = new URLSearchParams();
    if (searchQuery) params.append("search", searchQuery);
    if (category && category !== "all") params.append("category", category);
    if (params.toString()) url += `?${params.toString()}`;
    const response = await fetch(url, {
      headers: {
        Authorization: ` ${token}`,
        "Content-Type": "application/json",
      },
    });

    const data = await response.json();
    return data.products || data;
  } catch (error) {
    console.error("Erreur API :", error);
    return [];
  }
};

export const fetchProductById = async (id: string): Promise<Product | null> => {
  try {
    const response = await fetch(`${baseUrl}/products/${id}`);

    if (!response.ok) {
      const errorText = await response.text();
      console.log("Error response:", errorText);
    }
    const data = await response.json();

    return data.product || data;
  } catch (error) {
    return null;
  }
};

export const toggleProductLike = async (
  productId: string,
  token: string
): Promise<Product | null> => {
  try {
    const response = await fetch(`${baseUrl}/products/${productId}/like`, {
      method: "POST",
      headers: {
        Authorization: `${token}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error("Erreur lors de la modification du like");
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Erreur API :", error);
    return null;
  }
};

export const RecherchePost = async (
  token: string | undefined,
  query: string | undefined
): Promise<Post[]> => {
  try {
    const url = query
      ? `${baseUrl}/filterPost?name=${encodeURIComponent(query)}`
      : `${baseUrl}/posts`;

    const response = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: token ? `${token}` : "",
        "Content-Type": "application/json",
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to fetch posts");
    }
    return data.posts || [];
  } catch (error) {
    return [];
  }
};

export const whishLitsProducts = async (
  searchQuery?: string,
  category?: string,
  token?: string
): Promise<Product[]> => {
  try {
    let url = `${baseUrl}/listLikes`;
    const params = new URLSearchParams();
    if (searchQuery) params.append("search", searchQuery);
    if (category && category !== "all") params.append("category", category);
    if (params.toString()) url += `?${params.toString()}`;
    const response = await fetch(url, {
      headers: {
        Authorization: ` ${token}`,
        "Content-Type": "application/json",
      },
    });
    if (!response.ok) {
      throw new Error("Erreur lors de la récupération des produits");
    }

    const data = await response.json();
    return data.products || data;
  } catch (error) {
    console.error("Erreur API :", error);
    return [];
  }
};

export const ListingProducts = async (
  token?: string
): Promise<ProcustUser[]> => {
  try {
    const response = await fetch(`${baseUrl}/productsCurrentUser`, {
      headers: {
        Authorization: ` ${token}`,
        "Content-Type": "application/json",
      },
    });
    if (!response.ok) {
      throw new Error("Erreur lors de la récupération des produits");
    }

    const data = await response.json();
    return data.products || data;
  } catch (error) {
    console.error("Erreur API :", error);
    return [];
  }
};

export const suggested = async ({ token }: any): Promise<any> => {
  try {
    const response = await fetch(`${baseUrl}/suggested`, {
      headers: {
        Authorization: `${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error creating users:", errorData);
      throw new Error(errorData.message || "Failed to fetch users");
    }

    return await response.json();
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "error fetching users"
    );
  }
};

//for current user
export const following = async ({ token }: any): Promise<any> => {
  try {
    const response = await fetch(`${baseUrl}/following`, {
      headers: {
        Authorization: `${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error creating users:", errorData);
      throw new Error(errorData.message || "Failed to fetch users");
    }

    return await response.json();
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "error fetching users"
    );
  }
};
//for current user
export const followers = async ({ token }: any): Promise<any> => {
  try {
    const response = await fetch(`${baseUrl}/followers`, {
      headers: {
        Authorization: `${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error creating users:", errorData);
      throw new Error(errorData.message || "Failed to fetch users");
    }

    return await response.json();
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "error fetching users"
    );
  }
};

export const followingByUser = async (
  idUser: string,
  { token }: any
): Promise<any> => {
  try {
    const response = await fetch(`${baseUrl}/followingByUser/${idUser}`, {
      headers: {
        Authorization: `${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error  users:", errorData);
      throw new Error(errorData.message || "Failed to fetch users");
    }

    return await response.json();
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "error fetching users"
    );
  }
};

export const followersByUser = async (
  idUser: string,
  { token }: any
): Promise<any> => {
  try {
    const response = await fetch(`${baseUrl}/followersByUser/${idUser}`, {
      headers: {
        Authorization: `${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error  users:", errorData);
      throw new Error(errorData.message || "Failed to fetch users");
    }

    return await response.json();
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "error fetching users"
    );
  }
};

export const sendinvitaion = async (
  userId?: string,
  targetId?: string
): Promise<any> => {
  try {
    const response = await fetch(
      `${baseUrl}/${userId}/friend-request/${targetId}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error  users:", errorData);
      throw new Error(errorData.message || "Failed to sent invitation");
    }

    return await response.json();
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "error  to sent invitation"
    );
  }
};

export const acceptInvitaion = async (
  userId?: string,
  senderId?: string
): Promise<any> => {
  try {
    const response = await fetch(
      `${baseUrl}/${userId}/accept-friend/${senderId}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error  users:", errorData);
      throw new Error(errorData.message || "Failed to sent invitation");
    }

    return await response.json();
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "error  to sent invitation"
    );
  }
};

export const cancelFriendRequest = async (friendId: string, { token }: any) => {
  try {
    const response = await fetch(`${baseUrl}/cancel-friend/${friendId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `${token}`,
      },
      body: JSON.stringify({}),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || "Failed to cancel friend request");
    }

    return await response.json();
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "An unexpected error occurred"
    );
  }
};

export const fetchUserFriends = async ({
  token,
  idUser,
}: any): Promise<any> => {
  try {
    const response = await fetch(`${baseUrl}/findUser/${idUser}`, {
      headers: {
        Authorization: `${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json();

      throw new Error(errorData.message || "Failed to create post");
    }

    return await response.json();
  } catch (error) {}
};

// Récupérer toutes les conversations
export const getAllConversation = async ({
  token,
}: any): Promise<Conversation[]> => {
  try {
    const response = await fetch(`${baseUrl}/conversations`, {
      headers: {
        Authorization: `${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json();

      throw new Error(errorData.message || "Failed to fetch conversations");
    }

    return await response.json();
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "Error fetching conversations"
    );
  }
};

// Récupérer les messages d'une conversation spécifique
export const getConversationMessages = async (
  conversationId: string,
  { token }: ApiConfig
): Promise<ChatMessage[]> => {
  try {
    const response = await fetch(
      `${baseUrl}/conversations/${conversationId}/messages`,
      {
        headers: {
          Authorization: `${token}`,
        },
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error fetching messages:", errorData);
      throw new Error(errorData.message || "Failed to fetch messages");
    }

    const data = await response.json();
    return data; // L'API renvoie directement la liste des messages
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "Error fetching messages"
    );
  }
};

// Envoyer un nouveau message
export const sendMessage = async (
  conversationId: string,
  messageContent: string,
  recipientId: string,
  { token }: ApiConfig
): Promise<{ conversation: Conversation; message: ChatMessage }> => {
  try {
    const response = await fetch(`${baseUrl}/conversations`, {
      method: "POST",
      headers: {
        Authorization: `${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId: recipientId,
        message: messageContent,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error sending message:", errorData);
      throw new Error(errorData.message || "Failed to send message");
    }

    return await response.json();
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "Error sending message"
    );
  }
};

export const createConversation = async (
  userId: string,
  message: string,
  { token }: { token: string }
) => {
  const response = await fetch(`${baseUrl}/conversations`, {
    method: "POST",
    headers: {
      Authorization: ` ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ userId, message }),
  });

  if (!response.ok) {
    throw new Error(`Erreur HTTP: ${response.status}`);
  }

  return await response.json();
};

export const markMessagesAsRead = async (
  conversationId: string,
  { token }: { token: string }
) => {
  const response = await fetch(
    `${baseUrl}/conversations/${conversationId}/read`,
    {
      method: "PUT",
      headers: {
        Authorization: `${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}), // Corps vide pour PUT
    }
  );

  if (!response.ok) {
    throw new Error(`Erreur HTTP: ${response.status}`);
  }

  return await response.json();
};

export const getOnlineFriends = async ({ token }: { token: string }) => {
  const response = await fetch(`${baseUrl}/online-friends`, {
    method: "GET",
    headers: {
      Authorization: `${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Erreur HTTP: ${response.status}`);
  }

  return await response.json();
};

//create groupe for chat

export const createGroup = async ({
  image,
  name,
  members,
  token,
}: createGroupe) => {
  try {
    const formData = new FormData();
    formData.append("image", {
      uri: image.uri,
      name: image.fileName || `image-${Date.now()}.jpg`,
      type: image.mimeType || "image/jpeg",
    } as any);

    formData.append("name", name);

    formData.append("members", JSON.stringify(members));
    const response = await fetch(`${baseUrl}/create-groupe`, {
      method: "POST",
      headers: {
        "Content-Type": "multipart/form-data",
        Authorization: `${token}`,
      },
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Error creating trip:", data);
      throw new Error(data.message || "Failed to create trip");
    }

    return data;
  } catch (error: any) {
    console.error("Error creating groupe:", error.message);
    throw error;
  }
};

// Récupérer toutes les conversations groupe
export const getAllConversationsGroupe = async ({
  token,
}: any): Promise<responsechat[]> => {
  try {
    const response = await fetch(`${baseUrl}/Allgroupe`, {
      headers: {
        Authorization: `${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json();

      throw new Error(errorData.message || "Failed to fetch conversations");
    }

    return await response.json();
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "Error fetching conversations"
    );
  }
};

// Récupérer les messages d'une conversation spécifique dans un groupe
export const getConversationGroupe = async (
  groupeId: string,
  { token }: ApiConfig
): Promise<ChatMessage[]> => {
  try {
    const response = await fetch(`${baseUrl}/groupe/${groupeId}/messages`, {
      headers: {
        Authorization: `${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error fetching messages:", errorData);
      throw new Error(errorData.message || "Failed to fetch messages");
    }

    const data = await response.json();
    return data; // L'API renvoie directement la liste des messages
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "Error fetching messages"
    );
  }
};

// Envoyer un nouveau message
export const sendMessageGroupe = async (
  groupeId: string,
  messageContent: string,
  { token }: ApiConfig
): Promise<{ conversation: ConversationGroupe; message: ChatMessage }> => {
  try {
    const response = await fetch(`${baseUrl}/groupe/${groupeId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: messageContent,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error sending message:", errorData);
      throw new Error(errorData.message || "Failed to send message");
    }

    return await response.json();
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "Error sending message"
    );
  }
};

//ConversationGroupe
//inforgroupe
export const inforgroupe = async (groupeId: string): Promise<any> => {
  try {
    const response = await fetch(`${baseUrl}/groupeinfo/${groupeId}`);

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error feteching groupe:", errorData);
      throw new Error(errorData.message || "Failed to fetch groupe ");
    }

    return await response.json();
  } catch (error) {}
};

export const addMembreGroupe = async (
  groupeId: string,
  userId: string
): Promise<any> => {
  try {
    const response = await fetch(`${baseUrl}/addMemberGroupe/${groupeId}`, {
      method: "Post",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId: userId,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error add:", errorData);
      throw new Error(errorData.message || "Failed to add ");
    }

    return await response.json();
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "Error sending message"
    );
  }
};

export const deleteMembre = async (
  groupeId: string,
  userId: string
): Promise<any> => {
  try {
    const response = await fetch(`${baseUrl}/deletMembre/${groupeId}`, {
      method: "delete",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId: userId,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error deleted:", errorData);
      throw new Error(errorData.message || "Failed to deleted");
    }

    return await response.json();
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "Error sending message"
    );
  }
};

export const getListUser = async (groupeId: string): Promise<any> => {
  try {
    const response = await fetch(`${baseUrl}/membersgroupe/${groupeId}`, {
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error fetech user:", errorData);
      throw new Error(errorData.message || "Failed to fetch user");
    }

    return await response.json();
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "Error fetch user"
    );
  }
};

//update groupe

export const updateGroupe = async (
  groupeId: string,
  { image, name }: { image?: SelectedImage | null; name?: string }
) => {
  const formData = new FormData();

  // Ajouter le nom seulement s'il est défini
  if (name !== undefined) {
    formData.append("name", name);
  }

  if (image) {
    formData.append("image", {
      uri: image.uri,
      name: image.fileName || `image-${Date.now()}.jpg`,
      type: image.mimeType || "image/jpeg",
    } as any);
  }

  const response = await fetch(`${baseUrl}/updateGroupe/${groupeId}`, {
    method: "PUT",
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Échec de la mise à jour");
  }

  return data;
};

export const createChatProduct = async ({
  userId,
  message,
  image,
  token,
}: {
  userId: string;
  message: string;
  image?: string;
  token: string;
}) => {
  const payload: { userId: string; message: string; image?: string } = {
    userId,
    message,
  };

  if (image !== undefined) {
    payload.image = image;
  }

  const response = await fetch(`${baseUrl}/chatproduct`, {
    method: "POST",
    headers: {
      Authorization: `${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `Erreur HTTP: ${response}`);
  }

  return await response.json();
};

// Récupérer toutes les conversations Products
export const getAllChatProduct = async ({
  token,
}: any): Promise<Conversation[]> => {
  try {
    const response = await fetch(`${baseUrl}/chatproduct`, {
      headers: {
        Authorization: `${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json();

      throw new Error(errorData.message || "Failed to fetch conversations");
    }

    return await response.json();
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "Error fetching conversations"
    );
  }
};

//send new  message conversation product
export const sendMessageProduct = async (
  conversationId: string,
  messageContent: string,
  recipientId: string,
  { token }: ApiConfig,
  image?: string // ← Doit être le dernier paramètre pour être vraiment optionnel
): Promise<{ conversation: Conversation; message: ChatMessage }> => {
  try {
    const payload = {
      userId: recipientId,
      message: messageContent,
      ...(image !== undefined && { image }), // ← Ajoute image seulement si définie
    };

    const response = await fetch(`${baseUrl}/chatproduct`, {
      method: "POST",
      headers: {
        Authorization: `${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("Error sending message:", errorData);
      throw new Error(errorData.message || "Failed to send message");
    }

    return await response.json();
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "Error sending message"
    );
  }
};

//Read Message Product
export const ReadMessageProduct = async (
  conversationId: string,
  { token }: { token: string }
) => {
  const response = await fetch(
    `${baseUrl}/chatproduct/${conversationId}/read`,
    {
      method: "PUT",
      headers: {
        Authorization: `${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}), // Corps vide pour PUT
    }
  );

  if (!response.ok) {
    throw new Error(`Erreur HTTP: ${response.status}`);
  }

  return await response.json();
};

// Récupérer les messages d'une conversation Products
export const getMessagesProduct = async (
  conversationId: string,
  { token }: ApiConfig
): Promise<ChatMessage[]> => {
  try {
    const response = await fetch(
      `${baseUrl}/chatproduct/${conversationId}/messages`,
      {
        headers: {
          Authorization: `${token}`,
        },
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error fetching messages:", errorData);
      throw new Error(errorData.message || "Failed to fetch messages");
    }

    const data = await response.json();
    return data; // L'API renvoie directement la liste des messages
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "Error fetching messages"
    );
  }
};

export const findUserByEmail = async (email: string): Promise<any> => {
  try {
    const response = await fetch(`${baseUrl}/getUserByEmail`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: email,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("Error fetch user:", errorData);
      throw new Error(errorData.message || "Failed to fetch user");
    }

    return await response.json();
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "Error fetch user"
    );
  }
};

export const updatePassword = async (
  email: string,
  password: string
): Promise<any> => {
  try {
    const response = await fetch(`${baseUrl}/auth/updatePassword`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: email,
        password: password,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("Error update password:", errorData);
      throw new Error(errorData.message || "Error update password:");
    }

    return await response.json();
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : "Error update password"
    );
  }
};

export const updateBasicInfo = async ({
  image,
  username = "",
  bio = "",
  email = "",
  location = "",
  favoriteActivities = [],
  token,
}: UpdateBasicInfoParams): Promise<any> => {
  try {
    const formData = new FormData();

    if (image) {
      if (typeof image === "string") {
        formData.append("image", image);
      } else if ("uri" in image) {
        formData.append("image", {
          uri: image.uri,
          name: image.name || "profile.jpg",
          type: image.type || "image/jpeg",
        } as any);
      } else {
        formData.append("image", image);
      }
    }

    formData.append("username", username);
    formData.append("bio", bio);
    formData.append("email", email);
    formData.append("location", location);

    formData.append("favoriteActivities", JSON.stringify(favoriteActivities));

    // Envoyer la requête
    const response = await fetch(`${baseUrl}/updateBasicInfo`, {
      method: "POST",
      headers: {
        Authorization: `${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Erreur backend :", errorData);
      throw new Error(errorData.error || "Erreur lors de la mise à jour");
    }

    const data = await response.json();

    return data;
  } catch (error: any) {
    console.error("Erreur lors de la mise à jour des infos :", error);
    throw new Error(error.message || "Erreur lors de la mise à jour");
  }
};

export const updatePrivacySettings = async ({
  privacySettings,
  token,
}: UpdatePrivacySettingsParams): Promise<UpdatePrivacySettingsResponse> => {
  try {
    const formData = new FormData();
    formData.append("privacySettings", JSON.stringify(privacySettings));

    const response = await fetch(`${baseUrl}/UpdatePrivacy`, {
      method: "POST",
      headers: {
        Authorization: `${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.text();

      throw new Error(
        errorData ||
          "Erreur lors de la mise à jour des paramètres de confidentialité"
      );
    }

    const data = await response.json();

    return data;
  } catch (error: any) {
    console.error(
      "Erreur lors de la mise à jour des paramètres de confidentialité :",
      error
    );
    throw new Error(
      error.message ||
        "Erreur lors de la mise à jour des paramètres de confidentialité"
    );
  }
};

export const updateNotificationSettings = async ({
  notificationSettings,
  token,
}: UpdateNotificationSettingsParams): Promise<UpdatePrivacySettingsResponse> => {
  try {
    const formData = new FormData();
    formData.append(
      "notificationSettings",
      JSON.stringify(notificationSettings)
    );

    const response = await fetch(`${baseUrl}/updatNotification`, {
      method: "POST",
      headers: {
        Authorization: `${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.text();

      throw new Error(
        errorData ||
          "Erreur lors de la mise à jour des paramètres de confidentialité"
      );
    }

    const data = await response.json();

    return data;
  } catch (error: any) {
    console.error(
      "Erreur lors de la mise à jour des paramètres de confidentialité :",
      error
    );
    throw new Error(
      error.message ||
        "Erreur lors de la mise à jour des paramètres de confidentialité"
    );
  }
};
