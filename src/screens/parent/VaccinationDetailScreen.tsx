// ──────────────────────────────────────────────────────────────
// Vaccination Detail Screen
// ──────────────────────────────────────────────────────────────
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import * as Sharing from 'expo-sharing';
import React, { useEffect, useState } from 'react';
import {
  Alert, Image, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../../components/common/AppButton';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingScreen from '../../components/common/LoadingScreen';
import { useChildrenStore } from '../../store/childrenStore';
import { Colors, Spacing, Typography, Shadows } from '../../theme';
import { ChildVaccination } from '../../types';
import { formatDate } from '../../utils';
import { vaccinationService } from '../../services/vaccinationService';

const VaccinationDetailScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  const { childVaccinationId } = route.params as { childVaccinationId: string };

  const { vaccinations, markVaccinationCompleted } = useChildrenStore();
  const [record, setRecord] = useState<ChildVaccination | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    // find record across all children
    for (const list of Object.values(vaccinations)) {
      const found = list.find(v => v.id === childVaccinationId);
      if (found) { setRecord(found); break; }
    }
  }, [vaccinations, childVaccinationId]);

  const handleMarkComplete = async () => {
    Alert.alert('Mark as Completed?', 'Confirm that this vaccine was administered today.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Confirm', onPress: async () => {
          if (!record) return;
          setLoading(true);
          try {
            await markVaccinationCompleted(record.id, { administered_date: new Date().toISOString().split('T')[0] });
            Alert.alert('Success', 'Vaccination marked as completed!');
            nav.goBack();
          } catch (e: any) {
            Alert.alert('Error', e.message);
          } finally { setLoading(false); }
        },
      },
    ]);
  };

  const handleUploadCertificate = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow access to your photo library.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.8 });
    if (result.canceled || !result.assets[0]) return;
    if (!record) return;
    setUploading(true);
    try {
      const asset = result.assets[0];
      await vaccinationService.uploadCertificate(record.id, asset.uri);
      Alert.alert('Uploaded!', 'Certificate saved successfully.');
    } catch (e: any) {
      Alert.alert('Upload failed', e.message);
    } finally { setUploading(false); }
  };

  const handleViewCertificate = async () => {
    if (record?.certificate_url) {
      const supported = await Linking.canOpenURL(record.certificate_url);
      if (supported) Linking.openURL(record.certificate_url);
    }
  };

  if (!record) return <LoadingScreen message="Loading vaccine details…" />;

  const v = record.vaccine;
  const color = v?.color ?? Colors.primary;

  const InfoRow = ({ label, value }: { label: string; value?: string }) => (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value ?? '—'}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      {/* Custom header */}
      <View style={[styles.heroHeader, { backgroundColor: color }]}>
        <TouchableOpacity onPress={nav.goBack} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.white} />
        </TouchableOpacity>
        <View style={styles.heroContent}>
          <View style={styles.heroIcon}>
            <Ionicons name="medical" size={36} color={color} />
          </View>
          <Text style={styles.heroName}>{v?.name}</Text>
          <Text style={styles.heroFullName}>{v?.full_name}</Text>
          <View style={{ marginTop: 8 }}>
            <StatusBadge status={record.status} size="md" />
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        {/* Disease prevented */}
        {v?.diseases_prevented?.length ? (
          <View style={[styles.card, { borderLeftColor: color }]}>
            <Text style={styles.cardTitle}>🛡 Diseases Prevented</Text>
            <Text style={styles.cardBody}>{v.diseases_prevented.join(', ')}</Text>
          </View>
        ) : null}

        {/* Schedule info */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>📅 Schedule Details</Text>
          <InfoRow label="Due Date" value={formatDate(record.due_date)} />
          {record.administered_date && (
            <InfoRow label="Given On" value={formatDate(record.administered_date)} />
          )}
          {v?.recommended_age_weeks != null && (
            <InfoRow label="Recommended Age" value={`${v.recommended_age_weeks} weeks`} />
          )}
        </View>

        {/* Hospital & doctor */}
        {(record.hospital_id || record.doctor_name) && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>🏥 Administration</Text>
            {record.doctor_name && <InfoRow label="Doctor / Staff" value={record.doctor_name} />}
            {record.batch_number && <InfoRow label="Batch Number" value={record.batch_number} />}
            {record.notes && <InfoRow label="Notes" value={record.notes} />}
          </View>
        )}

        {/* Notes */}
        {v?.description && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>ℹ️ About this Vaccine</Text>
            <Text style={styles.cardBody}>{v.description}</Text>
          </View>
        )}

        {/* Certificate */}
        {record.certificate_url && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>📄 Certificate</Text>
            <TouchableOpacity style={styles.certRow} onPress={handleViewCertificate}>
              <Ionicons name="document-text-outline" size={24} color={Colors.primary} />
              <Text style={styles.certText}>View Certificate</Text>
              <Ionicons name="open-outline" size={18} color={Colors.primary} />
            </TouchableOpacity>
          </View>
        )}

        {/* Actions */}
        <View style={styles.actionBox}>
          {record.status === 'pending' && (
            <AppButton
              title="✅  Mark as Completed"
              onPress={handleMarkComplete}
              loading={loading}
              style={{ marginBottom: Spacing.sm }}
            />
          )}
          {record.status === 'completed' && !record.certificate_url && (
            <AppButton
              title="📎  Upload Certificate"
              onPress={handleUploadCertificate}
              loading={uploading}
              variant="outline"
            />
          )}
          {record.status === 'pending' && (
            <AppButton
              title="📎  Add Record Manually"
              onPress={() => nav.navigate('AddVaccinationRecord', { childId: record.child_id, vaccinationId: record.id })}
              variant="outline"
            />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  heroHeader: { paddingBottom: 24 },
  backBtn: { position: 'absolute', top: 14, left: 14, zIndex: 10, padding: 6 },
  heroContent: { alignItems: 'center', paddingTop: 48 },
  heroIcon: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: Colors.white, alignItems: 'center', justifyContent: 'center',
    ...Shadows.md,
  },
  heroName: { color: Colors.white, fontSize: Typography.fontSize['2xl'], fontWeight: '800', marginTop: 12, textAlign: 'center', paddingHorizontal: Spacing.lg },
  heroFullName: { color: 'rgba(255,255,255,0.8)', fontSize: Typography.fontSize.sm, marginTop: 4, textAlign: 'center', paddingHorizontal: Spacing.lg },
  body: { padding: Spacing.base, gap: 12 },
  card: {
    backgroundColor: Colors.white, borderRadius: 16, padding: Spacing.base,
    borderLeftWidth: 4, borderLeftColor: 'transparent', ...Shadows.sm,
  },
  cardTitle: { fontSize: Typography.fontSize.base, fontWeight: '700', color: Colors.gray800, marginBottom: 10 },
  cardBody: { fontSize: Typography.fontSize.sm, color: Colors.gray600, lineHeight: 20 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: Colors.gray50 },
  infoLabel: { color: Colors.gray500, fontSize: Typography.fontSize.sm, fontWeight: '500' },
  infoValue: { color: Colors.gray800, fontSize: Typography.fontSize.sm, fontWeight: '600', textAlign: 'right', flex: 1, paddingLeft: Spacing.base },
  certRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  certText: { flex: 1, color: Colors.primary, fontWeight: '600' },
  actionBox: { marginTop: 4, gap: 8 },
});

export default VaccinationDetailScreen;
