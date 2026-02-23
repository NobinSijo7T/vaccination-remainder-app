import React from 'react';
import { StyleSheet, View, ViewProps } from 'react-native';
import { BorderRadius, Colors, Shadows, Spacing } from '../../theme';

interface CardProps extends ViewProps {
  children: React.ReactNode;
  padding?: number;
  elevation?: 'none' | 'sm' | 'md' | 'lg';
  rounded?: 'md' | 'lg' | 'xl' | '2xl';
}

const Card: React.FC<CardProps> = ({
  children,
  padding = Spacing.base,
  elevation = 'md',
  rounded = 'xl',
  style,
  ...rest
}) => {
  const shadow = elevation !== 'none' ? Shadows[elevation] : {};
  const radius = {
    md: BorderRadius.md,
    lg: BorderRadius.lg,
    xl: BorderRadius.xl,
    '2xl': BorderRadius['2xl'],
  }[rounded];

  return (
    <View
      style={[styles.card, shadow, { padding, borderRadius: radius }, style]}
      {...rest}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.cardBackground,
    marginVertical: Spacing.xs,
  },
});

export default Card;
