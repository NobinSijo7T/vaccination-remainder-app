// ──────────────────────────────────────────────────────────────
// Hospital Approval Screen (Admin)
// ──────────────────────────────────────────────────────────────
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LoadingScreen from '../../components/common/LoadingScreen';
import { adminService } from '../../services/adminService';
import { hospitalService } from '../../services/hospitalService';
import { Colors, Spacing, Typography, Shadows } from '../../theme';
import { Hospital } from '../../types';

const HospitalApprovalScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  const { hospitalId } = route.params as { hospitalId: string };

  const [hospital, setHospital] = useState<Hospital | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectInput, setShowRejectInput] = useState(false);

  useEffect(() => {
    hospitalService.getHospital(hospitalId)
      .then(res => {
        setHospital(res);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [hospitalId]);

  const handleApprove = async () => {
    if (!hospital) return;
    Alert.alert('Approve Hospital', `Approve "${hospital.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Approve',
        onPress: async () => {
          setSubmitting(true);
          try {
            await adminService.approveHospital(hospital.id, true);
            Alert.alert('Approved', `${hospital.name} has been approved.`, [{ text: 'OK', onPress: nav.goBack }]);
          } catch (e: any) {
            Alert.alert('Error', 'Could not approve hospital.');
          } finally {
            setSubmitting(false);
          }
        },
      },
    ]);
  };

  const handleReject = async () => {
    if (!hospital) return;
    if (!rejectReason.trim()) {
      Alert.alert('Reason Required', 'Please enter a reason for rejection.');
      return;
    }
    setSubmitting(true);
    try {
      await adminService.approveHospital(hospital.id, false);
      Alert.alert('Rejected', `${hospital.name} has been rejected.`, [{ text: 'OK', onPress: nav.goBack }]);
    } catch (e: any) {
      Alert.alert('Error', 'Could not reject hospital.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingScreen message="Loading hospital…" />;
  if (!hospital) return <SafeAreaView style={styles.safe}><Text style={{ margin: 20 }}>Hospital not found.</Text></SafeAreaView>;

  const statusColor = hospital.approval_status === 'approved'
    ? Colors.secondary
    : hospital.approval_status === 'rejected'
      ? Colors.error
      : Colors.warning;

  const InfoRow = ({ icon, label, value }: { icon: any; label: string; value?: string | null }) => (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <Ionicons name={icon} size={16} color={Colors.adminColor} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value ?? '—'}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={[styles.hero, { backgroundColor: Colors.adminColor }]}>
        <TouchableOpacity onPress={nav.goBack} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.white} />
        </TouchableOpacity>
        <View style={styles.heroContent}>
          <View style={styles.hospitalIcon}>
            <Ionicons name="business" size={36} color={Colors.adminColor} />
          </View>
          <Text style={styles.heroName}>{hospital.name}</Text>
          <Text style={styles.heroType}>{hospital.hospital_type?.replace('_', ' ').toUpperCase() ?? 'HOSPITAL'}</Text>
          <View style={[styles.statusBadge, { backgroundColor: statusColor + '30' }]}>
            <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
            <Text style={[styles.statusText, { color: statusColor }]}>{hospital.approval_status?.toUpperCase()}</Text>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        {/* Details */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Hospital Information</Text>
          <InfoRow icon="location-outline" label="Address" value={hospital.address} />
          <InfoRow icon="map-outline" label="City / State" value={[hospital.city, hospital.state].filter(Boolean).join(', ')} />
          <InfoRow icon="call-outline" label="Phone" value={hospital.contact_phone} />
          <InfoRow icon="mail-outline" label="Email" value={hospital.contact_email} />
          <InfoRow icon="globe-outline" label="Website" value={hospital.website} />
          <InfoRow icon="document-text-outline" label="Registration No." value={hospital.registration_number} />
          <InfoRow icon="calendar-outline" label="Application Date" value={hospital.created_at ? new Date(hospital.created_at).toLocaleDateString() : '—'} />
        </View>

        {/* About */}
        {hospital.description ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>About</Text>
            <Text style={styles.aboutText}>{hospital.description}</Text>
          </View>
        ) : null}

        {/* Reject reason input */}
        {showRejectInput && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Reason for Rejection</Text>
            <TextInput
              style={styles.reasonInput}
              placeholder="Enter reason for rejection…"
              placeholderTextColor={Colors.gray400}
              multiline
              numberOfLines={3}
              value={rejectReason}
              onChangeText={setRejectReason}
            />
          </View>
        )}

        {/* Action buttons (only show if still pending) */}
        {hospital.approval_status === 'pending' && (
          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={[styles.actionBtn, styles.rejectBtn]}
              onPress={() => {
                if (!showRejectInput) { setShowRejectInput(true); return; }
                handleReject();
              }}
              disabled={submitting}
            >
              <Ionicons name="close-circle-outline" size={20} color={Colors.error} />
              <Text style={[styles.actionBtnText, { color: Colors.error }]}>
                {showRejectInput ? 'Confirm Reject' : 'Reject'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.actionBtn, styles.approveBtn]} onPress={handleApprove} disabled={submitting}>
              <Ionicons name="checkmark-circle-outline" size={20} color={Colors.white} />
              <Text style={[styles.actionBtnText, { color: Colors.white }]}>Approve</Text>
            </TouchableOpacity>
          </View>
        )}

        {hospital.approval_status !== 'pending' && (
          <View style={[styles.resolvedBanner, { backgroundColor: statusColor + '15', borderColor: statusColor }]}>
            <Ionicons name={hospital.approval_status === 'approved' ? 'checkmark-circle' : 'close-circle'} size={22} color={statusColor} />
            <Text style={[styles.resolvedText, { color: statusColor }]}>
              This hospital has been {hospital.approval_status}.
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  hero: { paddingBottom: 28 },
  backBtn: { position: 'absolute', top: 14, left: 14, zIndex: 10, padding: 6 },
  heroContent: { alignItems: 'center', paddingTop: 52, gap: 8 },
  hospitalIcon: { width: 72, height: 72, borderRadius: 36, backgroundColor: Colors.white, alignItems: 'center', justifyContent: 'center' },
  heroName: { color: Colors.white, fontSize: Typography.fontSize.xl, fontWeight: '800', textAlign: 'center', paddingHorizontal: 24 },
  heroType: { color: 'rgba(255,255,255,0.75)', fontSize: Typography.fontSize.xs, fontWeight: '600' },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 5, borderRadius: 20 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontWeight: '700', fontSize: Typography.fontSize.xs },
  body: { padding: Spacing.base, gap: 14, paddingBottom: Spacing.xl },
  card: { backgroundColor: Colors.white, borderRadius: 16, padding: Spacing.base, ...Shadows.sm },
  cardTitle: { fontSize: Typography.fontSize.base, fontWeight: '700', color: Colors.gray800, marginBottom: 12 },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.gray50 },
  infoIcon: { width: 32, height: 32, borderRadius: 8, backgroundColor: Colors.adminColor + '15', alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  infoLabel: { fontSize: Typography.fontSize.xs, color: Colors.gray400 },
  infoValue: { fontSize: Typography.fontSize.sm, color: Colors.gray800, fontWeight: '600', flexWrap: 'wrap' },
  aboutText: { fontSize: Typography.fontSize.sm, color: Colors.gray600, lineHeight: 20 },
  reasonInput: { borderWidth: 1, borderColor: Colors.gray200, borderRadius: 10, padding: 12, fontSize: Typography.fontSize.sm, color: Colors.gray800, minHeight: 80, textAlignVertical: 'top' },
  actionsRow: { flexDirection: 'row', gap: 12 },
  actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: 14 },
  rejectBtn: { borderWidth: 2, borderColor: Colors.error, backgroundColor: Colors.white },
  approveBtn: { backgroundColor: Colors.secondary },
  actionBtnText: { fontSize: Typography.fontSize.base, fontWeight: '700' },
  resolvedBanner: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 16, borderRadius: 14, borderWidth: 1 },
  resolvedText: { fontSize: Typography.fontSize.sm, fontWeight: '700' },
});

export default HospitalApprovalScreen;
