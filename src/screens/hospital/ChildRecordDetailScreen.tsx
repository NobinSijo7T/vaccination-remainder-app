// ──────────────────────────────────────────────────────────────
// Child Record Detail Screen (Hospital view)
// ──────────────────────────────────────────────────────────────
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import {
  Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../../components/common/AppButton';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingScreen from '../../components/common/LoadingScreen';
import { hospitalService } from '../../services/hospitalService';
import { vaccinationService } from '../../services/vaccinationService';
import { useAuthStore } from '../../store/authStore';
import { Colors, Spacing, Typography, Shadows } from '../../theme';
import { ChildVaccination } from '../../types';
import { formatDate } from '../../utils';

const ChildRecordDetailScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  const { recordId } = route.params as { recordId: string };
  const { user } = useAuthStore();
  const [record, setRecord] = useState<ChildVaccination | null>(null);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(false);

  useEffect(() => {
    hospitalService.getHospitalByUserId(user!.id).then(async hRes => {
      if (hRes) {
        const rRes = await hospitalService.getHospitalVaccinationRecords(hRes.id);
        const found = rRes.find(r => r.id === recordId) ?? null;
        setRecord(found);
      }
      setLoading(false);
    });
  }, [recordId]);

  const markCompleted = async () => {
    if (!record) return;
    Alert.alert('Mark as Given?', 'Confirm this vaccination was administered today.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Confirm', onPress: async () => {
          setMarking(true);
          try {
            await vaccinationService.hospitalUpdateVaccination(record.id, {
              administered_date: new Date().toISOString().split('T')[0],
              doctor_name: user?.full_name ?? undefined,
              status: 'completed'
            });
            setRecord(r => r ? { ...r, status: 'completed', administered_date: new Date().toISOString().split('T')[0] } : r);
            Alert.alert('Done!', 'Vaccination marked as given.');
          } catch (e: any) { Alert.alert('Error', e.message); }
          finally { setMarking(false); }
        },
      },
    ]);
  };

  if (loading) return <LoadingScreen message="Loading record…" />;
  if (!record) return (
    <SafeAreaView style={styles.safe}>
      <Text style={{ margin: 20, color: Colors.gray500 }}>Record not found.</Text>
    </SafeAreaView>
  );

  const color = record.vaccine?.color ?? Colors.hospitalColor;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={[styles.hero, { backgroundColor: color }]}>
        <TouchableOpacity onPress={nav.goBack} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.white} />
        </TouchableOpacity>
        <View style={styles.heroContent}>
          <View style={styles.heroIcon}>
            <Ionicons name="medical" size={30} color={color} />
          </View>
          <Text style={styles.heroVaccine}>{record.vaccine?.name}</Text>
          <Text style={styles.heroFull}>{record.vaccine?.full_name}</Text>
          <Text style={styles.heroChild}>Child: {(record as any).child?.name ?? 'Unknown'}</Text>
          <View style={{ marginTop: 8 }}><StatusBadge status={record.status} size="md" /></View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Vaccination Details</Text>
          {[
            { label: 'Due Date', value: formatDate(record.due_date) },
            record.administered_date ? { label: 'Administered', value: formatDate(record.administered_date) } : null,
            record.administered_by ? { label: 'By', value: record.administered_by } : null,
            record.batch_number ? { label: 'Batch No.', value: record.batch_number } : null,
            record.notes ? { label: 'Notes', value: record.notes } : null,
          ].filter(Boolean).map((item: any, i) => (
            <View key={i} style={styles.infoRow}>
              <Text style={styles.infoLabel}>{item.label}</Text>
              <Text style={styles.infoValue}>{item.value}</Text>
            </View>
          ))}
        </View>

        {record.vaccine?.diseases_prevented && record.vaccine.diseases_prevented.length > 0 && (
          <View style={[styles.card, { borderLeftColor: color }]}>
            <Text style={styles.cardTitle}>🛡 Diseases Prevented</Text>
            <Text style={styles.descText}>{record.vaccine.diseases_prevented.join(', ')}</Text>
          </View>
        )}

        {record.status !== 'completed' && (
          <View style={{ gap: 8 }}>
            <AppButton
              title="✅  Mark as Given Today"
              onPress={markCompleted}
              loading={marking}
            />
            <AppButton
              title="📝  Add Full Record"
              onPress={() => nav.navigate('AddVaccinationEntry', { recordId: record.id, childId: (record as any).child_id })}
              variant="outline"
            />
          </View>
        )}

        {record.status === 'completed' && !record.certificate_url && (
          <AppButton
            title="📄  Generate Certificate"
            onPress={() => nav.navigate('GenerateCertificate', { recordId: record.id })}
            variant="outline"
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  hero: { paddingBottom: 24 },
  backBtn: { position: 'absolute', top: 14, left: 14, zIndex: 10, padding: 6 },
  heroContent: { alignItems: 'center', paddingTop: 50 },
  heroIcon: {
    width: 64, height: 64, borderRadius: 32, backgroundColor: Colors.white,
    alignItems: 'center', justifyContent: 'center', ...Shadows.md,
  },
  heroVaccine: { color: Colors.white, fontSize: Typography.fontSize.xl, fontWeight: '800', marginTop: 10, textAlign: 'center', paddingHorizontal: 20 },
  heroFull: { color: 'rgba(255,255,255,0.8)', fontSize: Typography.fontSize.sm, marginTop: 4 },
  heroChild: { color: 'rgba(255,255,255,0.9)', fontSize: Typography.fontSize.sm, fontWeight: '600', marginTop: 6 },
  body: { padding: Spacing.base, gap: 12, paddingBottom: Spacing.xl },
  card: {
    backgroundColor: Colors.white, borderRadius: 16, padding: Spacing.base,
    borderLeftWidth: 4, borderLeftColor: 'transparent', ...Shadows.sm,
  },
  cardTitle: { fontSize: Typography.fontSize.base, fontWeight: '700', color: Colors.gray800, marginBottom: 10 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.gray50 },
  infoLabel: { color: Colors.gray500, fontSize: Typography.fontSize.sm, fontWeight: '500' },
  infoValue: { color: Colors.gray800, fontSize: Typography.fontSize.sm, fontWeight: '600' },
  descText: { fontSize: Typography.fontSize.sm, color: Colors.gray600, lineHeight: 20 },
});

export default ChildRecordDetailScreen;
