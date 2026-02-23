// ──────────────────────────────────────────────────────────────
// Hospital Profile Screen
// ──────────────────────────────────────────────────────────────
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import {
  Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../../components/common/AppButton';
import AppInput from '../../components/common/AppInput';
import LoadingScreen from '../../components/common/LoadingScreen';
import { hospitalService } from '../../services/hospitalService';
import { useAuthStore } from '../../store/authStore';
import { Colors, Spacing, Typography, Shadows } from '../../theme';
import { Hospital } from '../../types';

const HospitalProfileScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const { user, signOut } = useAuthStore();
  const [hospital, setHospital] = useState<Hospital | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: '', phone: '', address: '', city: '', state: '', pincode: '', description: '', timings: '', email: '', website: '',
  });

  useEffect(() => {
    if (user) {
      hospitalService.getHospitalByUserId(user.id).then(res => {
        if (res) {
          setHospital(res);
          setForm({
            name: res.name ?? '',
            phone: res.contact_phone ?? '',
            address: res.address ?? '',
            city: res.city ?? '',
            state: res.state ?? '',
            pincode: res.pincode ?? '',
            description: res.description ?? '',
            timings: res.timings ?? '',
            email: res.contact_email ?? '',
            website: res.website ?? '',
          });
        }
        setLoading(false);
      });
    }
  }, [user]);

  const handleSave = async () => {
    if (!hospital) return;
    setSaving(true);
    try {
      const updates = {
        name: form.name,
        contact_phone: form.phone,
        contact_email: form.email,
        address: form.address,
        city: form.city,
        state: form.state,
        pincode: form.pincode,
        description: form.description,
        timings: form.timings,
        website: form.website,
      };
      await hospitalService.updateHospital(hospital.id, updates);
      setHospital({ ...hospital, ...updates });
      setEditing(false);
      Alert.alert('Updated!', 'Hospital profile saved.');
    } catch (e: any) { Alert.alert('Error', e.message); }
    finally { setSaving(false); }
  };

  if (loading) return <LoadingScreen message="Loading profile…" />;

  const setBothField = (key: string, value: string) => setForm(f => ({ ...f, [key]: value }));

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={nav.goBack} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.gray700} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Hospital Profile</Text>
        <TouchableOpacity onPress={() => setEditing(!editing)}>
          <Ionicons name={editing ? 'close-outline' : 'pencil-outline'} size={22} color={Colors.hospitalColor} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        {/* Status banner */}
        {hospital && (
          <View style={[styles.statusBanner, {
            backgroundColor: hospital.approval_status === 'approved' ? '#D1FAE5' : '#FEF3C7',
          }]}>
            <Ionicons
              name={hospital.approval_status === 'approved' ? 'checkmark-circle' : 'time-outline'}
              size={18}
              color={hospital.approval_status === 'approved' ? Colors.success : Colors.warning}
            />
            <Text style={[styles.statusText, { color: hospital.approval_status === 'approved' ? Colors.success : Colors.warning }]}>
              {hospital.approval_status === 'approved'
                ? 'Your profile is verified and visible to parents.'
                : hospital.approval_status === 'pending'
                  ? 'Your profile is pending admin approval.'
                  : 'Your profile has been rejected. Please review and resubmit.'}
            </Text>
          </View>
        )}

        {editing ? (
          <View style={styles.formCard}>
            <Text style={styles.sectionLabel}>Basic Information</Text>
            {([['name', 'Hospital Name *', 'Hospital or clinic name', 'business-outline'],
            ['phone', 'Phone Number', '+91 XXXX XXXXXX', 'call-outline'],
            ['email', 'Email', 'hospital@email.com', 'mail-outline'],
            ['website', 'Website', 'https://…', 'globe-outline'],
            ['timings', 'Working Hours', 'Mon-Sat 9AM-6PM', 'time-outline'],
            ['address', 'Address', 'Street / Area', 'location-outline'],
            ['city', 'City', 'e.g., Mumbai', 'map-outline'],
            ['state', 'State', 'e.g., Maharashtra', 'flag-outline'],
            ['pincode', 'Pincode', '400001', 'pin-outline'],
            ['description', 'About Hospital', 'Brief description…', 'document-text-outline'],
            ] as Array<[string, string, string, string]>).map(([key, label, placeholder, icon]) => (
              <AppInput
                key={key}
                label={label}
                placeholder={placeholder}
                value={(form as any)[key]}
                onChangeText={v => setBothField(key, v)}
                leftIcon={icon as any}
                multiline={key === 'description'}
                numberOfLines={key === 'description' ? 3 : 1}
              />
            ))}
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
              <AppButton title="Cancel" onPress={() => setEditing(false)} variant="outline" style={{ flex: 1 }} />
              <AppButton title="Save" onPress={handleSave} loading={saving} style={{ flex: 1 }} />
            </View>
          </View>
        ) : (
          <>
            {hospital && (
              <View style={styles.infoCard}>
                <Text style={styles.hospitalName}>{hospital.name}</Text>
                <View style={styles.typeBadge}>
                  <Text style={styles.typeBadgeText}>{hospital.hospital_type?.toUpperCase()}</Text>
                </View>
                {[
                  { icon: 'call-outline', value: hospital.contact_phone },
                  { icon: 'mail-outline', value: hospital.contact_email },
                  { icon: 'globe-outline', value: hospital.website },
                  { icon: 'time-outline', value: hospital.timings },
                  { icon: 'location-outline', value: [hospital.address, hospital.city, hospital.state, hospital.pincode].filter(Boolean).join(', ') },
                  { icon: 'ribbon-outline', value: hospital.registration_number ? `Reg. No: ${hospital.registration_number}` : undefined },
                ].filter(i => i.value).map((item, idx) => (
                  <View key={idx} style={styles.infoRow}>
                    <Ionicons name={item.icon as any} size={16} color={Colors.hospitalColor} />
                    <Text style={styles.infoText}>{item.value}</Text>
                  </View>
                ))}
                {hospital.description && (
                  <Text style={styles.description}>{hospital.description}</Text>
                )}
              </View>
            )}
          </>
        )}

        <AppButton
          title="🚪  Sign Out"
          onPress={() => Alert.alert('Sign Out', 'Confirm?', [{ text: 'Cancel', style: 'cancel' }, { text: 'Sign Out', style: 'destructive', onPress: signOut }])}
          variant="danger"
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
  body: { padding: Spacing.base, gap: 14, paddingBottom: Spacing.xl },
  statusBanner: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, borderRadius: 12, padding: Spacing.base },
  statusText: { flex: 1, fontSize: Typography.fontSize.sm, fontWeight: '600', lineHeight: 18 },
  formCard: { backgroundColor: Colors.white, borderRadius: 16, padding: Spacing.base, ...Shadows.sm, gap: 8 },
  sectionLabel: { fontSize: Typography.fontSize.sm, fontWeight: '700', color: Colors.gray700 },
  infoCard: { backgroundColor: Colors.white, borderRadius: 16, padding: Spacing.base, ...Shadows.sm, gap: 10 },
  hospitalName: { fontSize: Typography.fontSize.xl, fontWeight: '800', color: Colors.gray900 },
  typeBadge: { backgroundColor: Colors.hospitalColor + '15', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8 },
  typeBadgeText: { fontSize: Typography.fontSize.xs, color: Colors.hospitalColor, fontWeight: '700' },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  infoText: { flex: 1, fontSize: Typography.fontSize.sm, color: Colors.gray700, lineHeight: 18 },
  description: { fontSize: Typography.fontSize.sm, color: Colors.gray600, lineHeight: 20, paddingTop: 4, borderTopWidth: 1, borderTopColor: Colors.gray100 },
});

export default HospitalProfileScreen;
