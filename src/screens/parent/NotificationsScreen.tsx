// ──────────────────────────────────────────────────────────────
// Notifications Screen
// ──────────────────────────────────────────────────────────────
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useCallback } from 'react';
import {
  FlatList, StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import EmptyState from '../../components/common/EmptyState';
import { useAuthStore } from '../../store/authStore';
import { useNotificationStore } from '../../store/notificationStore';
import { Colors, Spacing, Typography, Shadows } from '../../theme';
import { Notification } from '../../types';
import { formatRelativeDate } from '../../utils';

const typeIconMap: Record<string, { icon: string; color: string }> = {
  reminder: { icon: 'alarm-outline', color: Colors.warning },
  missed: { icon: 'alert-circle-outline', color: Colors.error },
  overdue: { icon: 'time-outline', color: Colors.error },
  completed: { icon: 'checkmark-circle-outline', color: Colors.success },
  announcement: { icon: 'megaphone-outline', color: Colors.primary },
};

const NotificationsScreen: React.FC = () => {
  const { user } = useAuthStore();
  const { notifications, fetchNotifications, markAsRead, markAllAsRead } = useNotificationStore();
  const unread = notifications.filter(n => !n.is_read).length;

  useFocusEffect(
    useCallback(() => {
      if (user) fetchNotifications(user.id);
    }, [user]),
  );

  const handlePress = async (n: Notification) => {
    if (!n.is_read) await markAsRead(n.id);
  };

  const NotifItem = ({ item: n }: { item: Notification }) => {
    const meta = typeIconMap[n.type] ?? { icon: 'notifications-outline', color: Colors.primary };
    return (
      <TouchableOpacity
        style={[styles.row, !n.is_read && styles.unreadRow]}
        onPress={() => handlePress(n)}
      >
        <View style={[styles.iconCircle, { backgroundColor: meta.color + '15' }]}>
          <Ionicons name={meta.icon as any} size={22} color={meta.color} />
        </View>
        <View style={styles.content}>
          <Text style={[styles.notifTitle, !n.is_read && styles.unreadTitle]}>{n.title}</Text>
          <Text style={styles.notifBody}>{n.message}</Text>
          <Text style={styles.notifTime}>{formatRelativeDate(n.sent_at)}</Text>
        </View>
        {!n.is_read && <View style={styles.unreadDot} />}
      </TouchableOpacity>
    );
  };

  const nav = useNavigation<any>();

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={nav.goBack} style={styles.backBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Ionicons name="arrow-back" size={22} color={Colors.gray800} />
          </TouchableOpacity>
          <View>
            <Text style={styles.title}>Notifications</Text>
            {unread > 0 && <Text style={styles.subtitle}>{unread} unread</Text>}
          </View>
        </View>
        {unread > 0 && (
          <TouchableOpacity style={styles.markAllBtn} onPress={() => markAllAsRead(user!.id)}>
            <Ionicons name="checkmark-done-outline" size={18} color={Colors.primary} />
            <Text style={styles.markAllText}>Mark all read</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={notifications}
        keyExtractor={n => n.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            emoji="🔔"
            title="No notifications yet"
            description="You'll receive reminders for upcoming vaccinations here."
          />
        }
        renderItem={({ item }) => <NotifItem item={item} />}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm,
    backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.gray100,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  backBtn: { padding: 4 },
  title: { fontSize: Typography.fontSize.xl, fontWeight: '800', color: Colors.gray900 },
  subtitle: { fontSize: Typography.fontSize.sm, color: Colors.primary, fontWeight: '600' },
  markAllBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, padding: 8, backgroundColor: Colors.primaryLight, borderRadius: 10 },
  markAllText: { fontSize: Typography.fontSize.sm, color: Colors.primaryDark, fontWeight: '600' },
  list: { padding: Spacing.base, gap: 8 },
  row: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 12,
    backgroundColor: Colors.white, borderRadius: 14, padding: Spacing.base, ...Shadows.sm,
  },
  unreadRow: { backgroundColor: Colors.primaryLight + '40' },
  iconCircle: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  content: { flex: 1 },
  notifTitle: { fontSize: Typography.fontSize.sm, fontWeight: '600', color: Colors.gray700 },
  unreadTitle: { color: Colors.gray900, fontWeight: '700' },
  notifBody: { fontSize: Typography.fontSize.sm, color: Colors.gray600, marginTop: 2, lineHeight: 18 },
  notifTime: { fontSize: Typography.fontSize.xs, color: Colors.gray400, marginTop: 4 },
  unreadDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.primary, marginTop: 4, flexShrink: 0 },
});

export default NotificationsScreen;
