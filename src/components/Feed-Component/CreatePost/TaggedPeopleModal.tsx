// components/TagPeopleModal.tsx
import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  Image,
} from "react-native";
import { Icon } from "../../../assets/Icons/Index";
import { CreatePostStyles } from "../../../styles/Feed-Styles/CreatePost";
import { profilIcon } from "../../../assets/Index";

interface TaggedUsers {
  _id: string;
  firstName: string;
  profileId: {
    fullName: string;
    profileImage: string;
  };
}

interface TagPeopleModalProps {
  visible: boolean;
  contacts: TaggedUsers[];
  taggedPeople: TaggedUsers[];
  onClose: () => void;
  onTagPerson: (person: TaggedUsers) => void;
}

const TagPeopleModal: React.FC<TagPeopleModalProps> = ({
  visible,
  contacts,
  taggedPeople,
  onClose,
  onTagPerson,
}) => {
  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={CreatePostStyles.modalContainer}>
        <View style={CreatePostStyles.modalContent}>
          <View style={CreatePostStyles.modalHeader}>
            <Text style={CreatePostStyles.modalTitle}>Tag People</Text>
            <TouchableOpacity onPress={onClose}>
              <Icon name="close" size={24} color="#333" />
            </TouchableOpacity>
          </View>

          <FlatList
            data={contacts}
            keyExtractor={(item) => item._id}
            renderItem={({ item }) => {
              const isTagged = taggedPeople.some((p) => p._id === item._id);
              return (
                <TouchableOpacity
                  style={CreatePostStyles.contactItem}
                  onPress={() => onTagPerson(item)}
                >
                  <Image
                    source={
                      item.profileId.profileImage
                        ? { uri: item.profileId.profileImage }
                        : profilIcon
                    }
                    style={CreatePostStyles.contactAvatar}
                  />
                  <Text style={CreatePostStyles.contactName}>
                    {item.profileId.fullName || item.firstName}
                  </Text>
                  {isTagged && (
                    <Icon name="checkmark-circle" size={24} color="#5E72E4" />
                  )}
                </TouchableOpacity>
              );
            }}
          />
        </View>
      </View>
    </Modal>
  );
};

export default TagPeopleModal;
