// ──────────────────────────────────────────────────────────────
// Hospital Management Screen (Admin) — approval workflow
// ──────────────────────────────────────────────────────────────
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import EmptyState from '../../components/common/EmptyState';
import LoadingScreen from '../../components/common/LoadingScreen';
import { adminService } from '../../services/adminService';
import { Colors, Spacing, Typography, Shadows } from '../../theme';
import { Hospital } from '../../types';

type StatusFilter = 'all' | 'pending' | 'approved' | 'rejected';

const HospitalManagementScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<StatusFilter>('pending');

  const load = useCallback(async () => {
    try {
      const pRes = await adminService.getPendingHospitals();
      setHospitals(pRes);
    } catch (e: any) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const filtered = hospitals.filter(h => {
    const matchSearch = search === '' || h.name.toLowerCase().includes(search.toLowerCase()) || h.city?.toLowerCase().includes(search.toLowerCase());
    return matchSearch;
  });

  if (loading) return <LoadingScreen message="Loading hospitals…" />;

  const statusColor = (s: string) =>
    s === 'approved' ? Colors.success : s === 'rejected' ? Colors.error : Colors.warning;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Hospital Management</Text>
        <Text style={styles.subtitle}>{filtered.length} hospitals</Text>
      </View>

      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={16} color={Colors.gray400} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search hospitals…"
            placeholderTextColor={Colors.gray400}
            value={search}
            onChangeText={setSearch}
          />
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={h => h.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState emoji="🏥" title="No hospitals found" description="No pending hospital registrations at this time." />
        }
        renderItem={({ item: h }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => nav.navigate('HospitalApproval', { hospitalId: h.id })}
          >
            <View style={[styles.statusBar, { backgroundColor: statusColor(h.approval_status) }]} />
            <View style={styles.cardContent}>
              <View style={styles.cardRow}>
                <Text style={styles.hospitalName} numberOfLines={1}>{h.name}</Text>
                <View style={[styles.statusBadge, { backgroundColor: statusColor(h.approval_status) + '20' }]}>
                  <Text style={[styles.statusText, { color: statusColor(h.approval_status) }]}>
                    {h.approval_status}
                  </Text>
                </View>
              </View>
              <Text style={styles.hospitalMeta}>
                {h.hospital_type} • {h.city}, {h.state}
              </Text>
              {h.contact_phone && <Text style={styles.hospitalPhone}>{h.contact_phone}</Text>}
              <Text style={styles.regDate}>Registered: {new Date(h.created_at!).toLocaleDateString()}</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={Colors.gray400} style={{ alignSelf: 'center', paddingRight: Spacing.base }} />
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm,
    backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.gray100,
  },
  title: { fontSize: Typography.fontSize.xl, fontWeight: '800', color: Colors.gray900 },
  subtitle: { fontSize: Typography.fontSize.sm, color: Colors.gray500 },
  searchRow: {
    backgroundColor: Colors.white, paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm,
    borderBottomWidth: 1, borderBottomColor: Colors.gray100,
  },
  searchBox: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: Colors.gray50, borderRadius: 10, paddingHorizontal: 12, height: 40, borderWidth: 1, borderColor: Colors.gray200,
  },
  searchInput: { flex: 1, fontSize: Typography.fontSize.sm, color: Colors.gray800 },
  list: { padding: Spacing.base, gap: 10 },
  card: { flexDirection: 'row', backgroundColor: Colors.white, borderRadius: 14, overflow: 'hidden', ...Shadows.sm },
  statusBar: { width: 5, alignSelf: 'stretch' },
  cardContent: { flex: 1, padding: Spacing.base, gap: 3 },
  cardRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  hospitalName: { flex: 1, fontSize: Typography.fontSize.base, fontWeight: '700', color: Colors.gray900 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  statusText: { fontSize: 10, fontWeight: '700', textTransform: 'capitalize' },
  hospitalMeta: { fontSize: Typography.fontSize.xs, color: Colors.gray500, textTransform: 'capitalize' },
  hospitalPhone: { fontSize: Typography.fontSize.xs, color: Colors.gray400 },
  regDate: { fontSize: Typography.fontSize.xs, color: Colors.gray400 },
});

export default HospitalManagementScreen;
