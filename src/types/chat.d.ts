interface Sender {
  id?: string;
  name: string;
  avatar: string;
}

interface createGroupe {
  image: ImagePicker.ImagePickerAsset;
  name: string;
  members: string[];
  token?: string;
}

interface SelectedImage {
  uri: string;
  fileName?: string;
  mimeType?: string;
}
interface updateGrope {
  name: string;
  image?: ImagePicker.ImagePickerAsset;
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
}

interface ChatGroup {
  id: string;
  name: string;
  avatar: string;
  message: string;
  time: string;
  unreadCount?: number;
  is_read?: boolean;
}

interface OnlineFriend {
  id: string;
  firstName: string;
  fullName: string;
  profileImage: string;
  status: boolean;
}
interface ChatHeaderProps {
  navigation: any;
  emp_name: string;
  online: boolean;
  profile_image_id?: string;
  onPressProfileImage: () => void;
  isgroupe?: boolean;
  onPressInfor?: () => void;
}
interface MessageBubbleProps {
  text: string;
  time: string;
  type: "sent" | "received";
  status?: "read" | "unread"; // Only for sent messages
  sender?: string; // Only for received messages
  avatar?: string; // Only for received messages
  onDelete?: () => void; // Only for sent messages
  image?: string;
}
interface OnlineFriendsListProps {
  friends: OnlineFriend[];
  onSelectFriend?: (friend: OnlineFriend) => void;
}

interface ConversationGroupe {
  _id: string;
  name: string;
  image: string;
  creatorId: {
    _id: string;
    firstName: string;
    profileId: {
      _id: string;
      fullName: string;
      profileImage: string;
    };
  };
  members: {
    _id: string;
    firstName: string;
    profileId: {
      _id: string;
      fullName: string;
      profileImage: string;
    };
  }[];
  messages: string[];
  lastMessage?: {
    _id: string;
    message: string;
    createdAt: string;
    is_read?: boolean;
  };
  active: boolean;
  createdAt: string;
  updatedAt: string;
  unreadCount?: Map<string, number>;
}

interface responsechat {
  message: string;
  success: boolean;
  erro: boolean;
  groupes: ConversationGroupe[];
}
