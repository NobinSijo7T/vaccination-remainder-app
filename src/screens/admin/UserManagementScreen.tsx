// ──────────────────────────────────────────────────────────────
// User Management Screen (Admin)
// ──────────────────────────────────────────────────────────────
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Avatar from '../../components/common/Avatar';
import EmptyState from '../../components/common/EmptyState';
import LoadingScreen from '../../components/common/LoadingScreen';
import { adminService } from '../../services/adminService';
import { Colors, Spacing, Typography, Shadows } from '../../theme';
import { UserProfile } from '../../types';

type RoleFilter = 'all' | 'parent' | 'hospital' | 'admin';
const ROLE_COLORS = { parent: Colors.parentColor, hospital: Colors.hospitalColor, admin: Colors.adminColor };

const UserManagementScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all');

  useFocusEffect(useCallback(() => {
    adminService.getAllUsers().then(res => {
      setUsers(res);
      setLoading(false);
    });
  }, []));

  const filtered = users.filter(u => {
    const matchSearch = search === '' ||
      u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === 'all' || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  if (loading) return <LoadingScreen message="Loading users…" />;

  const roleCount = (role: string) => users.filter(u => u.role === role).length;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>User Management</Text>
        <Text style={styles.subtitle}>{users.length} total users</Text>
      </View>

      {/* Stats chips */}
      <View style={styles.statsRow}>
        {(['all', 'parent', 'hospital', 'admin'] as RoleFilter[]).map(r => (
          <TouchableOpacity
            key={r}
            style={[styles.statChip, roleFilter === r && styles.statChipActive, roleFilter === r && { backgroundColor: (ROLE_COLORS as any)[r] ?? Colors.adminColor }]}
            onPress={() => setRoleFilter(r)}
          >
            <Text style={[styles.statChipText, roleFilter === r && styles.statChipTextActive]}>
              {r === 'all' ? `All (${users.length})` : `${r.charAt(0).toUpperCase() + r.slice(1)} (${roleCount(r)})`}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Search */}
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={16} color={Colors.gray400} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by name or email…"
            placeholderTextColor={Colors.gray400}
            value={search}
            onChangeText={setSearch}
          />
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={u => u.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState emoji="👥" title="No users found" description="No users match your search." />}
        renderItem={({ item: u }) => {
          const roleColor = (ROLE_COLORS as any)[u.role] ?? Colors.gray400;
          return (
            <TouchableOpacity
              style={styles.card}
              onPress={() => nav.navigate('UserDetail', { userId: u.id })}
            >
              <Avatar name={u.full_name ?? 'User'} size={48} />
              <View style={styles.cardContent}>
                <Text style={styles.userName}>{u.full_name}</Text>
                <Text style={styles.userEmail}>{u.email}</Text>
                <View style={[styles.roleBadge, { backgroundColor: roleColor + '15' }]}>
                  <Text style={[styles.roleText, { color: roleColor }]}>{u.role}</Text>
                </View>
              </View>
              <View style={styles.cardRight}>
                <Text style={styles.joinDate}>{new Date(u.created_at!).getFullYear()}</Text>
                <Ionicons name="chevron-forward" size={16} color={Colors.gray400} />
              </View>
            </TouchableOpacity>
          );
        }}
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
  statsRow: { flexDirection: 'row', paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm, backgroundColor: Colors.white, gap: 6 },
  statChip: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: 10, borderWidth: 1.5, borderColor: Colors.gray200, backgroundColor: Colors.gray50 },
  statChipActive: { borderColor: 'transparent' },
  statChipText: { fontSize: 11, fontWeight: '600', color: Colors.gray600 },
  statChipTextActive: { color: Colors.white },
  searchRow: { backgroundColor: Colors.white, paddingHorizontal: Spacing.base, paddingBottom: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.gray100 },
  searchBox: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: Colors.gray50, borderRadius: 10, paddingHorizontal: 12, height: 40, borderWidth: 1, borderColor: Colors.gray200,
  },
  searchInput: { flex: 1, fontSize: Typography.fontSize.sm, color: Colors.gray800 },
  list: { padding: Spacing.base, gap: 8 },
  card: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: Colors.white, borderRadius: 14, padding: Spacing.base, ...Shadows.sm,
  },
  cardContent: { flex: 1, gap: 3 },
  userName: { fontSize: Typography.fontSize.base, fontWeight: '700', color: Colors.gray900 },
  userEmail: { fontSize: Typography.fontSize.xs, color: Colors.gray500 },
  roleBadge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  roleText: { fontSize: 10, fontWeight: '700', textTransform: 'capitalize' },
  cardRight: { alignItems: 'flex-end', gap: 6 },
  joinDate: { fontSize: Typography.fontSize.xs, color: Colors.gray400 },
});

export default UserManagementScreen;
