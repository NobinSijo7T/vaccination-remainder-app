// ──────────────────────────────────────────────────────────────
// Generate Certificate Screen
// ──────────────────────────────────────────────────────────────
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../../components/common/AppButton';
import LoadingScreen from '../../components/common/LoadingScreen';
import { hospitalService } from '../../services/hospitalService';
import { useAuthStore } from '../../store/authStore';
import { Colors, Spacing, Typography, Shadows } from '../../theme';
import { ChildVaccination } from '../../types';
import { formatDate } from '../../utils';

const GenerateCertificateScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  const { recordId } = route.params as { recordId: string };
  const { user } = useAuthStore();
  const [record, setRecord] = useState<ChildVaccination | null>(null);
  const [hospital, setHospital] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [sharing, setSharing] = useState(false);

  useEffect(() => {
    hospitalService.getHospitalByUserId(user!.id).then(async hRes => {
      if (hRes) {
        setHospital(hRes);
        const res = await hospitalService.getHospitalVaccinationRecords(hRes.id);
        setRecord(res.find((r: any) => r.id === recordId) ?? null);
      }
      setLoading(false);
    });
  }, [recordId]);

  const handleShare = async () => {
    if (!record || !hospital) return;
    setSharing(true);
    try {
      // Generate a simple text certificate (in production, use a PDF library)
      const certText = `
====================================
      VACCINATION CERTIFICATE
====================================

Child Name  : ${(record as any).child?.name ?? 'N/A'}
Vaccine     : ${record.vaccine?.name} (${record.vaccine?.full_name})
Disease     : ${record.vaccine?.diseases_prevented?.join(', ')}
Date Given  : ${formatDate(record.administered_date)}
Administered: ${record.administered_by ?? 'N/A'}
Batch No.   : ${record.batch_number ?? 'N/A'}

Hospital    : ${hospital.name}
Address     : ${hospital.address}, ${hospital.city}
Reg. No.    : ${hospital.registration_number ?? 'N/A'}

Generated on: ${formatDate(new Date().toISOString())}
====================================
      India National Immunization
           Programme (NIP)
====================================
`.trim();

      const filename = `certificate_${record.vaccine?.name ?? 'vaccine'}_${Date.now()}.txt`;
      const path = `${(FileSystem as any).cacheDirectory}${filename}`;
      await FileSystem.writeAsStringAsync(path, certText, { encoding: 'utf8' as any });
      await Sharing.shareAsync(path, { mimeType: 'text/plain', dialogTitle: 'Vaccination Certificate' });
    } catch (e: any) {
      Alert.alert('Error', 'Could not generate certificate: ' + e.message);
    } finally { setSharing(false); }
  };

  if (loading) return <LoadingScreen message="Loading…" />;
  if (!record) return <SafeAreaView style={styles.safe}><Text style={{ margin: 20, color: Colors.gray500 }}>Record not found.</Text></SafeAreaView>;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={nav.goBack} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.gray700} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Generate Certificate</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        {/* Certificate preview card */}
        <View style={styles.certCard}>
          {/* Header strip */}
          <View style={styles.certHeader}>
            <View style={styles.certIconRow}>
              <Ionicons name="shield-checkmark" size={28} color={Colors.hospitalColor} />
              <View>
                <Text style={styles.certTitle}>Vaccination Certificate</Text>
                <Text style={styles.certSubtitle}>India National Immunization Programme</Text>
              </View>
            </View>
          </View>

          {/* Body */}
          <View style={styles.certBody}>
            {[
              { label: 'Child Name', value: (record as any).child?.name },
              { label: 'Vaccine', value: `${record.vaccine?.name}` },
              { label: 'Full Name', value: record.vaccine?.full_name },
              { label: 'Disease Prevented', value: record.vaccine?.diseases_prevented?.join(', ') },
              { label: 'Date Administered', value: formatDate(record.administered_date) },
              { label: 'Administered By', value: record.administered_by },
              { label: 'Batch Number', value: record.batch_number },
              { label: 'Hospital', value: hospital?.name },
              { label: 'Hospital Address', value: hospital ? `${hospital.address}, ${hospital.city}` : undefined },
              { label: 'Reg. Number', value: hospital?.registration_number },
            ].filter(i => i.value).map((item, i) => (
              <View key={i} style={styles.certRow}>
                <Text style={styles.certLabel}>{item.label}</Text>
                <Text style={styles.certValue}>{item.value}</Text>
              </View>
            ))}
          </View>

          {/* Footer */}
          <View style={styles.certFooter}>
            <Text style={styles.certFooterText}>Generated: {formatDate(new Date().toISOString())}</Text>
            <Ionicons name="checkmark-circle" size={20} color={Colors.success} />
          </View>
        </View>

        <AppButton
          title="📤  Share Certificate"
          onPress={handleShare}
          loading={sharing}
          style={{ marginTop: Spacing.sm }}
        />

        <Text style={styles.note}>Certificate is generated as a text document. For official PDF certificates, please use your hospital management system.</Text>
      </ScrollView>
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
  backBtn: { padding: 6 },
  topTitle: { fontSize: Typography.fontSize.lg, fontWeight: '700', color: Colors.gray900 },
  body: { padding: Spacing.base, gap: 14, paddingBottom: Spacing.xl },
  certCard: { backgroundColor: Colors.white, borderRadius: 20, overflow: 'hidden', ...Shadows.lg },
  certHeader: { backgroundColor: Colors.hospitalColor + '15', padding: Spacing.base, borderBottomWidth: 1, borderBottomColor: Colors.hospitalColor + '30' },
  certIconRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  certTitle: { fontSize: Typography.fontSize.lg, fontWeight: '800', color: Colors.hospitalColor },
  certSubtitle: { fontSize: Typography.fontSize.xs, color: Colors.gray500 },
  certBody: { padding: Spacing.base },
  certRow: {
    flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8,
    borderBottomWidth: 1, borderBottomColor: Colors.gray50,
  },
  certLabel: { fontSize: Typography.fontSize.sm, color: Colors.gray500, fontWeight: '500', flex: 1 },
  certValue: { fontSize: Typography.fontSize.sm, color: Colors.gray900, fontWeight: '600', flex: 1.5, textAlign: 'right' },
  certFooter: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.base, paddingVertical: 12,
    backgroundColor: '#F0FDF4', borderTopWidth: 1, borderTopColor: '#BBF7D0',
  },
  certFooterText: { fontSize: Typography.fontSize.xs, color: Colors.success, fontWeight: '600' },
  note: { fontSize: Typography.fontSize.xs, color: Colors.gray400, textAlign: 'center', lineHeight: 18, fontStyle: 'italic' },
});

export default GenerateCertificateScreen;
