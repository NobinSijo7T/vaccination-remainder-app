// ──────────────────────────────────────────────────────────────
// Profile Screen — shared by all roles
// ──────────────────────────────────────────────────────────────
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Avatar from '../../components/common/Avatar';
import AppButton from '../../components/common/AppButton';
import AppInput from '../../components/common/AppInput';
import { useAuthStore } from '../../store/authStore';
import { Colors, Spacing, Typography, Shadows } from '../../theme';

const ROLE_ICONS = { parent: '👨‍👧', hospital: '🏥', admin: '🛡️' };
const ROLE_COLOR = { parent: Colors.parentColor, hospital: Colors.hospitalColor, admin: Colors.adminColor };

const ProfileScreen: React.FC = () => {
  const { user, signOut, updateProfile } = useAuthStore();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [saving, setSaving] = useState(false);

  if (!user) return null;

  const roleColor = ROLE_COLOR[user.role] ?? Colors.primary;

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateProfile({ name: name.trim(), phone: phone.trim() });
      setEditing(false);
      Alert.alert('Saved!', 'Profile updated successfully.');
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally { setSaving(false); }
  };

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: signOut },
    ]);
  };

  const InfoRow = ({ icon, label, value, last }: { icon: any; label: string; value?: string; last?: boolean }) => (
    <View style={[styles.infoRow, last && { borderBottomWidth: 0 }]}>
      <View style={[styles.infoIcon, { backgroundColor: roleColor + '15' }]}>
        <Ionicons name={icon} size={16} color={roleColor} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value ?? '—'}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.body}>
        {/* Header card */}
        <View style={[styles.heroCard, { backgroundColor: roleColor }]}>
          <Avatar
            name={user.name || 'User'}
            size={88}
            uri={user.avatar_url}
            style={{ borderWidth: 3, borderColor: Colors.white }}
          />
          <Text style={styles.heroName}>{user.name}</Text>
          <Text style={styles.heroEmail}>{user.email}</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleBadgeText}>
              {ROLE_ICONS[user.role]} {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
            </Text>
          </View>
        </View>

        {/* Info section */}
        {!editing ? (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Personal Info</Text>
              <TouchableOpacity style={styles.editBtn} onPress={() => setEditing(true)}>
                <Ionicons name="pencil-outline" size={16} color={roleColor} />
                <Text style={[styles.editBtnText, { color: roleColor }]}>Edit</Text>
              </TouchableOpacity>
            </View>
            <InfoRow icon="person-outline" label="Full Name" value={user.name} />
            <InfoRow icon="mail-outline" label="Email" value={user.email} />
            <InfoRow icon="call-outline" label="Phone" value={user.phone || 'Not set'} />
            <InfoRow icon="shield-checkmark-outline" label="Role" value={user.role.charAt(0).toUpperCase() + user.role.slice(1)} />
            <InfoRow icon="calendar-outline" label="Member since" value={new Date(user.created_at!).getFullYear().toString()} last />
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={[styles.cardTitle, { marginBottom: 8 }]}>Edit Profile</Text>
            <AppInput
              label="Full Name"
              value={name}
              onChangeText={setName}
              leftIcon="person-outline"
            />
            <AppInput
              label="Phone Number"
              value={phone}
              onChangeText={setPhone}
              leftIcon="call-outline"
              keyboardType="phone-pad"
            />
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
              <AppButton title="Cancel" onPress={() => setEditing(false)} variant="outline" style={{ flex: 1 }} />
              <AppButton title="Save" onPress={handleSave} loading={saving} style={{ flex: 1 }} />
            </View>
          </View>
        )}

        {/* Settings list */}
        <View style={styles.card}>
          <Text style={[styles.cardTitle, { marginBottom: 4 }]}>Settings</Text>
          {[
            { icon: 'notifications-outline', label: 'Notification Preferences' },
            { icon: 'lock-closed-outline', label: 'Change Password' },
            { icon: 'shield-outline', label: 'Privacy & Security' },
            { icon: 'language-outline', label: 'Language' },
          ].map((item, i, arr) => (
            <TouchableOpacity key={item.label} style={[styles.settingRow, i === arr.length - 1 && { borderBottomWidth: 0 }]}>
              <View style={[styles.settingIcon, { backgroundColor: roleColor + '10' }]}>
                <Ionicons name={item.icon as any} size={18} color={roleColor} />
              </View>
              <Text style={styles.settingLabel}>{item.label}</Text>
              <Ionicons name="chevron-forward" size={16} color={Colors.gray400} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Help */}
        <View style={styles.card}>
          <Text style={[styles.cardTitle, { marginBottom: 4 }]}>Help & Support</Text>
          {[
            { icon: 'help-circle-outline', label: 'FAQs' },
            { icon: 'chatbox-outline', label: 'Contact Support' },
            { icon: 'document-text-outline', label: 'Terms of Service' },
            { icon: 'eye-outline', label: 'Privacy Policy' },
          ].map((item, i, arr) => (
            <TouchableOpacity key={item.label} style={[styles.settingRow, i === arr.length - 1 && { borderBottomWidth: 0 }]}>
              <View style={[styles.settingIcon, { backgroundColor: Colors.gray100 }]}>
                <Ionicons name={item.icon as any} size={18} color={Colors.gray500} />
              </View>
              <Text style={styles.settingLabel}>{item.label}</Text>
              <Ionicons name="chevron-forward" size={16} color={Colors.gray400} />
            </TouchableOpacity>
          ))}
        </View>

        {/* App version */}
        <Text style={styles.version}>VaxiCare v1.0.0 • India NIP Schedule</Text>

        {/* Sign out */}
        <AppButton
          title="🚪  Sign Out"
          onPress={handleSignOut}
          variant="danger"
          style={{ marginBottom: Spacing.xl }}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  body: { gap: 14, paddingBottom: Spacing.xl },
  heroCard: {
    alignItems: 'center', paddingVertical: Spacing.xl, paddingHorizontal: Spacing.base,
    gap: 8,
  },
  heroName: { color: Colors.white, fontSize: Typography.fontSize.xl, fontWeight: '800' },
  heroEmail: { color: 'rgba(255,255,255,0.8)', fontSize: Typography.fontSize.sm },
  roleBadge: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 16, paddingVertical: 6, borderRadius: 20 },
  roleBadgeText: { color: Colors.white, fontWeight: '700', fontSize: Typography.fontSize.sm },
  card: { marginHorizontal: Spacing.base, backgroundColor: Colors.white, borderRadius: 16, padding: Spacing.base, ...Shadows.sm, gap: 4 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  cardTitle: { fontSize: Typography.fontSize.base, fontWeight: '700', color: Colors.gray800 },
  editBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  editBtnText: { fontWeight: '600', fontSize: Typography.fontSize.sm },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.gray50 },
  infoIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  infoLabel: { fontSize: Typography.fontSize.xs, color: Colors.gray400, fontWeight: '500' },
  infoValue: { fontSize: Typography.fontSize.sm, color: Colors.gray800, fontWeight: '600' },
  settingRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.gray50 },
  settingIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  settingLabel: { flex: 1, fontSize: Typography.fontSize.sm, color: Colors.gray700, fontWeight: '500' },
  version: { textAlign: 'center', color: Colors.gray400, fontSize: Typography.fontSize.xs },
});

export default ProfileScreen;
