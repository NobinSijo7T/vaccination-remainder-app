// ──────────────────────────────────────────
// Forgot Password Screen
// ──────────────────────────────────────────
import React, { useState } from 'react';
import {
  Alert, KeyboardAvoidingView, Platform,
  ScrollView, StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../../components/common/AppButton';
import AppInput from '../../components/common/AppInput';
import { useAuthStore } from '../../store/authStore';
import { Colors, Spacing, Typography } from '../../theme';
import { isValidEmail } from '../../utils';

const ForgotPasswordScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const { resetPassword, loading } = useAuthStore();

  const handleReset = async () => {
    if (!email.trim()) { setError('Email is required'); return; }
    if (!isValidEmail(email)) { setError('Enter a valid email'); return; }
    setError('');
    try {
      await resetPassword(email.trim().toLowerCase());
      setSent(true);
    } catch (err: any) {
      Alert.alert('Error', err.message ?? 'Failed to send reset email.');
    }
  };

  if (sent) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.successContainer}>
          <Text style={styles.successEmoji}>📧</Text>
          <Text style={styles.successTitle}>Check Your Email</Text>
          <Text style={styles.successText}>
            We've sent a password reset link to{'\n'}
            <Text style={{ fontWeight: '700', color: Colors.primary }}>{email}</Text>
          </Text>
          <Text style={styles.successHint}>
            If you don't see it, check your spam folder.
          </Text>
          <AppButton
            title="Back to Login"
            onPress={() => navigation.navigate('Login')}
            style={styles.backBtn}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.kav}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.icon}>🔐</Text>
          <Text style={styles.title}>Reset Password</Text>
          <Text style={styles.subtitle}>
            Enter the email address linked to your account and we'll send you a reset link.
          </Text>
          <AppInput
            label="Email Address"
            leftIcon="mail-outline"
            placeholder="you@example.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            error={error}
            required
          />
          <AppButton
            title="Send Reset Link"
            onPress={handleReset}
            loading={loading}
            size="lg"
            style={styles.btn}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  kav: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: Spacing['2xl'], paddingTop: Spacing.xl },
  back: { paddingBottom: Spacing.lg },
  backText: { color: Colors.primary, fontWeight: '600', fontSize: Typography.fontSize.base },
  icon: { fontSize: 48, marginBottom: Spacing.lg, textAlign: 'center' },
  title: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: '800',
    color: Colors.gray900,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontSize: Typography.fontSize.base,
    color: Colors.gray500,
    lineHeight: 24,
    marginBottom: Spacing.xl,
  },
  btn: { marginTop: Spacing.sm },
  successContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing['3xl'],
  },
  successEmoji: { fontSize: 72, marginBottom: Spacing.xl },
  successTitle: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: '800',
    color: Colors.gray900,
    marginBottom: Spacing.base,
    textAlign: 'center',
  },
  successText: {
    fontSize: Typography.fontSize.lg,
    color: Colors.gray600,
    textAlign: 'center',
    lineHeight: 28,
    marginBottom: Spacing.sm,
  },
  successHint: {
    fontSize: Typography.fontSize.sm,
    color: Colors.gray400,
    marginBottom: Spacing['2xl'],
    textAlign: 'center',
  },
  backBtn: { marginTop: Spacing.base },
});

export default ForgotPasswordScreen;
