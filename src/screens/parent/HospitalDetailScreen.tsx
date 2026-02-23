// ──────────────────────────────────────────────────────────────
// Hospital Detail Screen
// ──────────────────────────────────────────────────────────────
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import {
  Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';
import LoadingScreen from '../../components/common/LoadingScreen';
import AppButton from '../../components/common/AppButton';
import { hospitalService } from '../../services/hospitalService';
import { Colors, Spacing, Typography, Shadows } from '../../theme';
import { Hospital } from '../../types';

const HospitalDetailScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  const { hospitalId } = route.params as { hospitalId: string };

  const [hospital, setHospital] = useState<Hospital | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    hospitalService.getApprovedHospitals().then(hospitals => {
      const found = hospitals.find(h => h.id === hospitalId);
      setHospital(found ?? null);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  }, [hospitalId]);

  if (loading) return <LoadingScreen message="Loading hospital…" />;
  if (!hospital) return (
    <SafeAreaView style={styles.safe}>
      <Text style={{ margin: Spacing.lg, textAlign: 'center', color: Colors.gray500 }}>Hospital not found.</Text>
    </SafeAreaView>
  );

  const openDirections = () => {
    if (hospital.latitude && hospital.longitude) {
      Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${hospital.latitude},${hospital.longitude}`);
    }
  };

  const callHospital = () => {
    if (hospital.contact_phone) Linking.openURL(`tel:${hospital.contact_phone}`);
  };

  const typeColor = hospital.hospital_type === 'government' ? Colors.primary : Colors.secondary;

  const InfoItem = ({ icon, label, value }: { icon: any; label: string; value?: string }) =>
    value ? (
      <View style={styles.infoItem}>
        <View style={[styles.infoIcon, { backgroundColor: typeColor + '15' }]}>
          <Ionicons name={icon} size={16} color={typeColor} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.infoLabel}>{label}</Text>
          <Text style={styles.infoValue}>{value}</Text>
        </View>
      </View>
    ) : null;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.body}>
        {/* Hero */}
        <View style={[styles.hero, { backgroundColor: typeColor }]}>
          <TouchableOpacity onPress={nav.goBack} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color={Colors.white} />
          </TouchableOpacity>
          <View style={styles.heroContent}>
            <View style={styles.heroIcon}>
              <Ionicons name="medical" size={32} color={typeColor} />
            </View>
            <Text style={styles.heroName}>{hospital.name}</Text>
            <View style={styles.typeBadge}>
              <Text style={styles.typeBadgeText}>{hospital.hospital_type?.toUpperCase()} HOSPITAL</Text>
            </View>
            {hospital.city && (
              <Text style={styles.heroAddress}>
                <Ionicons name="location-outline" size={13} /> {hospital.address}, {hospital.city}, {hospital.state}
              </Text>
            )}
          </View>
        </View>

        {/* Quick actions */}
        <View style={styles.quickActions}>
          {hospital.contact_phone && (
            <TouchableOpacity style={styles.qaBtn} onPress={callHospital}>
              <Ionicons name="call" size={20} color={Colors.primary} />
              <Text style={styles.qaText}>Call</Text>
            </TouchableOpacity>
          )}
          {hospital.latitude && hospital.longitude && (
            <TouchableOpacity style={styles.qaBtn} onPress={openDirections}>
              <Ionicons name="navigate" size={20} color={Colors.secondary} />
              <Text style={styles.qaText}>Directions</Text>
            </TouchableOpacity>
          )}
          {hospital.contact_email && (
            <TouchableOpacity style={styles.qaBtn} onPress={() => Linking.openURL(`mailto:${hospital.contact_email}`)}>
              <Ionicons name="mail" size={20} color={Colors.warning} />
              <Text style={styles.qaText}>Email</Text>
            </TouchableOpacity>
          )}
          {hospital.website && (
            <TouchableOpacity style={styles.qaBtn} onPress={() => Linking.openURL(hospital.website!)}>
              <Ionicons name="globe" size={20} color={Colors.error} />
              <Text style={styles.qaText}>Website</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Info card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Contact & Location</Text>
          <InfoItem icon="call-outline" label="Phone" value={hospital.contact_phone} />
          <InfoItem icon="mail-outline" label="Email" value={hospital.contact_email} />
          <InfoItem icon="location-outline" label="Address" value={`${hospital.address}, ${hospital.city}, ${hospital.state}`} />
          {hospital.timings && <InfoItem icon="time-outline" label="Timings" value={hospital.timings} />}
          {hospital.registration_number && <InfoItem icon="ribbon-outline" label="Registration No." value={hospital.registration_number} />}
        </View>

        {/* Description */}
        {hospital.description && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>About</Text>
            <Text style={styles.descText}>{hospital.description}</Text>
          </View>
        )}

        {/* Map */}
        {hospital.latitude && hospital.longitude && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Location on Map</Text>
            <MapView
              provider={PROVIDER_GOOGLE}
              style={styles.mapView}
              initialRegion={{ latitude: hospital.latitude, longitude: hospital.longitude, latitudeDelta: 0.01, longitudeDelta: 0.01 }}
              scrollEnabled={false}
            >
              <Marker coordinate={{ latitude: hospital.latitude, longitude: hospital.longitude }} pinColor={typeColor} />
            </MapView>
            <AppButton title="🗺  Get Directions" onPress={openDirections} variant="outline" style={{ marginTop: Spacing.sm }} />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  body: { paddingBottom: Spacing.xl },
  hero: { paddingBottom: 28 },
  backBtn: { position: 'absolute', top: 14, left: 14, zIndex: 10, padding: 6 },
  heroContent: { alignItems: 'center', paddingTop: 50 },
  heroIcon: {
    width: 68, height: 68, borderRadius: 34, backgroundColor: Colors.white,
    alignItems: 'center', justifyContent: 'center', ...Shadows.md,
  },
  heroName: { color: Colors.white, fontSize: Typography.fontSize.xl, fontWeight: '800', marginTop: 12, textAlign: 'center', paddingHorizontal: Spacing.lg },
  typeBadge: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, marginTop: 6 },
  typeBadgeText: { color: Colors.white, fontSize: Typography.fontSize.xs, fontWeight: '700' },
  heroAddress: { color: 'rgba(255,255,255,0.85)', fontSize: Typography.fontSize.sm, marginTop: 6, textAlign: 'center', paddingHorizontal: Spacing.lg },
  quickActions: {
    flexDirection: 'row', justifyContent: 'space-around',
    marginHorizontal: Spacing.base, marginTop: -20,
    backgroundColor: Colors.white, borderRadius: 16, padding: Spacing.base, ...Shadows.md,
  },
  qaBtn: { alignItems: 'center', gap: 6 },
  qaText: { fontSize: Typography.fontSize.xs, color: Colors.gray600, fontWeight: '600' },
  card: { marginHorizontal: Spacing.base, marginTop: Spacing.base, backgroundColor: Colors.white, borderRadius: 16, padding: Spacing.base, ...Shadows.sm },
  cardTitle: { fontSize: Typography.fontSize.base, fontWeight: '700', color: Colors.gray800, marginBottom: 12 },
  infoItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.gray50 },
  infoIcon: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  infoLabel: { fontSize: Typography.fontSize.xs, color: Colors.gray400, fontWeight: '500' },
  infoValue: { fontSize: Typography.fontSize.sm, color: Colors.gray800, fontWeight: '600', marginTop: 2 },
  descText: { fontSize: Typography.fontSize.sm, color: Colors.gray600, lineHeight: 20 },
  mapView: { height: 200, borderRadius: 12, overflow: 'hidden', marginTop: 4 },
});

export default HospitalDetailScreen;
