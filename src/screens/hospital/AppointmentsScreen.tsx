// ──────────────────────────────────────────────────────────────
// Appointments Screen (Hospital)
// ──────────────────────────────────────────────────────────────
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import EmptyState from '../../components/common/EmptyState';
import LoadingScreen from '../../components/common/LoadingScreen';
import { hospitalService } from '../../services/hospitalService';
import { useAuthStore } from '../../store/authStore';
import { Colors, Spacing, Typography, Shadows } from '../../theme';
import { AppointmentSlot } from '../../types';
import { formatDate } from '../../utils';

type Filter = 'upcoming' | 'today' | 'past';

const AppointmentsScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const { user } = useAuthStore();
  const [appointments, setAppointments] = useState<AppointmentSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>('today');

  useFocusEffect(useCallback(() => {
    if (!user) return;
    hospitalService.getHospitalByUserId(user.id).then(async hRes => {
      if (hRes) {
        const res = await hospitalService.getHospitalAppointments(hRes.id);
        setAppointments(res);
      }
      setLoading(false);
    });
  }, [user]));

  const today = new Date().toISOString().split('T')[0];

  const filtered = appointments.filter(a => {
    if (filter === 'today') return a.scheduled_date === today;
    if (filter === 'upcoming') return a.scheduled_date > today;
    return a.scheduled_date < today;
  }).sort((a, b) => a.scheduled_date.localeCompare(b.scheduled_date));

  if (loading) return <LoadingScreen message="Loading appointments…" />;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Appointments</Text>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{filtered.length}</Text>
        </View>
      </View>

      <View style={styles.filterRow}>
        {(['today', 'upcoming', 'past'] as Filter[]).map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.tab, filter === f && styles.tabActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.tabText, filter === f && styles.tabTextActive]}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={a => a.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            emoji={filter === 'today' ? '📅' : '🗓'}
            title={`No ${filter} appointments`}
            description={filter === 'today' ? 'No appointments scheduled for today.' : 'Nothing to show here.'}
          />
        }
        renderItem={({ item: a }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => nav.navigate('AppointmentDetail', { appointmentId: a.id })}
          >
            <View style={[styles.dateBox, { backgroundColor: filter === 'today' ? Colors.hospitalColor : Colors.gray100 }]}>
              <Text style={[styles.dateDay, { color: filter === 'today' ? Colors.white : Colors.gray700 }]}>
                {new Date(a.scheduled_date).getDate()}
              </Text>
              <Text style={[styles.dateMonth, { color: filter === 'today' ? 'rgba(255,255,255,0.8)' : Colors.gray500 }]}>
                {new Date(a.scheduled_date).toLocaleString('en', { month: 'short' })}
              </Text>
            </View>
            <View style={styles.apptContent}>
              <Text style={styles.apptName}>{(a as any).child?.name ?? 'Unknown Child'}</Text>
              <Text style={styles.apptVaccine}>{(a as any).vaccine?.name ?? 'General'}</Text>
              <View style={styles.apptMeta}>
                <Ionicons name="time-outline" size={12} color={Colors.gray400} />
                <Text style={styles.apptTime}>{a.scheduled_time ?? 'Any time'}</Text>
                <View style={[styles.statusDot, { backgroundColor: a.status === 'scheduled' || a.status === 'completed' ? Colors.success : Colors.warning }]} />
                <Text style={styles.statusText}>{a.status}</Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={16} color={Colors.gray400} style={{ alignSelf: 'center' }} />
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm,
    backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.gray100,
  },
  title: { fontSize: Typography.fontSize.xl, fontWeight: '800', color: Colors.gray900 },
  countBadge: { backgroundColor: Colors.hospitalColor, width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  countText: { color: Colors.white, fontSize: Typography.fontSize.xs, fontWeight: '700' },
  filterRow: {
    flexDirection: 'row', paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm,
    backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.gray100, gap: 8,
  },
  tab: { flex: 1, paddingVertical: 8, borderRadius: 10, backgroundColor: Colors.gray50, alignItems: 'center', borderWidth: 1.5, borderColor: Colors.gray200 },
  tabActive: { backgroundColor: Colors.hospitalColor, borderColor: Colors.hospitalColor },
  tabText: { fontSize: Typography.fontSize.sm, fontWeight: '600', color: Colors.gray600 },
  tabTextActive: { color: Colors.white },
  list: { padding: Spacing.base, gap: 10 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: Colors.white, borderRadius: 14, padding: Spacing.base, ...Shadows.sm },
  dateBox: { width: 50, height: 58, borderRadius: 12, alignItems: 'center', justifyContent: 'center', gap: 2 },
  dateDay: { fontSize: Typography.fontSize.xl, fontWeight: '800' },
  dateMonth: { fontSize: Typography.fontSize.xs, fontWeight: '600' },
  apptContent: { flex: 1, gap: 3 },
  apptName: { fontSize: Typography.fontSize.base, fontWeight: '700', color: Colors.gray900 },
  apptVaccine: { fontSize: Typography.fontSize.sm, color: Colors.gray600 },
  apptMeta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  apptTime: { fontSize: Typography.fontSize.xs, color: Colors.gray500 },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: Typography.fontSize.xs, color: Colors.gray500, textTransform: 'capitalize' },
});

export default AppointmentsScreen;
