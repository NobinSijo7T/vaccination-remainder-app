// ──────────────────────────────────────────────────────────────
// Child Detail Screen
// ──────────────────────────────────────────────────────────────
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import React, { useCallback } from 'react';
import {
  ScrollView, StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Avatar from '../../components/common/Avatar';
import Card from '../../components/common/Card';
import ProgressRing from '../../components/common/ProgressRing';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingScreen from '../../components/common/LoadingScreen';
import { useChildrenStore } from '../../store/childrenStore';
import { Colors, Spacing, Typography } from '../../theme';
import { ChildVaccination } from '../../types';
import { calculateAge, daysUntil, formatDate, groupVaccinationsByCategory } from '../../utils';

const ChildDetailScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { childId } = route.params;

  const { children, vaccinations, stats, fetchVaccinations, fetchStats } = useChildrenStore();
  const child = children.find(c => c.id === childId);
  const childVaccinations = vaccinations[childId] ?? [];
  const childStats = stats[childId];

  useFocusEffect(useCallback(() => {
    fetchVaccinations(childId);
    fetchStats(childId);
  }, [childId]));

  if (!child) return <LoadingScreen />;

  const age = calculateAge(child.dob);
  const upcoming = childVaccinations.filter(v => v.status === 'pending').slice(0, 1)[0];
  const daysToNext = upcoming ? daysUntil(upcoming.due_date) : null;
  const grouped = groupVaccinationsByCategory(childVaccinations);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.hero}>
          <View style={styles.heroTop}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Ionicons name="arrow-back" size={24} color={Colors.white} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('EditChild', { childId })}>
              <Ionicons name="pencil-outline" size={22} color={Colors.white} />
            </TouchableOpacity>
          </View>
          <Avatar
            name={child.name}
            uri={child.photo_url}
            size={80}
            color={child.gender === 'male' ? Colors.info : Colors.accent}
          />
          <Text style={styles.heroName}>{child.name}</Text>
          <Text style={styles.heroAge}>{age.label} • {child.gender} • {child.blood_group ?? 'Unknown blood group'}</Text>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          {childStats && (
            <>
              <ProgressRing
                percentage={childStats.completionPercentage}
                size={80}
                strokeWidth={8}
                color={Colors.secondary}
                label="Done"
              />
              <StatBox label="Pending" value={childStats.pending} color={Colors.warning} emoji="⏰" />
              <StatBox label="Missed" value={childStats.missed} color={Colors.error} emoji="⚠️" />
              <StatBox label="Total" value={childStats.total} color={Colors.primary} emoji="💉" />
            </>
          )}
        </View>

        {/* Next Vaccine */}
        {upcoming && (
          <Card style={styles.nextCard} padding={Spacing.base}>
            <Text style={styles.nextTitle}>⏭ Next Vaccine</Text>
            <View style={styles.nextRow}>
              <Text style={styles.nextName}>{upcoming.vaccine?.name}</Text>
              <StatusBadge status="pending" size="sm" />
            </View>
            <Text style={styles.nextDate}>Due: {formatDate(upcoming.due_date)}</Text>
            {daysToNext !== null && (
              <Text style={[styles.nextDays, daysToNext <= 3 && { color: Colors.error }]}>
                {daysToNext === 0
                  ? '📅 Due Today!'
                  : daysToNext < 0
                  ? `⚠️ Overdue by ${Math.abs(daysToNext)} days`
                  : `${daysToNext} days remaining`}
              </Text>
            )}
            <TouchableOpacity
              style={styles.markBtn}
              onPress={() => navigation.navigate('AddVaccinationRecord', { childId, vaccineId: upcoming.vaccine_id })}
            >
              <Text style={styles.markBtnText}>Mark as Done →</Text>
            </TouchableOpacity>
          </Card>
        )}

        {/* Full Schedule */}
        <Text style={styles.scheduleTitle}>Full Vaccination Schedule</Text>
        {Object.entries(grouped).map(([category, items]) => (
          <View key={category}>
            <Text style={styles.categoryLabel}>{category}</Text>
            {items.map(v => (
              <VaccinationRow
                key={v.id}
                vaccination={v}
                onPress={() => navigation.navigate('VaccinationDetail', { childVaccinationId: v.id })}
              />
            ))}
          </View>
        ))}

        <View style={{ height: Spacing['3xl'] }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const StatBox: React.FC<{ label: string; value: number; color: string; emoji: string }> = ({ label, value, color, emoji }) => (
  <View style={styles.statBox}>
    <Text style={styles.statEmoji}>{emoji}</Text>
    <Text style={[styles.statValue, { color }]}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const VaccinationRow: React.FC<{ vaccination: ChildVaccination; onPress: () => void }> = ({ vaccination, onPress }) => (
  <TouchableOpacity style={styles.vaccRow} onPress={onPress}>
    <View style={[styles.dot, { backgroundColor: vaccination.vaccine?.color ?? Colors.primary }]} />
    <View style={styles.vaccInfo}>
      <Text style={styles.vaccName}>{vaccination.vaccine?.name}</Text>
      <Text style={styles.vaccDate}>{formatDate(vaccination.due_date)}</Text>
    </View>
    <StatusBadge status={vaccination.status} size="sm" />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  hero: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing.xl,
    paddingTop: Spacing.base,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: Spacing.sm,
  },
  heroName: { fontSize: Typography.fontSize['2xl'], fontWeight: '800', color: Colors.white },
  heroAge: { fontSize: Typography.fontSize.sm, color: Colors.primaryLight },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: Colors.white,
    paddingVertical: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  statBox: { alignItems: 'center', gap: 4 },
  statEmoji: { fontSize: 20 },
  statValue: { fontSize: Typography.fontSize.xl, fontWeight: '800' },
  statLabel: { fontSize: Typography.fontSize.xs, color: Colors.gray500, fontWeight: '600' },
  nextCard: {
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.sm,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
  },
  nextTitle: { fontSize: Typography.fontSize.sm, fontWeight: '700', color: Colors.gray500, marginBottom: 4 },
  nextRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  nextName: { fontSize: Typography.fontSize.lg, fontWeight: '800', color: Colors.gray900 },
  nextDate: { fontSize: Typography.fontSize.sm, color: Colors.gray500, marginBottom: 4 },
  nextDays: { fontSize: Typography.fontSize.base, fontWeight: '700', color: Colors.warning, marginBottom: 8 },
  markBtn: { alignSelf: 'flex-end', paddingVertical: 6 },
  markBtnText: { color: Colors.primary, fontWeight: '700', fontSize: Typography.fontSize.base },
  scheduleTitle: {
    fontSize: Typography.fontSize.lg,
    fontWeight: '800',
    color: Colors.gray900,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.base,
    paddingBottom: Spacing.xs,
  },
  categoryLabel: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '700',
    color: Colors.primary,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.xs,
    backgroundColor: Colors.primaryLight,
    marginBottom: 1,
  },
  vaccRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray100,
    gap: Spacing.sm,
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  vaccInfo: { flex: 1 },
  vaccName: { fontSize: Typography.fontSize.base, fontWeight: '600', color: Colors.gray900 },
  vaccDate: { fontSize: Typography.fontSize.xs, color: Colors.gray400 },
});

export default ChildDetailScreen;
