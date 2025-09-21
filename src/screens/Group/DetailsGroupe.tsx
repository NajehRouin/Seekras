import React from "react";
import { View } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RouteProp, useRoute } from "@react-navigation/native";
import { AppStackParamList } from "../../types/navigation";
import ChatGroupeList from "../../components/Chat-Component/ChatDetails/ChatGroupeList";

interface ChatDetailsScreenProps {
  navigation: NativeStackNavigationProp<AppStackParamList, "DetailsGroupe">;
}

type ChatDetailsScreenRouteProp = RouteProp<AppStackParamList, "DetailsGroupe">;

const DetailsGroupeScreen: React.FC<ChatDetailsScreenProps> = ({
  navigation,
}) => {
  const route = useRoute<ChatDetailsScreenRouteProp>();
  const { groupeId, groupeInfo } = route.params || {};

  return (
    <View style={{ flex: 1 }}>
      <ChatGroupeList
        navigation={navigation}
        groupeId={groupeId}
        name={groupeInfo?.name}
        avatar={groupeInfo?.avatar}
      />
    </View>
  );
};

export default DetailsGroupeScreen;
