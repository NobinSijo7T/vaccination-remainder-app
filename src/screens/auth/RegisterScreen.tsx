// ──────────────────────────────────────────
// Register Screen
// ──────────────────────────────────────────
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../../components/common/AppButton';
import AppInput from '../../components/common/AppInput';
import { useAuthStore } from '../../store/authStore';
import { Colors, Spacing, Typography } from '../../theme';
import { UserRole } from '../../types';
import { isValidEmail, isValidPhone } from '../../utils';

const ROLES: { label: string; value: UserRole; emoji: string; desc: string }[] = [
  { label: 'Parent / Caregiver', value: 'parent', emoji: '👨‍👩‍👧', desc: 'Track your child\'s vaccines' },
  { label: 'Hospital / Clinic', value: 'hospital', emoji: '🏥', desc: 'Manage patient vaccinations' },
];

const RegisterScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('parent');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { signUp, loading } = useAuthStore();

  const validate = () => {
    const e: Record<string, string> = {};
    if (!name.trim() || name.trim().length < 2) e.name = 'Full name is required (min 2 chars)';
    if (!email.trim()) e.email = 'Email is required';
    else if (!isValidEmail(email)) e.email = 'Enter a valid email';
    if (phone && !isValidPhone(phone)) e.phone = 'Enter a valid 10-digit phone number';
    if (!password) e.password = 'Password is required';
    else if (password.length < 6) e.password = 'Minimum 6 characters';
    if (password !== confirmPassword) e.confirmPassword = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    try {
      await signUp(email.trim().toLowerCase(), password, name.trim(), selectedRole, phone || undefined);
      // AppNavigator will redirect automatically via auth state change
    } catch (err: any) {
      const msg: string = err?.message ?? '';
      // User-friendly messages for common edge cases
      if (msg.toLowerCase().includes('already registered') || msg.toLowerCase().includes('already been registered')) {
        Alert.alert('Account Exists', 'An account with this email already exists. Please sign in instead.');
      } else {
        Alert.alert('Registration Failed', msg || 'Unable to create account. Please try again.');
      }
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.kav}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Join thousands of families protecting their children</Text>

          {/* Role Selection */}
          <Text style={styles.sectionLabel}>I am a...</Text>
          <View style={styles.roleRow}>
            {ROLES.map(role => (
              <TouchableOpacity
                key={role.value}
                style={[
                  styles.roleCard,
                  selectedRole === role.value && styles.roleCardSelected,
                ]}
                onPress={() => setSelectedRole(role.value)}
              >
                <Text style={styles.roleEmoji}>{role.emoji}</Text>
                <Text style={[styles.roleLabel, selectedRole === role.value && styles.roleLabelSelected]}>
                  {role.label}
                </Text>
                <Text style={styles.roleDesc}>{role.desc}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Form */}
          <AppInput
            label="Full Name"
            leftIcon="person-outline"
            placeholder="Your full name"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            error={errors.name}
            required
          />
          <AppInput
            label="Email Address"
            leftIcon="mail-outline"
            placeholder="you@example.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            error={errors.email}
            required
          />
          <AppInput
            label="Phone Number"
            leftIcon="call-outline"
            placeholder="10-digit mobile number"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            error={errors.phone}
          />
          <AppInput
            label="Password"
            leftIcon="lock-closed-outline"
            placeholder="Min. 6 characters"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            error={errors.password}
            required
          />
          <AppInput
            label="Confirm Password"
            leftIcon="lock-closed-outline"
            placeholder="Re-enter password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            error={errors.confirmPassword}
            required
          />

          <AppButton title="Create Account" onPress={handleRegister} loading={loading} size="lg" style={styles.btn} />

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.signInLink}>Sign In</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.terms}>
            By registering, you agree to our Terms of Service and Privacy Policy.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  kav: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: Spacing['2xl'], paddingBottom: Spacing['3xl'] },
  backBtn: { paddingTop: Spacing.xl, paddingBottom: Spacing.base },
  backText: { color: Colors.primary, fontWeight: '600', fontSize: Typography.fontSize.base },
  title: {
    fontSize: Typography.fontSize['3xl'],
    fontWeight: '800',
    color: Colors.gray900,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: Typography.fontSize.base,
    color: Colors.gray500,
    marginBottom: Spacing.xl,
  },
  sectionLabel: {
    fontSize: Typography.fontSize.base,
    fontWeight: '700',
    color: Colors.gray700,
    marginBottom: Spacing.sm,
  },
  roleRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.xl },
  roleCard: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: Colors.gray200,
    padding: Spacing.base,
    alignItems: 'center',
    backgroundColor: Colors.white,
  },
  roleCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  roleEmoji: { fontSize: 28, marginBottom: 4 },
  roleLabel: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '700',
    color: Colors.gray700,
    textAlign: 'center',
    marginBottom: 2,
  },
  roleLabelSelected: { color: Colors.primaryDark },
  roleDesc: { fontSize: 10, color: Colors.gray500, textAlign: 'center' },
  btn: { marginTop: Spacing.sm },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: Spacing.base,
  },
  footerText: { color: Colors.gray600, fontSize: Typography.fontSize.base },
  signInLink: { color: Colors.primary, fontWeight: '700', fontSize: Typography.fontSize.base },
  terms: {
    fontSize: Typography.fontSize.xs,
    color: Colors.gray400,
    textAlign: 'center',
    lineHeight: 18,
  },
});

export default RegisterScreen;
