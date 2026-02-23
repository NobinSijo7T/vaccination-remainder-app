// ──────────────────────────────────────────────────────────────
// Notification Control Screen (Admin — send mass notifications)
// ──────────────────────────────────────────────────────────────
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../../components/common/AppButton';
import AppInput from '../../components/common/AppInput';
import { notificationService } from '../../services/notificationService';
import { Colors, Spacing, Typography, Shadows } from '../../theme';
import { UserRole } from '../../types';

type NotifType = 'announcement' | 'reminder' | 'overdue';

const NOTIF_TYPES: { key: NotifType; label: string; emoji: string; desc: string }[] = [
  { key: 'announcement', label: 'Announcement', emoji: '📢', desc: 'General platform announcement' },
  { key: 'reminder', label: 'Vaccine Reminder', emoji: '💉', desc: 'Vaccine due date reminder' },
  { key: 'overdue', label: 'Overdue Alert', emoji: '⚠️', desc: 'Overdue vaccination alert' },
];

const TARGET_ROLES: { key: UserRole | 'all'; label: string; emoji: string }[] = [
  { key: 'all', label: 'All Users', emoji: '👥' },
  { key: 'parent', label: 'Parents Only', emoji: '👨‍👧' },
  { key: 'hospital', label: 'Hospitals Only', emoji: '🏥' },
];

const NotificationControlScreen: React.FC = () => {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [type, setType] = useState<NotifType>('announcement');
  const [targetRole, setTargetRole] = useState<UserRole | 'all'>('all');
  const [sending, setSending] = useState(false);
  const [sentCount, setSentCount] = useState<number | null>(null);

  const handleSend = async () => {
    if (!title.trim()) { Alert.alert('Required', 'Please enter a notification title.'); return; }
    if (!body.trim()) { Alert.alert('Required', 'Please enter the notification message.'); return; }

    Alert.alert(
      'Send Notification?',
      `Send "${title}" to ${targetRole === 'all' ? 'all users' : targetRole + 's'}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Send', onPress: async () => {
            setSending(true);
            try {
              const sent = await notificationService.sendMassNotification(
                title.trim(),
                body.trim(),
                targetRole === 'all' ? undefined : targetRole as UserRole,
              );
              setSentCount(sent);
              setTitle('');
              setBody('');
              Alert.alert('Sent!', 'Notification broadcast started successfully.');
            } catch (e: any) {
              Alert.alert('Failed', e.message);
            } finally { setSending(false); }
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Send Notification</Text>
        <Text style={styles.subtitle}>Broadcast to users on the platform</Text>
      </View>

      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">

        {sentCount !== null && (
          <View style={styles.successBanner}>
            <Ionicons name="checkmark-circle" size={20} color={Colors.success} />
            <Text style={styles.successText}>Last sent to {sentCount} user(s)</Text>
          </View>
        )}

        {/* Type selector */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Notification Type</Text>
          <View style={styles.typeGrid}>
            {NOTIF_TYPES.map(t => (
              <TouchableOpacity
                key={t.key}
                style={[styles.typeCard, type === t.key && styles.typeCardActive]}
                onPress={() => setType(t.key)}
              >
                <Text style={{ fontSize: 24 }}>{t.emoji}</Text>
                <Text style={[styles.typeLabel, type === t.key && styles.typeLabelActive]}>{t.label}</Text>
                <Text style={styles.typeDesc}>{t.desc}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Target audience */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Target Audience</Text>
          <View style={styles.targetRow}>
            {TARGET_ROLES.map(r => (
              <TouchableOpacity
                key={r.key}
                style={[styles.targetBtn, targetRole === r.key && styles.targetBtnActive]}
                onPress={() => setTargetRole(r.key)}
              >
                <Text style={{ fontSize: 18 }}>{r.emoji}</Text>
                <Text style={[styles.targetLabel, targetRole === r.key && styles.targetLabelActive]}>{r.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Content */}
        <AppInput
          label="Notification Title *"
          placeholder="e.g., Important: Polio Drive Update"
          value={title}
          onChangeText={setTitle}
          leftIcon="megaphone-outline"
        />

        <AppInput
          label="Message Body *"
          placeholder="Write your notification message here…"
          value={body}
          onChangeText={setBody}
          multiline
          numberOfLines={4}
        />

        {/* Preview */}
        {(title || body) && (
          <View style={styles.previewCard}>
            <Text style={styles.previewLabel}>Preview</Text>
            <View style={styles.previewNotif}>
              <Ionicons name="notifications" size={18} color={Colors.adminColor} />
              <View style={{ flex: 1 }}>
                <Text style={styles.previewTitle}>{title || '(title)'}</Text>
                <Text style={styles.previewBody}>{body || '(message)'}</Text>
              </View>
            </View>
          </View>
        )}

        <AppButton
          title="📨  Send Notification"
          onPress={handleSend}
          loading={sending}
          style={{ marginTop: Spacing.sm }}
        />
      </ScrollView>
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
  body: { padding: Spacing.base, gap: 14, paddingBottom: Spacing.xl },
  successBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#D1FAE5', borderRadius: 12, padding: Spacing.base,
  },
  successText: { fontSize: Typography.fontSize.sm, fontWeight: '600', color: Colors.success },
  section: { gap: 8 },
  sectionLabel: { fontSize: Typography.fontSize.sm, fontWeight: '600', color: Colors.gray700 },
  typeGrid: { flexDirection: 'row', gap: 8 },
  typeCard: {
    flex: 1, backgroundColor: Colors.white, borderRadius: 14, padding: 12,
    alignItems: 'center', gap: 4, borderWidth: 2, borderColor: Colors.gray200,
  },
  typeCardActive: { borderColor: Colors.adminColor, backgroundColor: Colors.adminColor + '08' },
  typeLabel: { fontSize: Typography.fontSize.xs, fontWeight: '700', color: Colors.gray700, textAlign: 'center' },
  typeLabelActive: { color: Colors.adminColor },
  typeDesc: { fontSize: 9, color: Colors.gray400, textAlign: 'center' },
  targetRow: { flexDirection: 'row', gap: 8 },
  targetBtn: {
    flex: 1, backgroundColor: Colors.white, borderRadius: 12, padding: 12,
    alignItems: 'center', gap: 4, borderWidth: 2, borderColor: Colors.gray200,
  },
  targetBtnActive: { borderColor: Colors.adminColor, backgroundColor: Colors.adminColor + '08' },
  targetLabel: { fontSize: Typography.fontSize.xs, fontWeight: '600', color: Colors.gray600, textAlign: 'center' },
  targetLabelActive: { color: Colors.adminColor },
  previewCard: { backgroundColor: Colors.white, borderRadius: 14, padding: Spacing.base, ...Shadows.sm },
  previewLabel: { fontSize: Typography.fontSize.xs, fontWeight: '700', color: Colors.gray400, letterSpacing: 1, marginBottom: 8 },
  previewNotif: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: Colors.gray50, borderRadius: 10, padding: 12 },
  previewTitle: { fontSize: Typography.fontSize.sm, fontWeight: '700', color: Colors.gray900 },
  previewBody: { fontSize: Typography.fontSize.xs, color: Colors.gray600, marginTop: 2 },
});

export default NotificationControlScreen;
