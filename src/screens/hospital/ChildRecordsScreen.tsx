// ──────────────────────────────────────────────────────────────
// Child Records Screen (Hospital view of all vaccinated children)
// ──────────────────────────────────────────────────────────────
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useCallback, useMemo, useState } from 'react';
import {
  FlatList, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import LoadingScreen from '../../components/common/LoadingScreen';
import { hospitalService } from '../../services/hospitalService';
import { useAuthStore } from '../../store/authStore';
import { Colors, Spacing, Typography, Shadows } from '../../theme';
import { ChildVaccination } from '../../types';
import { formatDate } from '../../utils';

const ChildRecordsScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const { user } = useAuthStore();
  const [records, setRecords] = useState<ChildVaccination[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed' | 'missed'>('all');
  const [view, setView] = useState<'list' | 'byDate'>('list');

  const load = useCallback(async () => {
    if (!user) return;
    const hRes = await hospitalService.getHospitalByUserId(user.id);
    if (hRes) {
      const records = await hospitalService.getHospitalVaccinationRecords(hRes.id);
      setRecords(records);
    }
    setLoading(false);
  }, [user]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const filtered = useMemo(() => records.filter(r => {
    const childName: string = (r as any).child?.name?.toLowerCase() ?? '';
    const vaccineName: string = r.vaccine?.name?.toLowerCase() ?? '';
    const matchSearch = search === '' || childName.includes(search.toLowerCase()) || vaccineName.includes(search.toLowerCase());
    const matchFilter = filter === 'all' || r.status === filter;
    return matchSearch && matchFilter;
  }), [records, search, filter]);

  // Group by administered_date (or due_date), newest first
  const dateGroups = useMemo(() => {
    const map: Record<string, ChildVaccination[]> = {};
    filtered.forEach(r => {
      const key = r.administered_date ?? r.due_date ?? 'Unknown';
      if (!map[key]) map[key] = [];
      map[key].push(r);
    });
    return Object.entries(map).sort(([a], [b]) => b.localeCompare(a));
  }, [filtered]);

  if (loading) return <LoadingScreen message="Loading records…" />;

  const RecordCard = ({ r }: { r: ChildVaccination }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => nav.navigate('ChildRecordDetail', { recordId: r.id })}
    >
      <View style={[styles.colorBar, { backgroundColor: r.vaccine?.color ?? Colors.primary }]} />
      <View style={styles.cardContent}>
        <View style={styles.cardRow}>
          <Text style={styles.childName}>{(r as any).child?.name ?? 'Unknown Child'}</Text>
          <StatusBadge status={r.status} size="sm" />
        </View>
        <Text style={styles.vaccineName}>{r.vaccine?.name} — {r.vaccine?.full_name}</Text>
        <View style={styles.cardMeta}>
          <Text style={styles.metaText}>
            {r.status === 'completed' ? `Given: ${formatDate(r.administered_date)}` : `Due: ${formatDate(r.due_date)}`}
          </Text>
          {r.administered_by && <Text style={styles.metaText}>By: {r.administered_by}</Text>}
        </View>
      </View>
      <Ionicons name="chevron-forward" size={18} color={Colors.gray400} style={{ alignSelf: 'center', paddingRight: Spacing.base }} />
    </TouchableOpacity>
  );

  const today = new Date().toISOString().split('T')[0];

  const formatDateLabel = (d: string) => {
    if (d === today) return '📅 Today';
    if (d === 'Unknown') return '📌 No Date';
    return formatDate(d);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topBar}>
        <Text style={styles.title}>Child Records</Text>
        <View style={styles.topActions}>
          {/* List / By Date toggle */}
          <View style={styles.viewToggle}>
            <TouchableOpacity
              style={[styles.toggleBtn, view === 'list' && styles.toggleBtnActive]}
              onPress={() => setView('list')}
            >
              <Ionicons name="list-outline" size={16} color={view === 'list' ? Colors.white : Colors.gray500} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.toggleBtn, view === 'byDate' && styles.toggleBtnActive]}
              onPress={() => setView('byDate')}
            >
              <Ionicons name="calendar-outline" size={16} color={view === 'byDate' ? Colors.white : Colors.gray500} />
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => nav.navigate('AddVaccinationEntry')}
          >
            <Ionicons name="add" size={22} color={Colors.white} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={16} color={Colors.gray400} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by child or vaccine…"
            placeholderTextColor={Colors.gray400}
            value={search}
            onChangeText={setSearch}
          />
        </View>
      </View>

      {/* Filter tabs */}
      <View style={styles.filterRow}>
        {(['all', 'pending', 'completed', 'missed'] as const).map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.filterTab, filter === f && styles.filterTabActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterTabText, filter === f && styles.filterTabTextActive]}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {view === 'list' ? (
        <FlatList
          data={filtered}
          keyExtractor={r => r.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <EmptyState emoji="📋" title="No records found" description="Add vaccination records for children who have visited your hospital." />
          }
          renderItem={({ item: r }) => <RecordCard r={r} />}
        />
      ) : (
        /* By Date view */
        <ScrollView contentContainerStyle={styles.list}>
          {dateGroups.length === 0 ? (
            <EmptyState emoji="📋" title="No records found" description="Add vaccination records for children who have visited your hospital." />
          ) : (
            dateGroups.map(([date, recs]) => (
              <View key={date} style={styles.dateGroup}>
                {/* Date header */}
                <View style={styles.dateHeader}>
                  <View style={styles.dateHeaderLeft}>
                    <Text style={styles.dateHeaderLabel}>{formatDateLabel(date)}</Text>
                  </View>
                  <View style={styles.dateBadge}>
                    <Text style={styles.dateBadgeText}>{recs.length} child{recs.length !== 1 ? 'ren' : ''}</Text>
                  </View>
                </View>
                {/* Records under this date */}
                {recs.map(r => <RecordCard key={r.id} r={r} />)}
              </View>
            ))
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  topBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm,
    backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.gray100,
  },
  title: { fontSize: Typography.fontSize.xl, fontWeight: '800', color: Colors.gray900 },
  topActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  viewToggle: {
    flexDirection: 'row', backgroundColor: Colors.gray100, borderRadius: 8, padding: 2,
  },
  toggleBtn: { padding: 6, borderRadius: 6 },
  toggleBtnActive: { backgroundColor: Colors.hospitalColor },
  addBtn: { width: 38, height: 38, borderRadius: 10, backgroundColor: Colors.hospitalColor, alignItems: 'center', justifyContent: 'center' },
  searchRow: { backgroundColor: Colors.white, paddingHorizontal: Spacing.base, paddingBottom: Spacing.sm },
  searchBox: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: Colors.gray50, borderRadius: 10, paddingHorizontal: 12, height: 40,
    borderWidth: 1, borderColor: Colors.gray200,
  },
  searchInput: { flex: 1, fontSize: Typography.fontSize.sm, color: Colors.gray800 },
  filterRow: {
    flexDirection: 'row', paddingHorizontal: Spacing.base, paddingBottom: Spacing.sm,
    backgroundColor: Colors.white, gap: 6,
    borderBottomWidth: 1, borderBottomColor: Colors.gray100,
  },
  filterTab: { flex: 1, paddingVertical: 8, borderRadius: 8, backgroundColor: Colors.gray50, alignItems: 'center', borderWidth: 1, borderColor: Colors.gray200 },
  filterTabActive: { backgroundColor: Colors.hospitalColor, borderColor: Colors.hospitalColor },
  filterTabText: { fontSize: Typography.fontSize.xs, fontWeight: '600', color: Colors.gray600 },
  filterTabTextActive: { color: Colors.white },
  list: { padding: Spacing.base, gap: 10 },
  card: { flexDirection: 'row', backgroundColor: Colors.white, borderRadius: 14, overflow: 'hidden', ...Shadows.sm },
  colorBar: { width: 5, alignSelf: 'stretch' },
  cardContent: { flex: 1, padding: Spacing.base, gap: 4 },
  cardRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  childName: { fontSize: Typography.fontSize.base, fontWeight: '700', color: Colors.gray900 },
  vaccineName: { fontSize: Typography.fontSize.sm, color: Colors.gray600 },
  cardMeta: { flexDirection: 'row', gap: 12 },
  metaText: { fontSize: Typography.fontSize.xs, color: Colors.gray400 },
  // Date-grouped view
  dateGroup: { gap: 8 },
  dateHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: Colors.white, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8,
    borderLeftWidth: 4, borderLeftColor: Colors.hospitalColor, ...Shadows.sm,
    marginBottom: 2,
  },
  dateHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dateHeaderLabel: { fontSize: Typography.fontSize.sm, fontWeight: '700', color: Colors.gray800 },
  dateBadge: {
    backgroundColor: Colors.hospitalColor + '18',
    borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3,
  },
  dateBadgeText: { fontSize: Typography.fontSize.xs, color: Colors.hospitalColor, fontWeight: '700' },
});

export default ChildRecordsScreen;
