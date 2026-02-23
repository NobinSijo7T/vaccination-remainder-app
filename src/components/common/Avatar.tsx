import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { BorderRadius, Colors, Typography } from '../../theme';
import { getInitials } from '../../utils';

interface AvatarProps {
  name: string;
  uri?: string | null;
  size?: number;
  color?: string;
  style?: any;
}

const Avatar: React.FC<AvatarProps> = ({
  name,
  uri,
  size = 44,
  color = Colors.primary,
  style,
}) => {
  const fontSize = size * 0.38;
  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={[{ width: size, height: size, borderRadius: size / 2 }, style]}
      />
    );
  }
  return (
    <View
      style={[
        styles.circle,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: color },
        style,
      ]}
    >
      <Text style={[styles.initials, { fontSize }]}>{getInitials(name)}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: Colors.white,
    fontWeight: '700',
  },
});

export default Avatar;
