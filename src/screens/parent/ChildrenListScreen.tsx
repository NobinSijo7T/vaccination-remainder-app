// ──────────────────────────────────────────────────────────────
// Children List Screen
// ──────────────────────────────────────────────────────────────
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useCallback } from 'react';
import {
  Alert, FlatList, RefreshControl, StyleSheet, Text,
  TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Avatar from '../../components/common/Avatar';
import Card from '../../components/common/Card';
import EmptyState from '../../components/common/EmptyState';
import { useAuthStore } from '../../store/authStore';
import { useChildrenStore } from '../../store/childrenStore';
import { Colors, Shadows, Spacing, Typography } from '../../theme';
import { Child, VaccinationStats } from '../../types';
import { calculateAge } from '../../utils';

const ChildrenListScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { user } = useAuthStore();
  const { children, fetchChildren, stats, fetchStats, deleteChild } = useChildrenStore();
  const [refreshing, setRefreshing] = React.useState(false);

  const load = useCallback(async () => {
    if (user) {
      await fetchChildren(user.id);
    }
  }, [user]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  React.useEffect(() => {
    children.forEach(c => fetchStats(c.id));
  }, [children]);

  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const handleDelete = (child: Child) => {
    Alert.alert(
      `Delete ${child.name}?`,
      'This will permanently remove the child and all their vaccination records. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try { await deleteChild(child.id); }
            catch (err: any) { Alert.alert('Error', err.message); }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>My Children</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('AddChild')}>
          <Ionicons name="add" size={22} color={Colors.white} />
          <Text style={styles.addText}>Add</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={children}
        keyExtractor={c => c.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        ListEmptyComponent={
          <EmptyState
            emoji="👶"
            title="No children added yet"
            description="Add your first child to start tracking their vaccination schedule."
            actionLabel="Add Child"
            onAction={() => navigation.navigate('AddChild')}
          />
        }
        renderItem={({ item }) => (
          <ChildListCard
            child={item}
            stats={stats[item.id]}
            onPress={() => navigation.navigate('ChildDetail', { childId: item.id })}
            onEdit={() => navigation.navigate('EditChild', { childId: item.id })}
            onDelete={() => handleDelete(item)}
          />
        )}
      />
    </SafeAreaView>
  );
};

const ChildListCard: React.FC<{
  child: Child;
  stats?: VaccinationStats;
  onPress: () => void;
  onEdit: () => void;
  onDelete: () => void;
}> = ({ child, stats, onPress, onEdit, onDelete }) => {
  const age = calculateAge(child.dob);
  const pct = stats && stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  return (
    <TouchableOpacity onPress={onPress}>
      <Card style={styles.card} padding={Spacing.base}>
        <View style={styles.cardRow}>
          <Avatar
            name={child.name}
            uri={child.photo_url}
            size={60}
            color={child.gender === 'male' ? Colors.info : Colors.accent}
          />
          <View style={styles.cardInfo}>
            <Text style={styles.childName}>{child.name}</Text>
            <Text style={styles.childAge}>{age.label} • {child.gender}</Text>
            {child.blood_group && (
              <View style={styles.bloodTag}>
                <Text style={styles.bloodTagText}>🩸 {child.blood_group}</Text>
              </View>
            )}
            {/* Progress */}
            <View style={styles.progressContainer}>
              <View style={[styles.progressFill, { width: `${pct}%` as any }]} />
            </View>
            <Text style={styles.progressText}>
              {stats ? `${stats.completed}/${stats.total} vaccines` : '—'} ({pct}%)
            </Text>
          </View>
          {/* Actions */}
          <View style={styles.actions}>
            <TouchableOpacity onPress={onEdit} style={styles.actionBtn}>
              <Ionicons name="pencil-outline" size={18} color={Colors.primary} />
            </TouchableOpacity>
            <TouchableOpacity onPress={onDelete} style={styles.actionBtn}>
              <Ionicons name="trash-outline" size={18} color={Colors.error} />
            </TouchableOpacity>
          </View>
        </View>
        {/* Stats row */}
        {stats && (
          <View style={styles.statsRow}>
            <StatChip label="Done" value={stats.completed} color={Colors.success} />
            <StatChip label="Pending" value={stats.pending} color={Colors.warning} />
            <StatChip label="Missed" value={stats.missed} color={Colors.error} />
          </View>
        )}
      </Card>
    </TouchableOpacity>
  );
};

const StatChip: React.FC<{ label: string; value: number; color: string }> = ({ label, value, color }) => (
  <View style={[styles.statChip, { backgroundColor: color + '15' }]}>
    <Text style={[styles.statChipValue, { color }]}>{value}</Text>
    <Text style={[styles.statChipLabel, { color }]}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.base,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray100,
  },
  title: { fontSize: Typography.fontSize['2xl'], fontWeight: '800', color: Colors.gray900 },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.base,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 4,
  },
  addText: { color: Colors.white, fontWeight: '700', fontSize: Typography.fontSize.sm },
  list: { padding: Spacing.base, gap: Spacing.sm },
  card: { marginBottom: Spacing.xs },
  cardRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.base },
  cardInfo: { flex: 1 },
  childName: { fontSize: Typography.fontSize.lg, fontWeight: '700', color: Colors.gray900, marginBottom: 2 },
  childAge: { fontSize: Typography.fontSize.sm, color: Colors.gray500, marginBottom: 4 },
  bloodTag: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.errorLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginBottom: 4,
  },
  bloodTagText: { fontSize: Typography.fontSize.xs, color: Colors.error, fontWeight: '600' },
  progressContainer: {
    width: '100%',
    height: 6,
    backgroundColor: Colors.gray100,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressFill: { height: 6, backgroundColor: Colors.secondary, borderRadius: 3 },
  progressText: { fontSize: Typography.fontSize.xs, color: Colors.gray500 },
  actions: { gap: 8 },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.gray50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.gray100,
  },
  statChip: {
    flex: 1,
    borderRadius: 8,
    paddingVertical: 6,
    alignItems: 'center',
  },
  statChipValue: { fontSize: Typography.fontSize.lg, fontWeight: '800' },
  statChipLabel: { fontSize: Typography.fontSize.xs, fontWeight: '600', marginTop: 1 },
});

export default ChildrenListScreen;
