// ──────────────────────────────────────────────────────────────
// User Detail Screen (Admin)
// ──────────────────────────────────────────────────────────────
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Avatar from '../../components/common/Avatar';
import LoadingScreen from '../../components/common/LoadingScreen';
import { adminService } from '../../services/adminService';
import { Colors, Spacing, Typography, Shadows } from '../../theme';
import { UserProfile } from '../../types';

const ROLE_COLORS = { parent: Colors.parentColor, hospital: Colors.hospitalColor, admin: Colors.adminColor };

const UserDetailScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  const { userId } = route.params as { userId: string };
  const [userData, setUserData] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService.getAllUsers().then(res => {
      const found = res.find((u: UserProfile) => u.id === userId) ?? null;
      setUserData(found);
      setLoading(false);
    });
  }, [userId]);

  if (loading) return <LoadingScreen message="Loading user…" />;
  if (!userData) return <SafeAreaView style={styles.safe}><Text style={{ margin: 20 }}>User not found.</Text></SafeAreaView>;

  const roleColor = (ROLE_COLORS as any)[userData.role] ?? Colors.gray400;

  const InfoRow = ({ icon, label, value }: { icon: any; label: string; value?: string }) => (
    <View style={styles.infoRow}>
      <View style={[styles.infoIcon, { backgroundColor: roleColor + '15' }]}>
        <Ionicons name={icon} size={16} color={roleColor} />
      </View>
      <View>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value ?? '—'}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={[styles.hero, { backgroundColor: roleColor }]}>
        <TouchableOpacity onPress={nav.goBack} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.white} />
        </TouchableOpacity>
        <View style={styles.heroContent}>
          <Avatar name={userData.full_name ?? 'User'} size={80} style={{ borderWidth: 3, borderColor: Colors.white }} />
          <Text style={styles.heroName}>{userData.full_name}</Text>
          <Text style={styles.heroEmail}>{userData.email}</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>{userData.role.toUpperCase()}</Text>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Account Details</Text>
          <InfoRow icon="person-outline" label="Full Name" value={userData.full_name} />
          <InfoRow icon="mail-outline" label="Email" value={userData.email} />
          <InfoRow icon="call-outline" label="Phone" value={userData.phone ?? 'Not set'} />
          <InfoRow icon="shield-outline" label="Role" value={userData.role} />
          <InfoRow icon="calendar-outline" label="Registered" value={userData.created_at ? new Date(userData.created_at).toLocaleDateString() : '—'} />
        </View>

        {/* Actions */}
        <View style={styles.actionsCard}>
          <Text style={styles.cardTitle}>Admin Actions</Text>
          <TouchableOpacity style={styles.actionRow} onPress={() => Alert.alert('Send notification to this user — coming soon')}>
            <Ionicons name="notifications-outline" size={20} color={Colors.primary} />
            <Text style={styles.actionLabel}>Send Direct Notification</Text>
            <Ionicons name="chevron-forward" size={16} color={Colors.gray400} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionRow, { borderBottomWidth: 0 }]}
            onPress={() => Alert.alert('Deactivate User', 'Deactivate this account?', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Deactivate', style: 'destructive', onPress: () => Alert.alert('Feature coming soon') },
            ])}
          >
            <Ionicons name="ban-outline" size={20} color={Colors.error} />
            <Text style={[styles.actionLabel, { color: Colors.error }]}>Deactivate Account</Text>
            <Ionicons name="chevron-forward" size={16} color={Colors.gray400} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  hero: { paddingBottom: 24 },
  backBtn: { position: 'absolute', top: 14, left: 14, zIndex: 10, padding: 6 },
  heroContent: { alignItems: 'center', paddingTop: 50, gap: 6 },
  heroName: { color: Colors.white, fontSize: Typography.fontSize.xl, fontWeight: '800' },
  heroEmail: { color: 'rgba(255,255,255,0.8)', fontSize: Typography.fontSize.sm },
  roleBadge: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 14, paddingVertical: 5, borderRadius: 20 },
  roleText: { color: Colors.white, fontWeight: '700', fontSize: Typography.fontSize.xs },
  body: { padding: Spacing.base, gap: 14, paddingBottom: Spacing.xl },
  card: { backgroundColor: Colors.white, borderRadius: 16, padding: Spacing.base, ...Shadows.sm },
  cardTitle: { fontSize: Typography.fontSize.base, fontWeight: '700', color: Colors.gray800, marginBottom: 12 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.gray50 },
  infoIcon: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  infoLabel: { fontSize: Typography.fontSize.xs, color: Colors.gray400 },
  infoValue: { fontSize: Typography.fontSize.sm, color: Colors.gray800, fontWeight: '600' },
  actionsCard: { backgroundColor: Colors.white, borderRadius: 16, padding: Spacing.base, ...Shadows.sm },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Colors.gray50 },
  actionLabel: { flex: 1, fontSize: Typography.fontSize.sm, fontWeight: '600', color: Colors.gray700 },
});

export default UserDetailScreen;
