// ──────────────────────────────────────────────────────────────
// Edit Child Screen
// ──────────────────────────────────────────────────────────────
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import React, { useEffect, useState } from 'react';
import {
  Alert, Image, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../../components/common/AppButton';
import AppInput from '../../components/common/AppInput';
import { useChildrenStore } from '../../store/childrenStore';
import { Colors, Spacing, Typography, Shadows } from '../../theme';
import { BLOOD_GROUPS } from '../../constants';
import { formatDate } from '../../utils';

const GENDERS = [
  { value: 'male', label: '👦 Male' },
  { value: 'female', label: '👧 Female' },
  { value: 'other', label: '🧒 Other' },
];

const EditChildScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  const { childId } = route.params as { childId: string };

  const { children, updateChild } = useChildrenStore();
  const child = children.find(c => c.id === childId);

  const [name, setName] = useState('');
  const [dob, setDob] = useState(new Date());
  const [showDob, setShowDob] = useState(false);
  const [gender, setGender] = useState<'male' | 'female' | 'other'>('male');
  const [bloodGroup, setBloodGroup] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (child) {
      setName(child.name);
      setDob(new Date(child.dob));
      setGender(child.gender as any);
      setBloodGroup(child.blood_group ?? '');
    }
  }, [child]);

  const pickPhoto = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') return;
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, aspect: [1, 1], quality: 0.7 });
    if (!res.canceled && res.assets[0]) setPhotoUri(res.assets[0].uri);
  };

  const handleSave = async () => {
    if (!name.trim()) { Alert.alert('Required', 'Please enter the child\'s name.'); return; }
    setLoading(true);
    try {
      await updateChild(childId, {
        name: name.trim(),
        dob: dob.toISOString().split('T')[0],
        gender,
        blood_group: bloodGroup || undefined,
        photo_url: photoUri ?? undefined,
      });
      Alert.alert('Saved!', 'Child profile updated.', [{ text: 'OK', onPress: () => nav.goBack() }]);
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally { setLoading(false); }
  };

  if (!child) return null;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={nav.goBack} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.gray700} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Edit Child Profile</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">

        {/* Photo */}
        <TouchableOpacity style={styles.photoPicker} onPress={pickPhoto}>
          {photoUri || child.photo_url ? (
            <Image source={{ uri: photoUri ?? child.photo_url! }} style={styles.photoImage} />
          ) : (
            <View style={styles.photoPlaceholder}>
              <Ionicons name="camera" size={32} color={Colors.gray400} />
              <Text style={styles.photoLabel}>Change Photo</Text>
            </View>
          )}
          <View style={styles.photoEditBadge}>
            <Ionicons name="pencil" size={12} color={Colors.white} />
          </View>
        </TouchableOpacity>

        <AppInput label="Child's Name *" placeholder="Full name" value={name} onChangeText={setName} leftIcon="person-outline" />

        {/* DOB */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Date of Birth</Text>
          <TouchableOpacity style={styles.dateBox} onPress={() => setShowDob(true)}>
            <Ionicons name="calendar-outline" size={20} color={Colors.primary} />
            <Text style={styles.dateText}>{formatDate(dob.toISOString())}</Text>
            <Text style={styles.dateNote}>(Age affects vaccination schedule)</Text>
            <Ionicons name="chevron-down" size={16} color={Colors.gray400} />
          </TouchableOpacity>
          <Text style={styles.warningText}>⚠️ Changing the DOB will update the vaccination schedule.</Text>
          {showDob && (
            <DateTimePicker
              value={dob}
              mode="date"
              maximumDate={new Date()}
              onChange={(_, d) => { setShowDob(Platform.OS === 'ios'); if (d) setDob(d); }}
            />
          )}
        </View>

        {/* Gender */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Gender</Text>
          <View style={styles.genderRow}>
            {GENDERS.map(g => (
              <TouchableOpacity
                key={g.value}
                style={[styles.genderBtn, gender === g.value && styles.genderBtnActive]}
                onPress={() => setGender(g.value as any)}
              >
                <Text style={[styles.genderText, gender === g.value && styles.genderTextActive]}>{g.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Blood Group */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Blood Group (Optional)</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 4 }}>
            {BLOOD_GROUPS.map(bg => (
              <TouchableOpacity
                key={bg}
                style={[styles.bgChip, bloodGroup === bg && styles.bgChipActive]}
                onPress={() => setBloodGroup(bg === bloodGroup ? '' : bg)}
              >
                <Text style={[styles.bgText, bloodGroup === bg && styles.bgTextActive]}>{bg}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <AppButton title="💾  Save Changes" onPress={handleSave} loading={loading} style={{ marginTop: Spacing.base }} />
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
  body: { padding: Spacing.base, gap: 16 },
  photoPicker: { alignSelf: 'center', marginVertical: Spacing.sm, position: 'relative' },
  photoImage: { width: 100, height: 100, borderRadius: 50, ...Shadows.md },
  photoPlaceholder: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: Colors.gray100, alignItems: 'center', justifyContent: 'center', gap: 4,
    borderWidth: 2, borderColor: Colors.gray200, borderStyle: 'dashed',
  },
  photoLabel: { fontSize: Typography.fontSize.xs, color: Colors.gray500 },
  photoEditBadge: {
    position: 'absolute', bottom: 2, right: 2,
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: Colors.white,
  },
  section: { gap: 6 },
  sectionLabel: { fontSize: Typography.fontSize.sm, fontWeight: '600', color: Colors.gray700 },
  dateBox: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    borderWidth: 1.5, borderColor: Colors.gray200, borderRadius: 12,
    paddingHorizontal: Spacing.base, paddingVertical: 14, backgroundColor: Colors.white,
  },
  dateText: { color: Colors.gray800, fontSize: Typography.fontSize.base, fontWeight: '600' },
  dateNote: { flex: 1, fontSize: Typography.fontSize.xs, color: Colors.gray400 },
  warningText: { fontSize: Typography.fontSize.xs, color: Colors.warning, fontStyle: 'italic' },
  genderRow: { flexDirection: 'row', gap: 8 },
  genderBtn: {
    flex: 1, paddingVertical: 12, borderRadius: 12,
    borderWidth: 1.5, borderColor: Colors.gray200, alignItems: 'center',
    backgroundColor: Colors.white,
  },
  genderBtnActive: { borderColor: Colors.primary, backgroundColor: Colors.primaryLight },
  genderText: { fontSize: Typography.fontSize.sm, fontWeight: '600', color: Colors.gray600 },
  genderTextActive: { color: Colors.primaryDark },
  bgChip: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10, marginRight: 6,
    borderWidth: 1.5, borderColor: Colors.gray200, backgroundColor: Colors.white,
  },
  bgChipActive: { borderColor: Colors.error, backgroundColor: '#FEF2F2' },
  bgText: { fontWeight: '700', color: Colors.gray600, fontSize: Typography.fontSize.sm },
  bgTextActive: { color: Colors.error },
});

export default EditChildScreen;
