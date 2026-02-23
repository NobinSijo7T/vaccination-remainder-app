// ──────────────────────────────────────────────────────────────
// Admin Dashboard Screen
// ──────────────────────────────────────────────────────────────
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { SafeAreaView } from 'react-native-safe-area-context';
import Avatar from '../../components/common/Avatar';
import LoadingScreen from '../../components/common/LoadingScreen';
import { adminService } from '../../services/adminService';
import { useAuthStore } from '../../store/authStore';
import { Colors, Spacing, Typography, Shadows } from '../../theme';
import { formatDate } from '../../utils';

const SCREEN_W = Dimensions.get('window').width;

const AdminDashboardScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const { user, signOut } = useAuthStore();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useFocusEffect(useCallback(() => {
    adminService.getSystemStats().then(res => {
      setStats(res);
      setLoading(false);
    });
  }, []));

  if (loading) return <LoadingScreen message="Loading admin dashboard…" />;

  const KPICard = ({ emoji, title, value, sub, color, onPress }: any) => (
    <TouchableOpacity style={[styles.kpiCard, { borderTopColor: color }]} onPress={onPress}>
      <Text style={{ fontSize: 22 }}>{emoji}</Text>
      <Text style={[styles.kpiValue, { color }]}>{value ?? 0}</Text>
      <Text style={styles.kpiTitle}>{title}</Text>
      {sub != null && <Text style={styles.kpiSub}>{sub}</Text>}
    </TouchableOpacity>
  );

  const chartData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [{ data: stats?.monthly ?? [0, 0, 0, 0, 0, 0], color: () => Colors.adminColor, strokeWidth: 2 }],
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.greeting}>Welcome back 👋</Text>
          <Text style={styles.adminName}>{user?.name ?? 'Admin'}</Text>
          <View style={styles.roleBadge}>
            <Ionicons name="shield-checkmark" size={12} color={Colors.adminColor} />
            <Text style={styles.roleText}>Administrator</Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity onPress={signOut} style={styles.signOutBtn}>
            <Ionicons name="log-out-outline" size={20} color={Colors.error} />
          </TouchableOpacity>
          <Avatar name={user?.name ?? 'A'} size={48} color={Colors.adminColor} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        {/* KPI grid */}
        <View style={styles.kpiGrid}>
          <KPICard emoji="👥" title="Total Users" value={stats?.totalUsers} color={Colors.primary}
            onPress={() => nav.navigate('Users')} />
          <KPICard emoji="🏥" title="Hospitals" value={stats?.approvedHospitals}
            sub={`${stats?.pendingHospitals ?? 0} pending`} color={Colors.hospitalColor}
            onPress={() => nav.navigate('Hospitals')} />
          <KPICard emoji="👧" title="Children" value={stats?.totalChildren} color={Colors.secondary}
            onPress={() => nav.navigate('Users')} />
          <KPICard emoji="💉" title="Vaccinations" value={stats?.totalVaccinations} color={Colors.success}
            onPress={() => nav.navigate('Analytics')} />
        </View>

        {/* Pending approvals banner */}
        {(stats?.pendingHospitals ?? 0) > 0 && (
          <TouchableOpacity
            style={styles.alertBanner}
            onPress={() => nav.navigate('Hospitals')}
          >
            <View style={styles.alertIcon}>
              <Ionicons name="alert-circle" size={20} color={Colors.warning} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.alertTitle}>{stats.pendingHospitals} Hospital(s) Pending Approval</Text>
              <Text style={styles.alertSub}>Tap to review and approve hospital registrations.</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={Colors.warning} />
          </TouchableOpacity>
        )}

        {/* Quick actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            {[
              { icon: 'people-outline', label: 'User Management', screen: 'Users', color: Colors.primary },
              { icon: 'business-outline', label: 'Hospital Approvals', screen: 'Hospitals', color: Colors.hospitalColor },
              { icon: 'bar-chart-outline', label: 'System Analytics', screen: 'Analytics', color: Colors.warning },
              { icon: 'megaphone-outline', label: 'Send Notification', screen: 'Notify', color: Colors.adminColor },
            ].map(a => (
              <TouchableOpacity key={a.screen} style={styles.actionCard} onPress={() => nav.navigate(a.screen)}>
                <View style={[styles.actionIcon, { backgroundColor: a.color + '15' }]}>
                  <Ionicons name={a.icon as any} size={26} color={a.color} />
                </View>
                <Text style={styles.actionLabel}>{a.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* System health */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>System Overview</Text>
          {[
            { label: 'Completion Rate', value: `${stats?.completionRate ?? 0}%`, icon: 'checkmark-circle-outline', color: Colors.success },
            { label: 'Missed Rate', value: `${stats?.missedRate ?? 0}%`, icon: 'alert-circle-outline', color: Colors.error },
            { label: 'Active Hospitals', value: `${stats?.approvedHospitals ?? 0}`, icon: 'business-outline', color: Colors.hospitalColor },
            { label: 'Parents Registered', value: `${stats?.totalParents ?? 0}`, icon: 'people-outline', color: Colors.primary },
          ].map(item => (
            <View key={item.label} style={styles.overviewRow}>
              <View style={[styles.overviewIcon, { backgroundColor: item.color + '15' }]}>
                <Ionicons name={item.icon as any} size={18} color={item.color} />
              </View>
              <Text style={styles.overviewLabel}>{item.label}</Text>
              <Text style={[styles.overviewValue, { color: item.color }]}>{item.value}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.base, paddingVertical: Spacing.base,
    backgroundColor: Colors.white,
    borderBottomWidth: 1, borderBottomColor: Colors.gray100,
    ...Shadows.sm,
  },
  greeting: { fontSize: Typography.fontSize.sm, color: Colors.gray500 },
  adminName: { fontSize: Typography.fontSize.xl, fontWeight: '800', color: Colors.gray900, marginTop: 1 },
  roleBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  roleText: { fontSize: Typography.fontSize.xs, color: Colors.adminColor, fontWeight: '700' },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  signOutBtn: { padding: 8, backgroundColor: Colors.error + '12', borderRadius: 10 },
  body: { padding: Spacing.base, gap: 14 },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  kpiCard: {
    width: '47.5%', backgroundColor: Colors.white, borderRadius: 14, padding: Spacing.base,
    alignItems: 'center', gap: 4, borderTopWidth: 3, ...Shadows.sm,
  },
  kpiValue: { fontSize: Typography.fontSize['2xl'], fontWeight: '900' },
  kpiTitle: { fontSize: Typography.fontSize.xs, color: Colors.gray600, fontWeight: '600', textAlign: 'center' },
  kpiSub: { fontSize: 10, color: Colors.warning, fontWeight: '600' },
  alertBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#FFFBEB', borderRadius: 14, padding: Spacing.base,
    borderWidth: 1, borderColor: '#FDE68A',
  },
  alertIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#FEF3C7', alignItems: 'center', justifyContent: 'center' },
  alertTitle: { fontSize: Typography.fontSize.sm, fontWeight: '700', color: Colors.gray900 },
  alertSub: { fontSize: Typography.fontSize.xs, color: Colors.gray500, marginTop: 2 },
  section: { backgroundColor: Colors.white, borderRadius: 16, padding: Spacing.base, ...Shadows.sm },
  sectionTitle: { fontSize: Typography.fontSize.base, fontWeight: '700', color: Colors.gray800, marginBottom: 14 },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  actionCard: {
    width: '47%', backgroundColor: Colors.gray50, borderRadius: 14, padding: Spacing.base,
    alignItems: 'center', gap: 8, borderWidth: 1, borderColor: Colors.gray100,
  },
  actionIcon: { width: 54, height: 54, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  actionLabel: { fontSize: Typography.fontSize.sm, fontWeight: '600', color: Colors.gray700, textAlign: 'center' },
  overviewRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.gray50 },
  overviewIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  overviewLabel: { flex: 1, fontSize: Typography.fontSize.sm, color: Colors.gray700, fontWeight: '500' },
  overviewValue: { fontSize: Typography.fontSize.base, fontWeight: '800' },
});

export default AdminDashboardScreen;
