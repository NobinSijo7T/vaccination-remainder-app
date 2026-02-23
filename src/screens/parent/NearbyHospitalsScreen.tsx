// ──────────────────────────────────────────────────────────────
// Nearby Hospitals Screen — Google Maps with markers
// ──────────────────────────────────────────────────────────────
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import * as Location from 'expo-location';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator, Alert, FlatList, Linking, StyleSheet, Text, TouchableOpacity, View,
} from 'react-native';
import MapView, { Callout, Marker, PROVIDER_GOOGLE, Region } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';
import { hospitalService } from '../../services/hospitalService';
import { Colors, Spacing, Typography, Shadows } from '../../theme';
import { Hospital } from '../../types';

type FilterType = 'all' | 'government' | 'private' | 'ngo';
const FILTERS: { key: FilterType; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'government', label: 'Govt' },
  { key: 'private', label: 'Private' },
  { key: 'ngo', label: 'NGO' },
];

const NearbyHospitalsScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const mapRef = useRef<MapView>(null);
  const [loading, setLoading] = useState(true);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [region, setRegion] = useState<Region>({
    latitude: 20.5937, longitude: 78.9629, latitudeDelta: 0.1, longitudeDelta: 0.1,
  });
  const [filter, setFilter] = useState<FilterType>('all');
  const [selected, setSelected] = useState<Hospital | null>(null);
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');

  useEffect(() => { init(); }, []);

  const init = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Location needed', 'Enable location to find hospitals near you.');
      loadFallback();
      return;
    }
    const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    const { latitude, longitude } = loc.coords;
    setRegion({ latitude, longitude, latitudeDelta: 0.08, longitudeDelta: 0.08 });
    try {
      const hospitals = await hospitalService.getNearbyHospitals(latitude, longitude, 20);
      setHospitals(hospitals);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const loadFallback = async () => {
    try {
      const hospitals = await hospitalService.getApprovedHospitals();
      setHospitals(hospitals);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const filtered = hospitals.filter(h => filter === 'all' || h.hospital_type === filter);

  const openDirections = (h: Hospital) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${h.latitude},${h.longitude}`;
    Linking.openURL(url);
  };

  const focusMarker = (h: Hospital) => {
    setSelected(h);
    if (h.latitude && h.longitude) {
      mapRef.current?.animateToRegion({
        latitude: h.latitude, longitude: h.longitude,
        latitudeDelta: 0.02, longitudeDelta: 0.02,
      }, 600);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Nearby Hospitals</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={[styles.viewToggle, viewMode === 'map' && styles.viewToggleActive]}
            onPress={() => setViewMode('map')}
          >
            <Ionicons name="map-outline" size={18} color={viewMode === 'map' ? Colors.white : Colors.gray600} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.viewToggle, viewMode === 'list' && styles.viewToggleActive]}
            onPress={() => setViewMode('list')}
          >
            <Ionicons name="list-outline" size={18} color={viewMode === 'list' ? Colors.white : Colors.gray600} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Type Filter */}
      <View style={styles.filterRow}>
        {FILTERS.map(f => (
          <TouchableOpacity
            key={f.key}
            style={[styles.filterBtn, filter === f.key && styles.filterBtnActive]}
            onPress={() => setFilter(f.key)}
          >
            <Text style={[styles.filterText, filter === f.key && styles.filterTextActive]}>{f.label}</Text>
          </TouchableOpacity>
        ))}
        <Text style={styles.countText}>{filtered.length} found</Text>
      </View>

      {loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Finding hospitals near you…</Text>
        </View>
      ) : viewMode === 'map' ? (
        <View style={styles.mapContainer}>
          <MapView
            ref={mapRef}
            provider={PROVIDER_GOOGLE}
            style={StyleSheet.absoluteFillObject}
            region={region}
            showsUserLocation
            showsMyLocationButton
          >
            {filtered.map(h => h.latitude && h.longitude ? (
              <Marker
                key={h.id}
                coordinate={{ latitude: h.latitude, longitude: h.longitude }}
                pinColor={h.hospital_type === 'government' ? Colors.primary : Colors.secondary}
                onPress={() => focusMarker(h)}
              >
                <Callout onPress={() => nav.navigate('HospitalDetail', { hospitalId: h.id })}>
                  <View style={styles.callout}>
                    <Text style={styles.calloutName}>{h.name}</Text>
                    <Text style={styles.calloutType}>{h.hospital_type} • Tap for details</Text>
                  </View>
                </Callout>
              </Marker>
            ) : null)}
          </MapView>

          {selected && (
            <View style={styles.selectedCard}>
              <View style={{ flex: 1 }}>
                <Text style={styles.selectedName} numberOfLines={1}>{selected.name}</Text>
                <Text style={styles.selectedAddress} numberOfLines={1}>
                  {selected.address}, {selected.city}
                </Text>
              </View>
              <View style={styles.selectedActions}>
                <TouchableOpacity style={styles.actionBtn} onPress={() => openDirections(selected)}>
                  <Ionicons name="navigate-outline" size={18} color={Colors.primary} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionBtn, { backgroundColor: Colors.primary }]}
                  onPress={() => nav.navigate('HospitalDetail', { hospitalId: selected.id })}
                >
                  <Ionicons name="information-circle-outline" size={18} color={Colors.white} />
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={h => h.id}
          contentContainerStyle={styles.list}
          renderItem={({ item: h }) => (
            <TouchableOpacity
              style={styles.listCard}
              onPress={() => nav.navigate('HospitalDetail', { hospitalId: h.id })}
            >
              <View style={[styles.typeIndicator, { backgroundColor: h.hospital_type === 'government' ? Colors.primary : Colors.secondary }]} />
              <View style={styles.listCardContent}>
                <View style={styles.listCardRow}>
                  <Text style={styles.listCardName}>{h.name}</Text>
                  <View style={[styles.typeBadge, { backgroundColor: h.hospital_type === 'government' ? Colors.primaryLight : '#D1FAE5' }]}>
                    <Text style={[styles.typeBadgeText, { color: h.hospital_type === 'government' ? Colors.primaryDark : Colors.success }]}>{h.hospital_type}</Text>
                  </View>
                </View>
                <Text style={styles.listCardAddress} numberOfLines={1}>
                  <Ionicons name="location-outline" size={12} color={Colors.gray400} /> {h.address}, {h.city}
                </Text>
                {h.contact_phone && (
                  <Text style={styles.listCardPhone}>
                    <Ionicons name="call-outline" size={12} color={Colors.gray400} /> {h.contact_phone}
                  </Text>
                )}
              </View>
              <View style={styles.listCardActions}>
                <TouchableOpacity onPress={() => openDirections(h)}>
                  <Ionicons name="navigate-outline" size={20} color={Colors.primary} />
                </TouchableOpacity>
                <Ionicons name="chevron-forward" size={18} color={Colors.gray400} />
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm,
    backgroundColor: Colors.white,
  },
  title: { fontSize: Typography.fontSize.xl, fontWeight: '800', color: Colors.gray900 },
  headerActions: { flexDirection: 'row', gap: 6 },
  viewToggle: {
    width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center',
    backgroundColor: Colors.gray100,
  },
  viewToggleActive: { backgroundColor: Colors.primary },
  filterRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.base, paddingVertical: 10, backgroundColor: Colors.white,
    borderBottomWidth: 1, borderBottomColor: Colors.gray100, gap: 6,
  },
  filterBtn: {
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8,
    backgroundColor: Colors.gray100, borderWidth: 1.5, borderColor: Colors.gray200,
  },
  filterBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterText: { fontSize: Typography.fontSize.xs, fontWeight: '600', color: Colors.gray600 },
  filterTextActive: { color: Colors.white },
  countText: { marginLeft: 'auto', fontSize: Typography.fontSize.xs, color: Colors.gray500, fontWeight: '500' },
  loadingBox: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { color: Colors.gray500, fontSize: Typography.fontSize.sm },
  mapContainer: { flex: 1, position: 'relative' },
  callout: { width: 180, padding: 8 },
  calloutName: { fontWeight: '700', color: Colors.gray900, fontSize: Typography.fontSize.sm },
  calloutType: { color: Colors.gray500, fontSize: Typography.fontSize.xs, marginTop: 2 },
  selectedCard: {
    position: 'absolute', bottom: Spacing.lg, left: Spacing.base, right: Spacing.base,
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: Colors.white, borderRadius: 16, padding: Spacing.base,
    ...Shadows.lg,
  },
  selectedName: { fontWeight: '700', fontSize: Typography.fontSize.base, color: Colors.gray900 },
  selectedAddress: { fontSize: Typography.fontSize.xs, color: Colors.gray500, marginTop: 2 },
  selectedActions: { flexDirection: 'row', gap: 8 },
  actionBtn: {
    width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center',
    backgroundColor: Colors.primaryLight,
  },
  list: { padding: Spacing.base, gap: 10 },
  listCard: {
    flexDirection: 'row', backgroundColor: Colors.white,
    borderRadius: 14, overflow: 'hidden', ...Shadows.sm,
  },
  typeIndicator: { width: 4, alignSelf: 'stretch' },
  listCardContent: { flex: 1, padding: Spacing.base },
  listCardRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  listCardName: { flex: 1, fontWeight: '700', fontSize: Typography.fontSize.base, color: Colors.gray900 },
  typeBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  typeBadgeText: { fontSize: 10, fontWeight: '700' },
  listCardAddress: { fontSize: Typography.fontSize.xs, color: Colors.gray500, marginTop: 2 },
  listCardPhone: { fontSize: Typography.fontSize.xs, color: Colors.gray500, marginTop: 2 },
  listCardActions: { paddingRight: Spacing.base, alignItems: 'center', justifyContent: 'center', gap: 8, flexDirection: 'row' },
});

export default NearbyHospitalsScreen;
