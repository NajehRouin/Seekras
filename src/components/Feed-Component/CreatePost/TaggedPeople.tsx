// components/TaggedPeople.tsx
import React from "react";
import { View, Text } from "react-native";
import { CreatePostStyles } from "../../../styles/Feed-Styles/CreatePost";

interface TaggedUsers {
  _id: string;
  firstName: string;
  profileId: {
    fullName: string;
    profileImage: string;
  };
}

interface TaggedPeopleProps {
  taggedPeople: TaggedUsers[];
}

const TaggedPeople: React.FC<TaggedPeopleProps> = ({ taggedPeople }) => {
  if (taggedPeople.length === 0) return null;

  return (
    <View style={CreatePostStyles.taggedPeopleContainer}>
      <Text style={CreatePostStyles.taggedPeopleTitle}>Tagged:</Text>
      <View style={CreatePostStyles.taggedPeopleList}>
        {taggedPeople.map((person) => (
          <View key={person._id} style={CreatePostStyles.taggedPerson}>
            <Text style={CreatePostStyles.taggedPersonName}>
              {person.profileId.fullName || person.firstName}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

export default TaggedPeople;
