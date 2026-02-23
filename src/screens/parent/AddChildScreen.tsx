// ──────────────────────────────────────────────────────────────
// Add Child Screen
// ──────────────────────────────────────────────────────────────
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation } from '@react-navigation/native';
import { format } from 'date-fns';
import React, { useState } from 'react';
import {
  Alert, KeyboardAvoidingView, Platform, ScrollView,
  StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../../components/common/AppButton';
import AppInput from '../../components/common/AppInput';
import { useAuthStore } from '../../store/authStore';
import { useChildrenStore } from '../../store/childrenStore';
import { Colors, Spacing, Typography } from '../../theme';
import { BLOOD_GROUPS } from '../../constants';
import { notificationService } from '../../services/notificationService';
import { vaccinationService } from '../../services/vaccinationService';

const AddChildScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { user } = useAuthStore();
  const { addChild, fetchVaccinations } = useChildrenStore();

  const [name, setName] = useState('');
  const [dob, setDob] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [gender, setGender] = useState<'male' | 'female' | 'other'>('male');
  const [bloodGroup, setBloodGroup] = useState('Unknown');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!name.trim() || name.trim().length < 2) e.name = 'Child name is required';
    if (!dob) e.dob = 'Date of birth is required';
    else {
      const today = new Date();
      if (dob > today) e.dob = 'Date of birth cannot be in the future';
      const cutoff = new Date();
      cutoff.setFullYear(cutoff.getFullYear() - 18);
      if (dob < cutoff) e.dob = 'Child must be under 18 years old';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate() || !user || !dob) return;
    setLoading(true);
    try {
      const child = await addChild({
        parent_id: user.id,
        name: name.trim(),
        dob: format(dob, 'yyyy-MM-dd'),
        gender,
        blood_group: bloodGroup !== 'Unknown' ? bloodGroup : null,
        photo_url: null,
      });

      // Schedule reminders for upcoming vaccines
      await fetchVaccinations(child.id);
      
      Alert.alert(
        '🎉 Child Added!',
        `${child.name}'s vaccination schedule has been automatically generated based on their date of birth.`,
        [{ text: 'View Schedule', onPress: () => navigation.navigate('ChildDetail', { childId: child.id }) }]
      );
      navigation.goBack();
    } catch (err: any) {
      Alert.alert('Error', err.message ?? 'Failed to add child. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.kav}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerBox}>
            <Text style={styles.headerEmoji}>👶</Text>
            <Text style={styles.headerTitle}>Add a Child</Text>
            <Text style={styles.headerSub}>
              Enter your child's details to auto-generate their vaccination schedule.
            </Text>
          </View>

          <AppInput
            label="Child's Full Name"
            leftIcon="person-outline"
            placeholder="e.g. Arjun Sharma"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            error={errors.name}
            required
          />

          {/* Date of Birth */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Date of Birth <Text style={styles.required}>*</Text></Text>
            <TouchableOpacity
              style={[styles.dateBtn, errors.dob ? styles.dateBtnError : null]}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={dob ? styles.dateText : styles.datePlaceholder}>
                {dob ? format(dob, 'dd MMMM yyyy') : 'Select date of birth'}
              </Text>
            </TouchableOpacity>
            {errors.dob && <Text style={styles.errorText}>{errors.dob}</Text>}
          </View>

          {showDatePicker && (
            <DateTimePicker
              value={dob ?? new Date()}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              maximumDate={new Date()}
              minimumDate={new Date(new Date().setFullYear(new Date().getFullYear() - 18))}
              onChange={(_, selected) => {
                setShowDatePicker(Platform.OS === 'ios');
                if (selected) setDob(selected);
              }}
            />
          )}

          {/* Gender */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Gender <Text style={styles.required}>*</Text></Text>
            <View style={styles.genderRow}>
              {(['male', 'female', 'other'] as const).map(g => (
                <TouchableOpacity
                  key={g}
                  style={[styles.genderBtn, gender === g && styles.genderBtnSelected]}
                  onPress={() => setGender(g)}
                >
                  <Text style={styles.genderEmoji}>
                    {g === 'male' ? '👦' : g === 'female' ? '👧' : '🧒'}
                  </Text>
                  <Text style={[styles.genderText, gender === g && styles.genderTextSelected]}>
                    {g.charAt(0).toUpperCase() + g.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Blood Group */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Blood Group</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.bloodRow}>
                {BLOOD_GROUPS.map(bg => (
                  <TouchableOpacity
                    key={bg}
                    style={[styles.bloodBtn, bloodGroup === bg && styles.bloodBtnSelected]}
                    onPress={() => setBloodGroup(bg)}
                  >
                    <Text style={[styles.bloodText, bloodGroup === bg && styles.bloodTextSelected]}>{bg}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          {/* Info box */}
          <View style={styles.infoBox}>
            <Text style={styles.infoIcon}>ℹ️</Text>
            <Text style={styles.infoText}>
              The vaccination schedule will be automatically generated based on the date of birth following India's National Immunization Programme guidelines.
            </Text>
          </View>

          <AppButton
            title="Add Child & Generate Schedule"
            onPress={handleSubmit}
            loading={loading}
            size="lg"
            style={styles.btn}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  kav: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: Spacing['2xl'], paddingBottom: Spacing['3xl'] },
  headerBox: { alignItems: 'center', paddingVertical: Spacing.xl },
  headerEmoji: { fontSize: 48, marginBottom: Spacing.sm },
  headerTitle: { fontSize: Typography.fontSize['2xl'], fontWeight: '800', color: Colors.gray900 },
  headerSub: { fontSize: Typography.fontSize.sm, color: Colors.gray500, textAlign: 'center', marginTop: 6, lineHeight: 20 },
  fieldContainer: { marginBottom: Spacing.base },
  fieldLabel: { fontSize: Typography.fontSize.sm, fontWeight: '600', color: Colors.gray700, marginBottom: Spacing.xs },
  required: { color: Colors.error },
  dateBtn: {
    borderWidth: 1.5,
    borderColor: Colors.gray200,
    borderRadius: 12,
    height: 50,
    justifyContent: 'center',
    paddingHorizontal: Spacing.base,
    backgroundColor: Colors.inputBackground,
  },
  dateBtnError: { borderColor: Colors.error },
  dateText: { fontSize: Typography.fontSize.base, color: Colors.gray900 },
  datePlaceholder: { fontSize: Typography.fontSize.base, color: Colors.gray400 },
  errorText: { fontSize: Typography.fontSize.xs, color: Colors.error, marginTop: 4 },
  genderRow: { flexDirection: 'row', gap: Spacing.sm },
  genderBtn: {
    flex: 1,
    borderWidth: 2,
    borderColor: Colors.gray200,
    borderRadius: 12,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    gap: 4,
  },
  genderBtnSelected: { borderColor: Colors.primary, backgroundColor: Colors.primaryLight },
  genderEmoji: { fontSize: 24 },
  genderText: { fontSize: Typography.fontSize.sm, fontWeight: '600', color: Colors.gray600 },
  genderTextSelected: { color: Colors.primaryDark },
  bloodRow: { flexDirection: 'row', gap: Spacing.sm },
  bloodBtn: {
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: Colors.gray200,
    backgroundColor: Colors.white,
  },
  bloodBtnSelected: { borderColor: Colors.error, backgroundColor: Colors.errorLight },
  bloodText: { fontSize: Typography.fontSize.sm, fontWeight: '600', color: Colors.gray600 },
  bloodTextSelected: { color: Colors.error },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: Colors.primaryLight,
    borderRadius: 12,
    padding: Spacing.base,
    marginBottom: Spacing.xl,
    gap: Spacing.sm,
    alignItems: 'flex-start',
  },
  infoIcon: { fontSize: 16, marginTop: 1 },
  infoText: { flex: 1, fontSize: Typography.fontSize.sm, color: Colors.primaryDark, lineHeight: 20 },
  btn: { marginTop: Spacing.xs },
});

export default AddChildScreen;
