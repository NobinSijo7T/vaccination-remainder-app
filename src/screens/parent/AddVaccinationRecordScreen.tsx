// ──────────────────────────────────────────────────────────────
// Add Vaccination Record Screen (parent manually records)
// ──────────────────────────────────────────────────────────────
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert, FlatList, Modal, Platform, ScrollView, StyleSheet,
  Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../../components/common/AppButton';
import AppInput from '../../components/common/AppInput';
import { useChildrenStore } from '../../store/childrenStore';
import { Colors, Spacing, Typography, Shadows } from '../../theme';
import { formatDate } from '../../utils';
import { vaccinationService } from '../../services/vaccinationService';
import { hospitalService } from '../../services/hospitalService';
import { Hospital } from '../../types';

const AddVaccinationRecordScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  const { childId, vaccinationId } = route.params as { childId: string; vaccinationId: string };

  const { markVaccinationCompleted } = useChildrenStore();

  const [adminDate, setAdminDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [administeredBy, setAdministeredBy] = useState('');
  const [batchNumber, setBatchNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(null);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [certificateUri, setCertificateUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingHospitals, setLoadingHospitals] = useState(true);
  const [showPicker, setShowPicker] = useState(false);
  const [hospitalSearch, setHospitalSearch] = useState('');

  const filteredHospitals = useMemo(() => {
    const q = hospitalSearch.toLowerCase().trim();
    if (!q) return hospitals;
    return hospitals.filter(h =>
      h.name.toLowerCase().includes(q) ||
      h.city?.toLowerCase().includes(q) ||
      h.state?.toLowerCase().includes(q)
    );
  }, [hospitals, hospitalSearch]);

  useEffect(() => {
    hospitalService.getApprovedHospitals().then(hospitals => {
      setHospitals(hospitals);
      setLoadingHospitals(false);
    }).catch(err => {
      console.error(err);
      setLoadingHospitals(false);
    });
  }, []);

  const pickCertificate = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Permission needed'); return; }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.8 });
    if (!result.canceled && result.assets[0]) setCertificateUri(result.assets[0].uri);
  };

  const handleSave = async () => {
    if (!administeredBy.trim()) { Alert.alert('Required', 'Please enter the name of the doctor or staff.'); return; }
    setLoading(true);
    try {
      let finalCertificateUrl = undefined;
      
      if (certificateUri) {
        finalCertificateUrl = await vaccinationService.uploadCertificate(vaccinationId, certificateUri);
      }

      await markVaccinationCompleted(vaccinationId, {
        administered_date: adminDate.toISOString().split('T')[0],
        doctor_name: administeredBy.trim(),
        batch_number: batchNumber.trim() || undefined,
        hospital_id: selectedHospital?.id || undefined,
        notes: notes.trim() || undefined,
        certificate_url: finalCertificateUrl,
      });

      Alert.alert('Saved!', 'Vaccination record added successfully.', [{ text: 'OK', onPress: () => { nav.goBack(); nav.goBack(); } }]);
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
        <Text style={styles.topTitle}>Add Vaccination Record</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">

        {/* Date */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Date Administered *</Text>
          <TouchableOpacity style={styles.dateBox} onPress={() => setShowDatePicker(true)}>
            <Ionicons name="calendar-outline" size={20} color={Colors.primary} />
            <Text style={styles.dateText}>{formatDate(adminDate.toISOString())}</Text>
            <Ionicons name="chevron-down" size={16} color={Colors.gray400} />
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker
              value={adminDate}
              mode="date"
              maximumDate={new Date()}
              onChange={(_, d) => { setShowDatePicker(Platform.OS === 'ios'); if (d) setAdminDate(d); }}
            />
          )}
        </View>

        {/* Doctor / staff */}
        <AppInput
          label="Doctor / Staff Name *"
          placeholder="e.g., Dr. Ayesha Sharma"
          value={administeredBy}
          onChangeText={setAdministeredBy}
          leftIcon="person-outline"
        />

        {/* Batch number */}
        <AppInput
          label="Vaccine Batch Number"
          placeholder="Optional — check on vial"
          value={batchNumber}
          onChangeText={setBatchNumber}
          leftIcon="barcode-outline"
        />

        {/* Hospital picker */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Hospital / Clinic</Text>
          <TouchableOpacity
            style={styles.pickerTrigger}
            onPress={() => !loadingHospitals && setShowPicker(true)}
            activeOpacity={0.7}
          >
            <Ionicons name="business-outline" size={18} color={selectedHospital ? Colors.primary : Colors.gray400} />
            <Text style={[styles.pickerTriggerText, !selectedHospital && styles.pickerPlaceholder]}>
              {loadingHospitals ? 'Loading hospitals…' : selectedHospital ? selectedHospital.name : 'Select a registered hospital…'}
            </Text>
            {selectedHospital ? (
              <TouchableOpacity onPress={() => setSelectedHospital(null)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Ionicons name="close-circle" size={18} color={Colors.gray400} />
              </TouchableOpacity>
            ) : (
              <Ionicons name="chevron-down" size={16} color={Colors.gray400} />
            )}
          </TouchableOpacity>
          {selectedHospital && (
            <View style={styles.selectedHospitalCard}>
              <View style={styles.selectedHospitalIcon}>
                <Ionicons name="business" size={20} color={Colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.selectedHospitalName}>{selectedHospital.name}</Text>
                <Text style={styles.selectedHospitalSub}>
                  {[selectedHospital.city, selectedHospital.state].filter(Boolean).join(', ')}
                  {selectedHospital.hospital_type ? `  •  ${selectedHospital.hospital_type.replace('_', ' ')}` : ''}
                </Text>
              </View>
              <Ionicons name="checkmark-circle" size={20} color={Colors.success} />
            </View>
          )}
        </View>

        {/* Hospital Picker Modal */}
        <Modal visible={showPicker} animationType="slide" transparent onRequestClose={() => setShowPicker(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalSheet}>
              {/* Modal header */}
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Select Hospital</Text>
                <TouchableOpacity onPress={() => setShowPicker(false)} style={styles.modalClose}>
                  <Ionicons name="close" size={22} color={Colors.gray700} />
                </TouchableOpacity>
              </View>

              {/* Search */}
              <View style={styles.modalSearch}>
                <Ionicons name="search-outline" size={16} color={Colors.gray400} />
                <TextInput
                  style={styles.modalSearchInput}
                  placeholder="Search by name, city, state…"
                  placeholderTextColor={Colors.gray400}
                  value={hospitalSearch}
                  onChangeText={setHospitalSearch}
                  autoFocus
                />
                {hospitalSearch.length > 0 && (
                  <TouchableOpacity onPress={() => setHospitalSearch('')}>
                    <Ionicons name="close-circle" size={16} color={Colors.gray400} />
                  </TouchableOpacity>
                )}
              </View>

              {/* None/Private option */}
              <TouchableOpacity
                style={[styles.hospitalRow, !selectedHospital && styles.hospitalRowActive]}
                onPress={() => { setSelectedHospital(null); setShowPicker(false); setHospitalSearch(''); }}
              >
                <View style={[styles.hospitalRowIcon, { backgroundColor: Colors.gray100 }]}>
                  <Ionicons name="storefront-outline" size={18} color={Colors.gray500} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.hospitalRowName}>None / Private Clinic</Text>
                  <Text style={styles.hospitalRowSub}>Not a registered hospital</Text>
                </View>
                {!selectedHospital && <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />}
              </TouchableOpacity>

              <View style={styles.divider} />

              {/* Hospital list */}
              <FlatList
                data={filteredHospitals}
                keyExtractor={h => h.id}
                contentContainerStyle={{ paddingBottom: 20 }}
                ListEmptyComponent={
                  <View style={styles.emptyList}>
                    <Ionicons name="search-outline" size={32} color={Colors.gray300} />
                    <Text style={styles.emptyListText}>No hospitals found</Text>
                  </View>
                }
                renderItem={({ item: h }) => {
                  const isSelected = selectedHospital?.id === h.id;
                  return (
                    <TouchableOpacity
                      style={[styles.hospitalRow, isSelected && styles.hospitalRowActive]}
                      onPress={() => { setSelectedHospital(h); setShowPicker(false); setHospitalSearch(''); }}
                    >
                      <View style={[styles.hospitalRowIcon, { backgroundColor: Colors.primary + '15' }]}>
                        <Ionicons name="business" size={18} color={Colors.primary} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.hospitalRowName, isSelected && { color: Colors.primary }]}>{h.name}</Text>
                        <Text style={styles.hospitalRowSub}>
                          {[h.city, h.state].filter(Boolean).join(', ')}
                          {h.hospital_type ? `  •  ${h.hospital_type.replace('_', ' ')}` : ''}
                        </Text>
                        {h.timings ? <Text style={styles.hospitalRowTimings}>🕐 {h.timings}</Text> : null}
                      </View>
                      {isSelected
                        ? <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />
                        : <Ionicons name="chevron-forward" size={16} color={Colors.gray300} />
                      }
                    </TouchableOpacity>
                  );
                }}
              />
            </View>
          </View>
        </Modal>

        {/* Notes */}
        <AppInput
          label="Notes"
          placeholder="Reactions, observations, follow-ups…"
          value={notes}
          onChangeText={setNotes}
          multiline
          numberOfLines={3}
        />

        {/* Certificate */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Upload Certificate / Proof</Text>
          <TouchableOpacity style={styles.uploadBox} onPress={pickCertificate}>
            {certificateUri ? (
              <Text style={styles.uploadedText}>✅ Image selected — tap to change</Text>
            ) : (
              <>
                <Ionicons name="cloud-upload-outline" size={28} color={Colors.gray400} />
                <Text style={styles.uploadText}>Tap to upload image / document</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        <AppButton title="💾  Save Record" onPress={handleSave} loading={loading} style={{ marginTop: Spacing.base }} />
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
  body: { padding: Spacing.base, gap: 12 },
  section: { gap: 6 },
  sectionLabel: { fontSize: Typography.fontSize.sm, fontWeight: '600', color: Colors.gray700 },
  dateBox: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    borderWidth: 1.5, borderColor: Colors.gray200, borderRadius: 12,
    paddingHorizontal: Spacing.base, paddingVertical: 14, backgroundColor: Colors.white,
  },
  dateText: { flex: 1, color: Colors.gray800, fontSize: Typography.fontSize.base },
  loading: { color: Colors.gray500, fontSize: Typography.fontSize.sm, paddingVertical: 8 },
  // ── Hospital picker trigger ──
  pickerTrigger: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    borderWidth: 1.5, borderColor: Colors.gray200, borderRadius: 12,
    paddingHorizontal: Spacing.base, paddingVertical: 14, backgroundColor: Colors.white,
  },
  pickerTriggerText: { flex: 1, color: Colors.gray800, fontSize: Typography.fontSize.base },
  pickerPlaceholder: { color: Colors.gray400 },
  selectedHospitalCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: Colors.primaryLight, borderRadius: 12,
    padding: 12, marginTop: 8, borderWidth: 1, borderColor: Colors.primary + '30',
  },
  selectedHospitalIcon: {
    width: 40, height: 40, borderRadius: 10,
    backgroundColor: Colors.white, alignItems: 'center', justifyContent: 'center',
    ...Shadows.sm,
  },
  selectedHospitalName: { fontSize: Typography.fontSize.sm, fontWeight: '700', color: Colors.primaryDark },
  selectedHospitalSub: { fontSize: Typography.fontSize.xs, color: Colors.gray500, marginTop: 2 },
  // ── Hospital picker modal ──
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: Colors.white, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    maxHeight: '80%', paddingBottom: Platform.OS === 'ios' ? 34 : 16,
  },
  modalHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.base, paddingTop: 20, paddingBottom: 12,
    borderBottomWidth: 1, borderBottomColor: Colors.gray100,
  },
  modalTitle: { fontSize: Typography.fontSize.lg, fontWeight: '700', color: Colors.gray900 },
  modalClose: { padding: 4 },
  modalSearch: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    margin: Spacing.base, paddingHorizontal: 12, paddingVertical: 10,
    backgroundColor: Colors.gray50, borderRadius: 12,
    borderWidth: 1, borderColor: Colors.gray200,
  },
  modalSearchInput: {
    flex: 1, fontSize: Typography.fontSize.sm, color: Colors.gray800, padding: 0,
  },
  hospitalRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: Spacing.base, paddingVertical: 12,
  },
  hospitalRowActive: { backgroundColor: Colors.primaryLight },
  hospitalRowIcon: {
    width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center',
  },
  hospitalRowName: { fontSize: Typography.fontSize.sm, fontWeight: '600', color: Colors.gray800 },
  hospitalRowSub: { fontSize: Typography.fontSize.xs, color: Colors.gray500, marginTop: 1, textTransform: 'capitalize' },
  hospitalRowTimings: { fontSize: Typography.fontSize.xs, color: Colors.gray400, marginTop: 2 },
  divider: { height: 1, backgroundColor: Colors.gray100, marginHorizontal: Spacing.base },
  emptyList: { alignItems: 'center', paddingVertical: 40, gap: 8 },
  emptyListText: { color: Colors.gray400, fontSize: Typography.fontSize.sm },
  uploadBox: {
    borderWidth: 1.5, borderColor: Colors.gray200, borderStyle: 'dashed',
    borderRadius: 12, padding: Spacing.lg, alignItems: 'center', gap: 8,
    backgroundColor: Colors.gray50,
  },
  uploadText: { color: Colors.gray500, fontSize: Typography.fontSize.sm, textAlign: 'center' },
  uploadedText: { color: Colors.success, fontWeight: '600', fontSize: Typography.fontSize.sm },
});

export default AddVaccinationRecordScreen;
