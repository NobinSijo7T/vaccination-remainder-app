// ──────────────────────────────────────────────────────────────
// Appointment Detail Screen (Hospital)
// ──────────────────────────────────────────────────────────────
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../../components/common/AppButton';
import LoadingScreen from '../../components/common/LoadingScreen';
import { hospitalService } from '../../services/hospitalService';
import { useAuthStore } from '../../store/authStore';
import { Colors, Spacing, Typography, Shadows } from '../../theme';
import { AppointmentSlot } from '../../types';
import { formatDate } from '../../utils';

const AppointmentDetailScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  const { appointmentId } = route.params as { appointmentId: string };
  const { user } = useAuthStore();
  const [appointment, setAppointment] = useState<AppointmentSlot | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    hospitalService.getHospitalByUserId(user!.id).then(async hRes => {
      if (hRes) {
        const res = await hospitalService.getHospitalAppointments(hRes.id);
        setAppointment(res.find((a: any) => a.id === appointmentId) ?? null);
      }
      setLoading(false);
    });
  }, [appointmentId]);

  const handleConfirm = () => {
    Alert.alert('Confirm Appointment', 'Mark this appointment as confirmed?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Confirm', onPress: () => Alert.alert('Updated', 'Appointment confirmed.') },
    ]);
  };

  if (loading) return <LoadingScreen message="Loading…" />;
  if (!appointment) return <SafeAreaView style={styles.safe}><Text style={{ margin: 20, color: Colors.gray500 }}>Not found.</Text></SafeAreaView>;

  const statusColor = appointment.status === 'scheduled' ? Colors.success : appointment.status === 'cancelled' ? Colors.error : Colors.warning;

  const InfoRow = ({ icon, label, value }: { icon: any; label: string; value?: string }) =>
    value ? (
      <View style={styles.infoRow}>
        <View style={styles.infoIconBox}><Ionicons name={icon} size={16} color={Colors.hospitalColor} /></View>
        <View>
          <Text style={styles.infoLabel}>{label}</Text>
          <Text style={styles.infoValue}>{value}</Text>
        </View>
      </View>
    ) : null;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={[styles.hero, { backgroundColor: Colors.hospitalColor }]}>
        <TouchableOpacity onPress={nav.goBack} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.white} />
        </TouchableOpacity>
        <View style={styles.heroContent}>
          <View style={styles.heroIcon}><Ionicons name="calendar" size={28} color={Colors.hospitalColor} /></View>
          <Text style={styles.heroChild}>{(appointment as any).child?.name ?? 'Child'}</Text>
          <Text style={styles.heroDate}>{formatDate(appointment.scheduled_date)}</Text>
          <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
            <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
            <Text style={[styles.statusText, { color: statusColor }]}>{appointment.status}</Text>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Appointment Details</Text>
          <InfoRow icon="person-outline" label="Child" value={(appointment as any).child?.name} />
          <InfoRow icon="calendar-outline" label="Date" value={formatDate(appointment.scheduled_date)} />
          <InfoRow icon="time-outline" label="Time Slot" value={appointment.scheduled_time} />
          <InfoRow icon="medical-outline" label="Vaccine" value={(appointment as any).vaccine?.name} />
          <InfoRow icon="chatbox-outline" label="Notes" value={appointment.notes ?? undefined} />
        </View>

        {appointment.status === 'scheduled' && (
          <View style={{ gap: 8 }}>
            <AppButton title="✅  Complete Appointment" onPress={handleConfirm} />
            <AppButton
              title="📝  Record Vaccination"
              onPress={() => nav.navigate('AddVaccinationEntry', { childId: appointment.child_id })}
              variant="outline"
            />
          </View>
        )}

        {appointment.status === 'completed' && (
          <AppButton
            title="📝  Record Vaccination"
            onPress={() => nav.navigate('AddVaccinationEntry', { childId: appointment.child_id })}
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
  heroIcon: { width: 64, height: 64, borderRadius: 32, backgroundColor: Colors.white, alignItems: 'center', justifyContent: 'center', ...Shadows.md },
  heroChild: { color: Colors.white, fontSize: Typography.fontSize.xl, fontWeight: '800', marginTop: 10 },
  heroDate: { color: 'rgba(255,255,255,0.85)', fontSize: Typography.fontSize.sm, marginTop: 4 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, marginTop: 8 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontWeight: '700', fontSize: Typography.fontSize.sm, textTransform: 'capitalize' },
  body: { padding: Spacing.base, gap: 12, paddingBottom: Spacing.xl },
  card: { backgroundColor: Colors.white, borderRadius: 16, padding: Spacing.base, ...Shadows.sm },
  cardTitle: { fontSize: Typography.fontSize.base, fontWeight: '700', color: Colors.gray800, marginBottom: 12 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.gray50 },
  infoIconBox: { width: 32, height: 32, borderRadius: 8, backgroundColor: Colors.hospitalColor + '15', alignItems: 'center', justifyContent: 'center' },
  infoLabel: { fontSize: Typography.fontSize.xs, color: Colors.gray400 },
  infoValue: { fontSize: Typography.fontSize.sm, color: Colors.gray800, fontWeight: '600' },
});

export default AppointmentDetailScreen;
