import React, { useState } from "react";
import { View, ScrollView } from "react-native";
import { useTheme } from "../../../hooks/useTheme";

// Components
import SearchHeader from "./Header/SearchHeader";

import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { AppStackParamList } from "../../../types/navigation";
import { ChatScreenStyles } from "../../../styles/Chat-Styles/ChatScreen";
import ConversationGroupList from "./Conversations/ConversationGroupList";
import Header from "../../Navigation-Component/Header";
interface groupListProps {
  chats: ChatGroup[];

  navigation: NativeStackNavigationProp<AppStackParamList>;
}

export const GroupList: React.FC<groupListProps> = ({
  chats,

  navigation,
}) => {
  const { theme } = useTheme();
  const [searchQuery, setSearchQuery] = useState("");

  // Filter chats based on the search query
  const filteredChats = chats.filter(
    (chat) =>
      chat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      chat.message.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Handle conversation selection
  const handleSelectConversation = (chat: ChatGroup) => {
    navigation.navigate("DetailsGroupe", {
      groupeId: chat.id,
      groupeInfo: {
        name: chat.name,
        avatar: chat.avatar,
      },
    }); // Pass any relevant data
  };

  return (
    <View
      style={[
        ChatScreenStyles.container,
        { backgroundColor: theme.background },
      ]}
    >
      {/* Fixed Header */}

      {/* Scrollable content */}
      <ScrollView
        contentContainerStyle={ChatScreenStyles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        <Header
          title="chat Groupe"
          leftIconName="arrow-back"
          isFeed={false}
          rightIconName="people"
          onLeftPress={() => {}}
        />

        <SearchHeader
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onPressAddGroup={() => navigation.navigate("AddGroup")}
          text="Search by name groupe..."
        />

        <ConversationGroupList
          conversations={filteredChats}
          onSelectConversation={handleSelectConversation}
        />
      </ScrollView>
    </View>
  );
};

export default GroupList;
