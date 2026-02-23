// ──────────────────────────────────────────
// Login Screen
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
import { isValidEmail } from '../../utils';

const LoginScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { signIn, loading } = useAuthStore();

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!email.trim()) newErrors.email = 'Email is required';
    else if (!isValidEmail(email)) newErrors.email = 'Enter a valid email';
    if (!password) newErrors.password = 'Password is required';
    else if (password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    try {
      await signIn(email.trim().toLowerCase(), password);
      // Navigation handled automatically by AppNavigator via auth state
    } catch (err: any) {
      Alert.alert('Login Failed', err.message ?? 'Invalid credentials. Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.kav}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.logo}>💉</Text>
            <Text style={styles.appName}>Vaccination Reminder</Text>
            <Text style={styles.tagline}>Protecting every child, one vaccine at a time.</Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <Text style={styles.formTitle}>Welcome Back</Text>
            <Text style={styles.formSubtitle}>Sign in to your account</Text>

            <AppInput
              label="Email Address"
              leftIcon="mail-outline"
              placeholder="you@example.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              error={errors.email}
              required
            />

            <AppInput
              label="Password"
              leftIcon="lock-closed-outline"
              placeholder="Enter password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              error={errors.password}
              required
            />

            <TouchableOpacity
              onPress={() => navigation.navigate('ForgotPassword')}
              style={styles.forgotBtn}
            >
              <Text style={styles.forgotText}>Forgot Password?</Text>
            </TouchableOpacity>

            <AppButton
              title="Sign In"
              onPress={handleLogin}
              loading={loading}
              size="lg"
              style={styles.loginBtn}
            />
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={styles.signUpLink}>Create Account</Text>
            </TouchableOpacity>
          </View>

          {/* Demo credentials hint */}
          <View style={styles.demoBox}>
            <Text style={styles.demoTitle}>👥 Demo Accounts</Text>
            <Text style={styles.demoText}>Parent: parent@demo.com / demo123</Text>
            <Text style={styles.demoText}>Hospital: hospital@demo.com / demo123</Text>
            <Text style={styles.demoText}>Admin: admin@demo.com / demo123</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  kav: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: Spacing['2xl'] },
  header: {
    alignItems: 'center',
    paddingTop: Spacing['3xl'],
    paddingBottom: Spacing['2xl'],
  },
  logo: { fontSize: 56, marginBottom: Spacing.sm },
  appName: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: '800',
    color: Colors.primary,
    marginBottom: Spacing.xs,
  },
  tagline: {
    fontSize: Typography.fontSize.base,
    color: Colors.gray500,
    textAlign: 'center',
  },
  form: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    padding: Spacing.xl,
    ...require('../../theme').Shadows.md,
    marginBottom: Spacing.lg,
  },
  formTitle: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: '800',
    color: Colors.gray900,
    marginBottom: Spacing.xs,
  },
  formSubtitle: {
    fontSize: Typography.fontSize.base,
    color: Colors.gray500,
    marginBottom: Spacing.xl,
  },
  forgotBtn: { alignSelf: 'flex-end', marginBottom: Spacing.lg, marginTop: -Spacing.sm },
  forgotText: { color: Colors.primary, fontSize: Typography.fontSize.sm, fontWeight: '600' },
  loginBtn: { marginTop: Spacing.xs },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  footerText: { color: Colors.gray600, fontSize: Typography.fontSize.base },
  signUpLink: { color: Colors.primary, fontWeight: '700', fontSize: Typography.fontSize.base },
  demoBox: {
    backgroundColor: Colors.primaryLight,
    borderRadius: 12,
    padding: Spacing.base,
    marginBottom: Spacing['2xl'],
  },
  demoTitle: {
    fontWeight: '700',
    color: Colors.primaryDark,
    marginBottom: Spacing.xs,
    fontSize: Typography.fontSize.sm,
  },
  demoText: {
    color: Colors.primaryDark,
    fontSize: Typography.fontSize.xs,
    marginBottom: 2,
  },
});

export default LoginScreen;
