import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, Spacing, Typography } from '../../theme';
import AppButton from './AppButton';

interface EmptyStateProps {
  emoji?: string;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  emoji = '📭',
  title,
  description,
  actionLabel,
  onAction,
}) => (
  <View style={styles.container}>
    <Text style={styles.emoji}>{emoji}</Text>
    <Text style={styles.title}>{title}</Text>
    {description && <Text style={styles.desc}>{description}</Text>}
    {actionLabel && onAction && (
      <View style={styles.btn}>
        <AppButton title={actionLabel} onPress={onAction} fullWidth={false} size="md" />
      </View>
    )}
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing['3xl'],
    paddingVertical: Spacing['4xl'],
  },
  emoji: { fontSize: 56, marginBottom: Spacing.base },
  title: {
    fontSize: Typography.fontSize.xl,
    fontWeight: '700',
    color: Colors.gray800,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  desc: {
    fontSize: Typography.fontSize.base,
    color: Colors.gray500,
    textAlign: 'center',
    lineHeight: 24,
  },
  btn: { marginTop: Spacing.lg },
});

export default EmptyState;
