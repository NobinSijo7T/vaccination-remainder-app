// ──────────────────────────────────────────────────────────────
// Vaccination Schedule Screen (all children, all vaccines)
// ──────────────────────────────────────────────────────────────
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import {
  FlatList, SectionList, StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import { useAuthStore } from '../../store/authStore';
import { useChildrenStore } from '../../store/childrenStore';
import { Colors, Spacing, Typography } from '../../theme';
import { ChildVaccination, VaccineStatus } from '../../types';
import { formatDate, daysUntil } from '../../utils';

type FilterTab = 'all' | 'upcoming' | 'completed' | 'missed';

const FILTERS: { key: FilterTab; label: string; emoji: string }[] = [
  { key: 'all', label: 'All', emoji: '💉' },
  { key: 'upcoming', label: 'Upcoming', emoji: '⏰' },
  { key: 'completed', label: 'Done', emoji: '✅' },
  { key: 'missed', label: 'Missed', emoji: '⚠️' },
];

const VaccinationScheduleScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { user } = useAuthStore();
  const { children, vaccinations, fetchChildren, fetchVaccinations } = useChildrenStore();
  const [activeFilter, setActiveFilter] = useState<FilterTab>('upcoming');
  const [selectedChild, setSelectedChild] = useState<string | 'all'>('all');

  const load = useCallback(async () => {
    if (user) {
      await fetchChildren(user.id);
      children.forEach(c => fetchVaccinations(c.id));
    }
  }, [user, children.length]);

  useFocusEffect(useCallback(() => { load(); }, [user]));

  // Gather all vaccinations
  const allVaccinations: (ChildVaccination & { childName: string })[] = [];
  for (const child of children) {
    const list = vaccinations[child.id] ?? [];
    list.forEach(v => allVaccinations.push({ ...v, childName: child.name }));
  }

  // Filter
  const filtered = allVaccinations.filter(v => {
    if (selectedChild !== 'all' && v.child_id !== selectedChild) return false;
    if (activeFilter === 'upcoming') return v.status === 'pending';
    if (activeFilter === 'completed') return v.status === 'completed';
    if (activeFilter === 'missed') return v.status === 'missed';
    return true;
  }).sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime());

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Vaccination Schedule</Text>
        <Text style={styles.subtitle}>{filtered.length} vaccines</Text>
      </View>

      {/* Child Filter */}
      {children.length > 1 && (
        <FlatList
          horizontal
          data={[{ id: 'all', name: 'All Children' }, ...children]}
          keyExtractor={i => i.id}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.childFilterRow}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.childChip, selectedChild === item.id && styles.childChipActive]}
              onPress={() => setSelectedChild(item.id)}
            >
              <Text style={[styles.childChipText, selectedChild === item.id && styles.childChipTextActive]}>
                {item.name}
              </Text>
            </TouchableOpacity>
          )}
        />
      )}

      {/* Status Filter */}
      <View style={styles.filterRow}>
        {FILTERS.map(f => (
          <TouchableOpacity
            key={f.key}
            style={[styles.filterBtn, activeFilter === f.key && styles.filterBtnActive]}
            onPress={() => setActiveFilter(f.key)}
          >
            <Text style={styles.filterEmoji}>{f.emoji}</Text>
            <Text style={[styles.filterText, activeFilter === f.key && styles.filterTextActive]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* List */}
      <FlatList
        data={filtered}
        keyExtractor={v => v.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            emoji={activeFilter === 'completed' ? '🎉' : '💉'}
            title={
              activeFilter === 'completed'
                ? 'No completed vaccines yet'
                : activeFilter === 'missed'
                ? 'No missed vaccines!'
                : 'No vaccines found'
            }
            description="Keep up with the schedule to ensure your child stays protected."
          />
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.row}
            onPress={() => navigation.navigate('VaccinationDetail', { childVaccinationId: item.id })}
          >
            <View style={[styles.colorBar, { backgroundColor: item.vaccine?.color ?? Colors.primary }]} />
            <View style={styles.rowInfo}>
              <View style={styles.nameRow}>
                <Text style={styles.vaccineName}>{item.vaccine?.name ?? '—'}</Text>
                {children.length > 1 && (
                  <View style={styles.childTag}>
                    <Text style={styles.childTagText}>{item.childName}</Text>
                  </View>
                )}
              </View>
              <Text style={styles.vaccineFullName}>{item.vaccine?.full_name}</Text>
              <Text style={styles.vaccineDate}>
                {item.status === 'completed'
                  ? `✅ Done: ${formatDate(item.administered_date)}`
                  : `📅 Due: ${formatDate(item.due_date)}`}
              </Text>
            </View>
            <View style={styles.rowRight}>
              <StatusBadge status={item.status} size="sm" />
              {item.status === 'pending' && (
                <Text style={[
                  styles.daysText,
                  daysUntil(item.due_date) <= 0 ? { color: Colors.error } : { color: Colors.warning }
                ]}>
                  {daysUntil(item.due_date) === 0
                    ? 'Today'
                    : daysUntil(item.due_date) < 0
                    ? `${Math.abs(daysUntil(item.due_date))}d late`
                    : `${daysUntil(item.due_date)}d`}
                </Text>
              )}
              <Ionicons name="chevron-forward" size={16} color={Colors.gray400} />
            </View>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.base,
    paddingBottom: Spacing.sm,
    backgroundColor: Colors.white,
  },
  title: { fontSize: Typography.fontSize['2xl'], fontWeight: '800', color: Colors.gray900 },
  subtitle: { fontSize: Typography.fontSize.sm, color: Colors.gray500 },
  childFilterRow: { paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm, gap: 8, backgroundColor: Colors.white },
  childChip: {
    paddingHorizontal: Spacing.base,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: Colors.gray200,
    backgroundColor: Colors.white,
  },
  childChipActive: { borderColor: Colors.primary, backgroundColor: Colors.primaryLight },
  childChipText: { fontSize: Typography.fontSize.sm, color: Colors.gray600, fontWeight: '600' },
  childChipTextActive: { color: Colors.primaryDark },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray100,
    gap: Spacing.xs,
  },
  filterBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 10,
    gap: 4,
    backgroundColor: Colors.gray50,
  },
  filterBtnActive: { backgroundColor: Colors.primary + '15' },
  filterEmoji: { fontSize: 13 },
  filterText: { fontSize: 11, fontWeight: '600', color: Colors.gray600 },
  filterTextActive: { color: Colors.primary },
  list: { padding: Spacing.base, gap: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 14,
    overflow: 'hidden',
    ...require('../../theme').Shadows.sm,
  },
  colorBar: { width: 5, alignSelf: 'stretch' },
  rowInfo: { flex: 1, paddingVertical: Spacing.sm, paddingHorizontal: Spacing.base },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  vaccineName: { fontSize: Typography.fontSize.base, fontWeight: '700', color: Colors.gray900 },
  childTag: {
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  childTagText: { fontSize: 10, color: Colors.primaryDark, fontWeight: '600' },
  vaccineFullName: { fontSize: Typography.fontSize.xs, color: Colors.gray500, marginTop: 2 },
  vaccineDate: { fontSize: Typography.fontSize.xs, color: Colors.gray500, marginTop: 4 },
  rowRight: { paddingRight: Spacing.base, alignItems: 'flex-end', gap: 4 },
  daysText: { fontSize: Typography.fontSize.xs, fontWeight: '700', marginTop: 2 },
});

export default VaccinationScheduleScreen;
