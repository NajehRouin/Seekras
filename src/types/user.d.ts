interface LoginBody {
  email: string;
  password?: string;
}

interface LoginResponse {
  message: string;
  user: {
    _id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
    followers: [];
    following: [];
    profileId: {
      profileImage: string;
      bio: string | null;
      fullName: string;
      city: string | null;
      birthday: Date;
      location: string;
      phoneNumber: string | null;
      gender: string;
      points: number;
      followRequestEnabled: boolean;
      pushNotificationEnabled: boolean;
      hobbiesId: [];
      interestedId: [];
    };
  };
  status: string;
  token: string;
}

interface RegisterBody {
  email: string;
  password: string;
  firstName: string;
  lastName: string | null;
  role: string;
  day: string;
  month: string;
  year: string;
  gender: string | null;
  hobbies: Hobby[] | null;
  interests: Interest[] | null;
  profileImage?: string;
  fullName?: string;
}

interface RegisterResponse {
  message: string;
  success: boolean;
  error: boolean;
}

interface TaggedPerson {
  id: string;
  name: string;
  avatar: string;
}

interface TaggedUsers {
  _id: string;
  firstName: string;
  profileId: {
    fullName: string;
    profileImage: string;
  };
}

interface GetAllUsersResponse {
  success: boolean;
  erro: boolean;
  findUsers: TaggedUsers[];
}

interface FetchPostsParams {
  token: string;
  query?: string;
}

interface CreatePostParams {
  title: string;
  content?: string;
  groupId?: string;
  postType: string;
  postCategoryId?: string;
  visibility: string;
  locationName?: string;
  mediaUrls: string[]; // attention : pas des URL, mais des fichiers File ou Blob
  peopleTag: TaggedUsers[];
  token: string;
}

interface CommentParams {
  postId: string;
  parentCommentId?: string | null;
  content: string;
  token: string;
}

interface CommentResponseData {
  message: string;
  comment: {
    _id: string;
    userId: string;
    postId: string;
    content: string;
    createdAt: string;
    updatedAt?: string;
    user: {
      _id: string;
      username: string;
      image: string;
    };
    replies?: any[]; // Ajuste selon la structure réelle de replies
  };
  newComment: {
    _id: string;
    userId: string;
    postId: string;
    content: string;
    createdAt: string;
    updatedAt?: string;
  };
}

interface Supply {
  name: string;
  assigned: string;
  status: "pending" | "confirmed";
}

interface CreateTripParams {
  image: ImagePicker.ImagePickerAsset;
  name: string;
  location: string;
  date: string;
  description: string;
  sportType: string;
  teammates: string[];
  supplies: Supply[];
}

interface ProductParams {
  images: ImagePicker.ImagePickerAsset;
  title: string;
  price: string;
  description: string;
  location: string;
  category: string;
  condition: string;
  listingType: string;
  token: string;
}
