// ──────────────────────────────────────────────────────────────
// System Analytics Screen (Admin)
// ──────────────────────────────────────────────────────────────
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BarChart, PieChart } from 'react-native-chart-kit';
import { SafeAreaView } from 'react-native-safe-area-context';
import LoadingScreen from '../../components/common/LoadingScreen';
import { adminService } from '../../services/adminService';
import { Colors, Spacing, Typography, Shadows } from '../../theme';

const SCREEN_W = Dimensions.get('window').width;

const chartConfig = {
  backgroundGradientFrom: Colors.white,
  backgroundGradientTo: Colors.white,
  color: (opacity = 1) => `rgba(99, 102, 241, ${opacity})`,
  labelColor: () => Colors.gray500,
  barPercentage: 0.65,
  decimalPlaces: 0,
};

const SystemAnalyticsScreen: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [coverage, setCoverage] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(useCallback(() => {
    Promise.all([
      adminService.getSystemStats(),
      adminService.getVaccinationCoverage(),
    ]).then(([s, c]) => {
      setStats(s);
      setCoverage(c);
      setLoading(false);
    });
  }, []));

  if (loading) return <LoadingScreen message="Building analytics…" />;

  const pieData = [
    { name: 'Completed', population: stats?.completedVaccinations ?? 0, color: Colors.success, legendFontColor: Colors.gray600, legendFontSize: 12 },
    { name: 'Pending', population: stats?.pendingVaccinations ?? 0, color: Colors.warning, legendFontColor: Colors.gray600, legendFontSize: 12 },
    { name: 'Missed', population: stats?.missedVaccinations ?? 0, color: Colors.error, legendFontColor: Colors.gray600, legendFontSize: 12 },
  ].filter(d => d.population > 0);

  // Top 7 vaccines by coverage (from coverage data)
  const top7 = coverage.slice(0, 7);
  const barData = {
    labels: top7.map(v => v.vaccine_name?.substring(0, 4) ?? '?'),
    datasets: [{ data: top7.map(v => v.completion_rate ?? 0) }],
  };

  const StatRow = ({ label, value, sub, color }: any) => (
    <View style={styles.statRow}>
      <View style={[styles.statDot, { backgroundColor: color }]} />
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      {sub && <Text style={styles.statSub}>{sub}</Text>}
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>System Analytics</Text>
        <Text style={styles.subtitle}>National vaccination overview</Text>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        {/* KPI summary */}
        <View style={styles.kpiRow}>
          {[
            { label: 'Total Kids', value: stats?.totalChildren ?? 0, color: Colors.primary },
            { label: 'Completed', value: stats?.completedVaccinations ?? 0, color: Colors.success },
            { label: 'Pending', value: stats?.pendingVaccinations ?? 0, color: Colors.warning },
            { label: 'Missed', value: stats?.missedVaccinations ?? 0, color: Colors.error },
          ].map(k => (
            <View key={k.label} style={[styles.kpiBox, { borderTopColor: k.color }]}>
              <Text style={[styles.kpiValue, { color: k.color }]}>{k.value}</Text>
              <Text style={styles.kpiLabel}>{k.label}</Text>
            </View>
          ))}
        </View>

        {/* Pie chart */}
        {pieData.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Vaccination Status Distribution</Text>
            <PieChart
              data={pieData}
              width={SCREEN_W - Spacing.base * 4}
              height={200}
              chartConfig={chartConfig}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft="15"
            />
          </View>
        )}

        {/* Bar chart — top vaccines */}
        {top7.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Top Vaccines — Completion Rate (%)</Text>
            <BarChart
              data={barData}
              width={SCREEN_W - Spacing.base * 4}
              height={220}
              chartConfig={{ ...chartConfig, color: (opacity = 1) => `rgba(16, 185, 129, ${opacity})` }}
              style={{ borderRadius: 14 }}
              showValuesOnTopOfBars
              yAxisLabel=""
              yAxisSuffix="%"
            />
          </View>
        )}

        {/* Coverage table */}
        {coverage.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Vaccine Coverage Details</Text>
            {coverage.slice(0, 12).map(v => (
              <View key={v.vaccine_id ?? v.vaccine_name} style={styles.coverageRow}>
                <Text style={styles.coverageName}>{v.vaccine_name}</Text>
                <View style={styles.coverageBar}>
                  <View style={[styles.coverageFill, {
                    width: `${Math.min(v.completion_rate ?? 0, 100)}%` as any,
                    backgroundColor: (v.completion_rate ?? 0) >= 80 ? Colors.success : (v.completion_rate ?? 0) >= 50 ? Colors.warning : Colors.error,
                  }]} />
                </View>
                <Text style={styles.coveragePct}>{v.completion_rate?.toFixed(0) ?? 0}%</Text>
              </View>
            ))}
          </View>
        )}

        {/* Hospital stats */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Platform Statistics</Text>
          <StatRow label="Total Users" value={stats?.totalUsers ?? 0} color={Colors.primary} />
          <StatRow label="Parents" value={stats?.totalParents ?? 0} color={Colors.parentColor} />
          <StatRow label="Approved Hospitals" value={stats?.approvedHospitals ?? 0} color={Colors.hospitalColor} />
          <StatRow label="Pending Hospitals" value={stats?.pendingHospitals ?? 0} color={Colors.warning} />
          <StatRow label="Children Registered" value={stats?.totalChildren ?? 0} color={Colors.secondary} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm,
    backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.gray100,
  },
  title: { fontSize: Typography.fontSize.xl, fontWeight: '800', color: Colors.gray900 },
  subtitle: { fontSize: Typography.fontSize.sm, color: Colors.gray500 },
  body: { padding: Spacing.base, gap: 14, paddingBottom: Spacing.xl },
  kpiRow: { flexDirection: 'row', gap: 8 },
  kpiBox: {
    flex: 1, backgroundColor: Colors.white, borderRadius: 12, padding: 10,
    alignItems: 'center', borderTopWidth: 3, ...Shadows.sm, gap: 2,
  },
  kpiValue: { fontSize: Typography.fontSize.xl, fontWeight: '900' },
  kpiLabel: { fontSize: 9, color: Colors.gray500, fontWeight: '600', textAlign: 'center' },
  card: { backgroundColor: Colors.white, borderRadius: 16, padding: Spacing.base, ...Shadows.sm },
  cardTitle: { fontSize: Typography.fontSize.base, fontWeight: '700', color: Colors.gray800, marginBottom: 14 },
  statRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.gray50 },
  statDot: { width: 10, height: 10, borderRadius: 5 },
  statLabel: { flex: 1, fontSize: Typography.fontSize.sm, color: Colors.gray700 },
  statValue: { fontSize: Typography.fontSize.base, fontWeight: '800' },
  statSub: { fontSize: Typography.fontSize.xs, color: Colors.gray400 },
  coverageRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6 },
  coverageName: { width: 80, fontSize: Typography.fontSize.xs, color: Colors.gray700, fontWeight: '600' },
  coverageBar: { flex: 1, height: 8, backgroundColor: Colors.gray100, borderRadius: 4, overflow: 'hidden' },
  coverageFill: { height: 8, borderRadius: 4 },
  coveragePct: { width: 32, fontSize: Typography.fontSize.xs, fontWeight: '700', color: Colors.gray700, textAlign: 'right' },
});

export default SystemAnalyticsScreen;
