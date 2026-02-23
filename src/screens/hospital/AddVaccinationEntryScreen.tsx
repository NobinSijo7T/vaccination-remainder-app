// ──────────────────────────────────────────────────────────────
// Add Vaccination Entry Screen (Hospital staff records vaccination)
// ──────────────────────────────────────────────────────────────
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import {
  Alert, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../../components/common/AppButton';
import AppInput from '../../components/common/AppInput';
import { vaccinationService } from '../../services/vaccinationService';
import { hospitalService } from '../../services/hospitalService';
import { useAuthStore } from '../../store/authStore';
import { Colors, Spacing, Typography, Shadows } from '../../theme';
import { Vaccine } from '../../types';
import { formatDate } from '../../utils';

const AddVaccinationEntryScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  const { recordId, childId } = (route.params ?? {}) as { recordId?: string; childId?: string };
  const { user } = useAuthStore();

  const [adminDate, setAdminDate] = useState(new Date());
  const [showDate, setShowDate] = useState(false);
  const [administeredBy, setAdministeredBy] = useState(user?.name ?? '');
  const [batchNumber, setBatchNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedVaccine, setSelectedVaccine] = useState<Vaccine | null>(null);
  const [vaccines, setVaccines] = useState<Vaccine[]>([]);
  const [hospitalId, setHospitalId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    vaccinationService.getVaccines().then(res => setVaccines(res)).catch(e => console.error(e));
    if (user) {
      hospitalService.getHospitalByUserId(user.id).then(h => {
        if (h) setHospitalId(h.id);
      }).catch(e => console.error(e));
    }
  }, [user]);

  const handleSave = async () => {
    if (!administeredBy.trim()) { Alert.alert('Required', 'Please enter your name.'); return; }
    if (!recordId && !selectedVaccine) { Alert.alert('Required', 'Please select a vaccine.'); return; }
    setLoading(true);
    try {
      if (recordId) {
        await vaccinationService.hospitalUpdateVaccination(recordId, {
          administered_date: adminDate.toISOString().split('T')[0],
          doctor_name: administeredBy.trim(),
          batch_number: batchNumber.trim() || undefined,
          notes: notes.trim() || undefined,
          status: 'completed',
          ...(hospitalId ? { hospital_id: hospitalId } : {}),
        });
      }
      Alert.alert('Saved!', 'Vaccination entry recorded.', [{ text: 'OK', onPress: () => nav.goBack() }]);
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally { setLoading(false); }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={nav.goBack} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.gray700} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Record Vaccination</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">

        {/* Vaccine selector (only when no pre-selected record) */}
        {!recordId && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Select Vaccine *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 4 }}>
              {vaccines.map(v => (
                <TouchableOpacity
                  key={v.id}
                  style={[styles.vaccineChip, selectedVaccine?.id === v.id && styles.vaccineChipActive, { borderColor: v.color }]}
                  onPress={() => setSelectedVaccine(v)}
                >
                  <Text style={[styles.vaccineChipText, selectedVaccine?.id === v.id && { color: v.color }]}>{v.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Date */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Date Administered *</Text>
          <TouchableOpacity style={styles.dateBox} onPress={() => setShowDate(true)}>
            <Ionicons name="calendar-outline" size={20} color={Colors.hospitalColor} />
            <Text style={styles.dateText}>{formatDate(adminDate.toISOString())}</Text>
            <Ionicons name="chevron-down" size={16} color={Colors.gray400} />
          </TouchableOpacity>
          {showDate && (
            <DateTimePicker
              value={adminDate}
              mode="date"
              maximumDate={new Date()}
              onChange={(_, d) => { setShowDate(Platform.OS === 'ios'); if (d) setAdminDate(d); }}
            />
          )}
        </View>

        <AppInput
          label="Administered By *"
          placeholder="Name of doctor / nurse"
          value={administeredBy}
          onChangeText={setAdministeredBy}
          leftIcon="person-outline"
        />

        <AppInput
          label="Batch Number"
          placeholder="From vaccine vial"
          value={batchNumber}
          onChangeText={setBatchNumber}
          leftIcon="barcode-outline"
        />

        <AppInput
          label="Clinical Notes"
          placeholder="Reactions, observations, follow-up required…"
          value={notes}
          onChangeText={setNotes}
          multiline
          numberOfLines={3}
        />

        <AppButton
          title="💾  Save Vaccination Entry"
          onPress={handleSave}
          loading={loading}
          style={{ marginTop: Spacing.sm }}
        />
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
  body: { padding: Spacing.base, gap: 14 },
  section: { gap: 4 },
  sectionLabel: { fontSize: Typography.fontSize.sm, fontWeight: '600', color: Colors.gray700 },
  vaccineChip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, marginRight: 8,
    borderWidth: 2, borderColor: Colors.gray200, backgroundColor: Colors.white,
  },
  vaccineChipActive: { backgroundColor: '#F0F9FF' },
  vaccineChipText: { fontSize: Typography.fontSize.sm, fontWeight: '700', color: Colors.gray600 },
  dateBox: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    borderWidth: 1.5, borderColor: Colors.gray200, borderRadius: 12,
    paddingHorizontal: Spacing.base, paddingVertical: 14, backgroundColor: Colors.white,
  },
  dateText: { flex: 1, color: Colors.gray800, fontSize: Typography.fontSize.base, fontWeight: '600' },
});

export default AddVaccinationEntryScreen;
