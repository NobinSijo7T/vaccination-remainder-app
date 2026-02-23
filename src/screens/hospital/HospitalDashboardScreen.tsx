// ──────────────────────────────────────────────────────────────
// Hospital Dashboard Screen
// ──────────────────────────────────────────────────────────────
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useCallback, useMemo, useState } from 'react';
import {
  FlatList, ScrollView, SectionList, StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Avatar from '../../components/common/Avatar';
import LoadingScreen from '../../components/common/LoadingScreen';
import StatusBadge from '../../components/common/StatusBadge';
import { hospitalService } from '../../services/hospitalService';
import { useAuthStore } from '../../store/authStore';
import { Colors, Spacing, Typography, Shadows } from '../../theme';
import { Hospital, ChildVaccination } from '../../types';
import { formatDate, daysUntil } from '../../utils';

const HospitalDashboardScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const { user } = useAuthStore();
  const [hospital, setHospital] = useState<Hospital | null>(null);
  const [recentRecords, setRecentRecords] = useState<ChildVaccination[]>([]);
  const [stats, setStats] = useState({ today: 0, week: 0, total: 0, pending: 0 });
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    try {
      const hRes = await hospitalService.getHospitalByUserId(user.id);
      if (hRes) {
        setHospital(hRes);
        const records = await hospitalService.getHospitalVaccinationRecords(hRes.id);
        setRecentRecords(records);
        const today = new Date().toISOString().split('T')[0];
        const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0];
        setStats({
          today: records.filter((r: any) => r.administered_date === today).length,
          week: records.filter((r: any) => r.administered_date && r.administered_date >= weekAgo).length,
          total: records.filter((r: any) => r.status === 'completed').length,
          pending: records.filter((r: any) => r.status === 'pending').length,
        });
      }
    } catch (e) { } finally { setLoading(false); }
  }, [user]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  // Group completed records by administered_date, newest first
  const dateGroups = useMemo(() => {
    const completed = recentRecords.filter(r => r.status === 'completed' && r.administered_date);
    const map: Record<string, ChildVaccination[]> = {};
    completed.forEach(r => {
      const d = r.administered_date!;
      if (!map[d]) map[d] = [];
      map[d].push(r);
    });
    return Object.entries(map)
      .sort(([a], [b]) => b.localeCompare(a))  // newest date first
      .slice(0, 7);  // last 7 days with activity
  }, [recentRecords]);

  const today = new Date().toISOString().split('T')[0];
  const todayRecords = useMemo(
    () => recentRecords.filter(r => r.administered_date === today),
    [recentRecords, today]
  );

  if (loading) return <LoadingScreen message="Loading dashboard…" />;

  if (!hospital) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.noHospital}>
          <Text style={{ fontSize: 60, textAlign: 'center' }}>🏥</Text>
          <Text style={styles.noHospitalTitle}>Profile Pending Approval</Text>
          <Text style={styles.noHospitalSub}>Your hospital profile is awaiting admin verification. You'll receive a notification once approved.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const StatCard = ({ emoji, label, value, color }: any) => (
    <View style={[styles.statCard, { borderTopColor: color }]}>
      <Text style={{ fontSize: 24 }}>{emoji}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );

  const VaccinationRow = ({ r }: { r: ChildVaccination }) => (
    <TouchableOpacity
      style={styles.recordRow}
      onPress={() => nav.navigate('ChildRecordDetail', { recordId: r.id })}
    >
      <View style={[styles.vaccineTag, { backgroundColor: ((r.vaccine as any)?.color ?? Colors.primary) + '20' }]}>
        <Text style={[styles.vaccineTagText, { color: (r.vaccine as any)?.color ?? Colors.primary }]}>
          {r.vaccine?.name ?? '—'}
        </Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.recordChild}>{(r as any).child?.name ?? 'Unknown Child'}</Text>
        {r.doctor_name ? (
          <Text style={styles.recordDoctor}>👨‍⚕️ {r.doctor_name}</Text>
        ) : null}
      </View>
      <Ionicons name="chevron-forward" size={14} color={Colors.gray300} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.body}>
        {/* Header */}
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.greeting}>Welcome back 👋</Text>
            <Text style={styles.hospitalName} numberOfLines={1}>{hospital.name}</Text>
            <View style={styles.approvalBadge}>
              <View style={[styles.approvalDot, { backgroundColor: hospital.approval_status === 'approved' ? Colors.success : Colors.warning }]} />
              <Text style={styles.approvalText}>{hospital.approval_status}</Text>
            </View>
          </View>
          <TouchableOpacity onPress={() => nav.navigate('HospitalProfile')}>
            <Avatar name={hospital.name} size={54} />
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <StatCard emoji="💉" label="Today" value={stats.today} color={Colors.primary} />
          <StatCard emoji="📅" label="This Week" value={stats.week} color={Colors.secondary} />
          <StatCard emoji="✅" label="Total Done" value={stats.total} color={Colors.success} />
          <StatCard emoji="⏳" label="Pending" value={stats.pending} color={Colors.warning} />
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            {[
              { icon: 'clipboard-outline', label: 'Child Records', screen: 'Records', color: Colors.primary },
              { icon: 'calendar-outline', label: 'Appointments', screen: 'Appointments', color: Colors.secondary },
              { icon: 'bar-chart-outline', label: 'Reports', screen: 'Reports', color: Colors.warning },
              { icon: 'person-circle-outline', label: 'My Profile', screen: 'HospitalProfile', color: Colors.hospitalColor },
            ].map(action => (
              <TouchableOpacity
                key={action.screen}
                style={styles.actionCard}
                onPress={() => nav.navigate(action.screen)}
              >
                <View style={[styles.actionIcon, { backgroundColor: action.color + '15' }]}>
                  <Ionicons name={action.icon as any} size={24} color={action.color} />
                </View>
                <Text style={styles.actionLabel}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Today's Vaccinations */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Today's Vaccinations</Text>
            <View style={styles.todayBadge}>
              <Text style={styles.todayBadgeText}>{todayRecords.length} done</Text>
            </View>
          </View>
          {todayRecords.length === 0 ? (
            <View style={styles.emptyDay}>
              <Ionicons name="sunny-outline" size={28} color={Colors.gray300} />
              <Text style={styles.emptyDayText}>No vaccinations recorded today</Text>
            </View>
          ) : (
            todayRecords.map(r => <VaccinationRow key={r.id} r={r} />)
          )}
        </View>

        {/* Vaccinations by Date */}
        {dateGroups.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent by Date</Text>
              <TouchableOpacity onPress={() => nav.navigate('Records')}>
                <Text style={styles.seeAll}>See All</Text>
              </TouchableOpacity>
            </View>
            {dateGroups.map(([date, recs]) => (
              <View key={date}>
                <View style={styles.dateHeader}>
                  <View style={styles.dateLine} />
                  <Text style={styles.dateHeaderText}>
                    {date === today ? '📅 Today' : formatDate(date)}
                  </Text>
                  <View style={styles.dateLine} />
                  <View style={styles.dateBubble}>
                    <Text style={styles.dateBubbleText}>{recs.length}</Text>
                  </View>
                </View>
                {recs.map(r => <VaccinationRow key={r.id} r={r} />)}
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  body: { padding: Spacing.base, gap: 16, paddingBottom: Spacing.xl },
  noHospital: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl, gap: 12 },
  noHospitalTitle: { fontSize: Typography.fontSize.xl, fontWeight: '800', color: Colors.gray900, textAlign: 'center' },
  noHospitalSub: { fontSize: Typography.fontSize.sm, color: Colors.gray500, textAlign: 'center', lineHeight: 20 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: Colors.white, borderRadius: 16, padding: Spacing.base, ...Shadows.sm },
  greeting: { fontSize: Typography.fontSize.sm, color: Colors.gray500 },
  hospitalName: { fontSize: Typography.fontSize.xl, fontWeight: '800', color: Colors.gray900, marginTop: 2 },
  approvalBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  approvalDot: { width: 8, height: 8, borderRadius: 4 },
  approvalText: { fontSize: Typography.fontSize.xs, color: Colors.gray600, fontWeight: '600', textTransform: 'capitalize' },
  statsRow: { flexDirection: 'row', gap: 8 },
  statCard: {
    flex: 1, backgroundColor: Colors.white, borderRadius: 14, padding: Spacing.sm,
    alignItems: 'center', gap: 4, borderTopWidth: 3, ...Shadows.sm,
  },
  statValue: { fontSize: Typography.fontSize.xl, fontWeight: '800' },
  statLabel: { fontSize: 10, color: Colors.gray500, fontWeight: '600', textAlign: 'center' },
  section: { backgroundColor: Colors.white, borderRadius: 16, padding: Spacing.base, ...Shadows.sm },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  sectionTitle: { fontSize: Typography.fontSize.base, fontWeight: '700', color: Colors.gray800, marginBottom: 12 },
  seeAll: { color: Colors.primary, fontWeight: '600', fontSize: Typography.fontSize.sm },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  actionCard: {
    width: '47%', backgroundColor: Colors.gray50, borderRadius: 14,
    padding: Spacing.base, alignItems: 'center', gap: 8,
    borderWidth: 1, borderColor: Colors.gray100,
  },
  actionIcon: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  actionLabel: { fontSize: Typography.fontSize.sm, fontWeight: '600', color: Colors.gray700, textAlign: 'center' },
  // Today / Date-grouped rows
  emptyDay: { alignItems: 'center', gap: 6, paddingVertical: 18 },
  emptyDayText: { fontSize: Typography.fontSize.sm, color: Colors.gray400 },
  todayBadge: { backgroundColor: Colors.success + '20', paddingHorizontal: 10, paddingVertical: 2, borderRadius: 20 },
  todayBadgeText: { fontSize: Typography.fontSize.xs, color: Colors.success, fontWeight: '700' },
  recordRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: Colors.gray50,
  },
  vaccineTag: {
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, minWidth: 48, alignItems: 'center',
  },
  vaccineTagText: { fontSize: 11, fontWeight: '700' },
  recordChild: { fontSize: Typography.fontSize.sm, fontWeight: '600', color: Colors.gray800 },
  recordDoctor: { fontSize: Typography.fontSize.xs, color: Colors.gray400, marginTop: 1 },
  // Date section headers
  dateHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    marginTop: 12, marginBottom: 4,
  },
  dateLine: { flex: 1, height: 1, backgroundColor: Colors.gray100 },
  dateHeaderText: { fontSize: Typography.fontSize.xs, color: Colors.gray500, fontWeight: '700', textTransform: 'uppercase' },
  dateBubble: {
    backgroundColor: Colors.primary + '15', borderRadius: 10,
    paddingHorizontal: 7, paddingVertical: 1,
  },
  dateBubbleText: { fontSize: 11, color: Colors.primary, fontWeight: '700' },
});

export default HospitalDashboardScreen;
