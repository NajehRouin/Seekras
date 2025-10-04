import { io, Socket } from "socket.io-client";

const API_URL = "http://10.201.126.140:5000";

interface SocketCallbacks {
  onNewMessage?: (message: any) => void;
  onMessageGroupe?: (message: any) => void;
  onMessageProduct?: (message: any) => void;

  onMessagesRead?: (data: {
    conversationId: string;
    userId: string;
    unreadCount: number;
  }) => void;

  onReadMessage?: (data: {
    conversationId: string;
    userId: string;
    unreadCount: number;
  }) => void;
  onConversationUpdate?: (conversation: any) => void;

  onChatProductUpdate?: (conversation: any) => void;

  onGroupeUpdate?: (groupe: any) => void;
  onOnlineUsersUpdate?: (onlineUserIds: string[]) => void;
}

let socket: Socket | null = null;

export const initializeSocket = (
  userId: string | undefined,
  callbacks: SocketCallbacks = {}
) => {
  if (!userId) {
    return;
  }

  if (socket) {
    return socket;
  }

  socket = io(API_URL, {
    query: { userId },
  });

  // Événements Socket.IO
  if (callbacks.onNewMessage) {
    socket.on("newMessage", callbacks.onNewMessage);
  }

  if (callbacks.onMessageGroupe) {
    socket.on("messageGroupe", callbacks.onMessageGroupe);
  }

  if (callbacks.onMessageProduct) {
    socket.on("messageProduct", callbacks.onMessageProduct);
  }

  if (callbacks.onMessagesRead) {
    socket.on("messagesRead", callbacks.onMessagesRead);
  }

  if (callbacks.onReadMessage) {
    socket.on("messagesProductRead", callbacks.onReadMessage);
  }

  if (callbacks.onConversationUpdate) {
    socket.on("conversationUpdate", callbacks.onConversationUpdate);
  }

  if (callbacks.onChatProductUpdate) {
    socket.on("chatProductUpdate", callbacks.onChatProductUpdate);
  }

  if (callbacks.onGroupeUpdate) {
    socket.on("groupeUpdate", callbacks.onGroupeUpdate);
  }

  if (callbacks.onOnlineUsersUpdate) {
    socket.on("onlineUsersUpdate", callbacks.onOnlineUsersUpdate);
  }

  return socket;
};

export const joinConversations = (conversationIds: string[]) => {
  if (socket && conversationIds.length > 0) {
    socket.emit("joinConversations", conversationIds);
  }
};

export const joinGroupe = (groupeIds: string[]) => {
  if (socket && groupeIds.length > 0) {
    socket.emit("joinGroupe", groupeIds);
  }
};

export const joinChatProducts = (conversationIds: string[]) => {
  if (socket && conversationIds.length > 0) {
    socket.emit("joinchatProduct", conversationIds);
  }
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const getSocket = () => socket;
