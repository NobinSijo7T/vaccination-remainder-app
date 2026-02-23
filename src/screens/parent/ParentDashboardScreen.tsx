// ──────────────────────────────────────────────────────────────
// Parent Dashboard Screen
// ──────────────────────────────────────────────────────────────
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect } from 'react';
import {
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar, Card, EmptyState, ProgressRing, SectionHeader, StatusBadge } from '../../components/common';
import { vaccinationService } from '../../services/vaccinationService';
import { useAuthStore } from '../../store/authStore';
import { useChildrenStore } from '../../store/childrenStore';
import { useNotificationStore } from '../../store/notificationStore';
import { Colors, Shadows, Spacing, Typography } from '../../theme';
import { Child, ChildVaccination } from '../../types';
import { calculateAge, daysUntil, formatDate, getStatusColor } from '../../utils';
import { notificationService } from '../../services/notificationService';

const ParentDashboardScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { user } = useAuthStore();
  const {
    children, fetchChildren, fetchStats, stats, vaccinations, fetchVaccinations
  } = useChildrenStore();
  const { unreadCount, refreshUnreadCount } = useNotificationStore();

  const [refreshing, setRefreshing] = React.useState(false);
  const [upcomingAll, setUpcomingAll] = React.useState<ChildVaccination[]>([]);

  const loadData = useCallback(async () => {
    if (!user) return;
    await fetchChildren(user.id);
    await refreshUnreadCount(user.id);
  }, [user]);

  useFocusEffect(useCallback(() => { loadData(); }, [loadData]));

  useEffect(() => {
    if (children.length > 0) {
      children.forEach(c => {
        fetchStats(c.id);
        fetchVaccinations(c.id);
      });
    }
  }, [children]);

  useEffect(() => {
    const all: ChildVaccination[] = [];
    Object.values(vaccinations).forEach(list => {
      const upcoming = list.filter(v => v.status === 'pending').slice(0, 3);
      all.push(...upcoming);
    });
    all.sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime());
    setUpcomingAll(all.slice(0, 5));
  }, [vaccinations]);

  // Register for push notifications on first load
  useEffect(() => {
    if (user) {
      notificationService.registerForPushNotifications(user.id).catch(console.warn);
    }
  }, [user]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  // Overall stats
  const totalCompleted = Object.values(stats).reduce((s, c) => s + (c?.completed ?? 0), 0);
  const totalVaccines = Object.values(stats).reduce((s, c) => s + (c?.total ?? 0), 0);
  const overallPct = totalVaccines > 0 ? Math.round((totalCompleted / totalVaccines) * 100) : 0;
  const totalMissed = Object.values(stats).reduce((s, c) => s + (c?.missed ?? 0), 0);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
      >
        {/* ─── Header ─── */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.greeting}>Good {getGreeting()} 👋</Text>
            <Text style={styles.userName}>{user?.name}</Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity
              style={styles.notifBtn}
              onPress={() => navigation.navigate('Notifications')}
            >
              <Ionicons name="notifications-outline" size={24} color={Colors.gray700} />
              {unreadCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
              <Avatar name={user?.name ?? 'U'} size={40} />
            </TouchableOpacity>
          </View>
        </View>

        {/* ─── Summary Cards ─── */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.statsRow}
        >
          <Card style={styles.statCard} padding={Spacing.base}>
            <ProgressRing percentage={overallPct} size={80} strokeWidth={8} color={Colors.secondary} />
            <Text style={styles.statLabel}>Completion</Text>
          </Card>
          <Card style={[styles.statCard, styles.statCardAlert]}>
            <Text style={styles.statEmoji}>⚠️</Text>
            <Text style={styles.statBig}>{totalMissed}</Text>
            <Text style={styles.statLabel}>Missed</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statEmoji}>👶</Text>
            <Text style={styles.statBig}>{children.length}</Text>
            <Text style={styles.statLabel}>Children</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statEmoji}>✅</Text>
            <Text style={styles.statBig}>{totalCompleted}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </Card>
        </ScrollView>

        {/* ─── Children ─── */}
        <SectionHeader
          title="My Children"
          actionLabel="+ Add"
          onAction={() => navigation.navigate('AddChild')}
        />
        {children.length === 0 ? (
          <EmptyState
            emoji="👶"
            title="No children added yet"
            description="Add your child to start tracking their vaccination schedule"
            actionLabel="Add Child"
            onAction={() => navigation.navigate('AddChild')}
          />
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.childRow}>
            {children.map(child => (
              <ChildCard
                key={child.id}
                child={child}
                stats={stats[child.id]}
                onPress={() => navigation.navigate('ChildDetail', { childId: child.id })}
              />
            ))}
          </ScrollView>
        )}

        {/* ─── Upcoming Vaccines ─── */}
        <SectionHeader
          title="Upcoming Vaccines"
          actionLabel="View All"
          onAction={() => navigation.navigate('Schedule')}
        />
        {upcomingAll.length === 0 ? (
          <View style={styles.emptyUpcoming}>
            <Text style={styles.emptyText}>No upcoming vaccines in the next 30 days 🎉</Text>
          </View>
        ) : (
          upcomingAll.map(v => (
            <VaccineRow
              key={v.id}
              vaccination={v}
              onPress={() => navigation.navigate('VaccinationDetail', { childVaccinationId: v.id })}
            />
          ))
        )}

        {/* ─── Quick Actions ─── */}
        <SectionHeader title="Quick Actions" />
        <View style={styles.actionsGrid}>
          {QUICK_ACTIONS.map(action => (
            <TouchableOpacity
              key={action.label}
              style={styles.actionCard}
              onPress={() => navigation.navigate(action.screen, action.params)}
            >
              <View style={[styles.actionIcon, { backgroundColor: action.color + '20' }]}>
                <Text style={styles.actionEmoji}>{action.emoji}</Text>
              </View>
              <Text style={styles.actionLabel}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={{ height: Spacing['3xl'] }} />
      </ScrollView>
    </SafeAreaView>
  );
};

// ── Sub-components ──
const ChildCard: React.FC<{ child: Child; stats: any; onPress: () => void }> = ({ child, stats, onPress }) => {
  const age = calculateAge(child.dob);
  const pct = stats ? Math.round((stats.completed / (stats.total || 1)) * 100) : 0;
  return (
    <TouchableOpacity style={styles.childCard} onPress={onPress}>
      <Avatar name={child.name} uri={child.photo_url} size={50} color={child.gender === 'male' ? Colors.info : Colors.accent} />
      <Text style={styles.childName}>{child.name}</Text>
      <Text style={styles.childAge}>{age.label}</Text>
      <View style={styles.childProgress}>
        <View style={[styles.progressBar, { width: `${pct}%` as any }]} />
      </View>
      <Text style={styles.childPct}>{pct}%</Text>
    </TouchableOpacity>
  );
};

const VaccineRow: React.FC<{ vaccination: ChildVaccination; onPress: () => void }> = ({ vaccination, onPress }) => {
  const days = daysUntil(vaccination.due_date);
  const isUrgent = days <= 3;
  return (
    <TouchableOpacity style={[styles.vaccineRow, isUrgent && styles.vaccineRowUrgent]} onPress={onPress}>
      <View style={[styles.vaccineColorDot, { backgroundColor: vaccination.vaccine?.color ?? Colors.primary }]} />
      <View style={styles.vaccineInfo}>
        <Text style={styles.vaccineName}>{vaccination.vaccine?.name}</Text>
        <Text style={styles.vaccineDue}>{formatDate(vaccination.due_date)}</Text>
      </View>
      <View style={styles.vaccineRight}>
        <Text style={[styles.daysLabel, isUrgent && { color: Colors.error }]}>
          {days === 0 ? 'Today' : days < 0 ? `${Math.abs(days)}d late` : `${days}d`}
        </Text>
        <StatusBadge status="pending" size="sm" />
      </View>
    </TouchableOpacity>
  );
};

const QUICK_ACTIONS = [
  { label: 'Add Child', emoji: '👶', color: Colors.primary, screen: 'AddChild', params: undefined },
  { label: 'Schedule', emoji: '📅', color: Colors.secondary, screen: 'Schedule', params: undefined },
  { label: 'Hospitals', emoji: '🏥', color: Colors.accent, screen: 'Hospitals', params: undefined },
  { label: 'Learn', emoji: '📚', color: '#8B5CF6', screen: 'Awareness', params: undefined },
];

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.base,
    paddingBottom: Spacing.base,
  },
  headerLeft: {},
  greeting: { fontSize: Typography.fontSize.sm, color: Colors.gray500 },
  userName: { fontSize: Typography.fontSize.xl, fontWeight: '800', color: Colors.gray900 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  notifBtn: { position: 'relative', padding: 4 },
  badge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: Colors.error,
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: { color: Colors.white, fontSize: 9, fontWeight: '800' },
  statsRow: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  statCard: {
    width: 110,
    alignItems: 'center',
    paddingVertical: Spacing.base,
    borderRadius: 16,
    gap: 6,
  },
  statCardAlert: { borderWidth: 1, borderColor: Colors.warningLight },
  statEmoji: { fontSize: 28 },
  statBig: { fontSize: Typography.fontSize['2xl'], fontWeight: '800', color: Colors.gray900 },
  statLabel: { fontSize: Typography.fontSize.xs, color: Colors.gray500, fontWeight: '600' },
  childRow: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, gap: Spacing.sm },
  childCard: {
    width: 120,
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: Spacing.sm,
    alignItems: 'center',
    ...Shadows.md,
    gap: 4,
  },
  childName: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '700',
    color: Colors.gray900,
    textAlign: 'center',
  },
  childAge: { fontSize: Typography.fontSize.xs, color: Colors.gray500 },
  childProgress: {
    width: '90%',
    height: 5,
    backgroundColor: Colors.gray100,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBar: {
    height: 5,
    backgroundColor: Colors.secondary,
    borderRadius: 3,
  },
  childPct: { fontSize: Typography.fontSize.xs, color: Colors.secondary, fontWeight: '700' },
  emptyUpcoming: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.base },
  emptyText: { color: Colors.gray500, fontSize: Typography.fontSize.base, textAlign: 'center' },
  vaccineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    marginHorizontal: Spacing.base,
    marginVertical: 4,
    borderRadius: 14,
    padding: Spacing.base,
    ...Shadows.sm,
    gap: Spacing.sm,
  },
  vaccineRowUrgent: { borderLeftWidth: 3, borderLeftColor: Colors.error },
  vaccineColorDot: { width: 12, height: 12, borderRadius: 6 },
  vaccineInfo: { flex: 1 },
  vaccineName: { fontSize: Typography.fontSize.base, fontWeight: '700', color: Colors.gray900 },
  vaccineDue: { fontSize: Typography.fontSize.xs, color: Colors.gray500, marginTop: 2 },
  vaccineRight: { alignItems: 'flex-end', gap: 4 },
  daysLabel: { fontSize: Typography.fontSize.sm, fontWeight: '700', color: Colors.warning },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.base,
    gap: Spacing.sm,
  },
  actionCard: {
    width: '22%',
    alignItems: 'center',
    gap: 6,
    paddingVertical: Spacing.sm,
  },
  actionIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionEmoji: { fontSize: 24 },
  actionLabel: {
    fontSize: Typography.fontSize.xs,
    fontWeight: '600',
    color: Colors.gray700,
    textAlign: 'center',
  },
});

export default ParentDashboardScreen;
