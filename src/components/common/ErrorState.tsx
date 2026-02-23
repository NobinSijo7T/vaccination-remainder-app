import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, Spacing, Typography } from '../../theme';
import AppButton from './AppButton';

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

const ErrorState: React.FC<ErrorStateProps> = ({
  message = 'Something went wrong. Please try again.',
  onRetry,
}) => (
  <View style={styles.container}>
    <Text style={styles.emoji}>⚠️</Text>
    <Text style={styles.title}>Oops!</Text>
    <Text style={styles.msg}>{message}</Text>
    {onRetry && (
      <View style={styles.btn}>
        <AppButton title="Try Again" onPress={onRetry} fullWidth={false} size="md" />
      </View>
    )}
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing['3xl'],
  },
  emoji: { fontSize: 48, marginBottom: Spacing.base },
  title: {
    fontSize: Typography.fontSize.xl,
    fontWeight: '700',
    color: Colors.gray800,
    marginBottom: Spacing.sm,
  },
  msg: {
    fontSize: Typography.fontSize.base,
    color: Colors.gray500,
    textAlign: 'center',
    lineHeight: 24,
  },
  btn: { marginTop: Spacing.lg },
});

export default ErrorState;
