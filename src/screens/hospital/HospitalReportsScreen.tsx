// ──────────────────────────────────────────────────────────────
// Hospital Reports Screen — vaccination analytics
// ──────────────────────────────────────────────────────────────
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BarChart } from 'react-native-chart-kit';
import { SafeAreaView } from 'react-native-safe-area-context';
import LoadingScreen from '../../components/common/LoadingScreen';
import { hospitalService } from '../../services/hospitalService';
import { useAuthStore } from '../../store/authStore';
import { Colors, Spacing, Typography, Shadows } from '../../theme';
import { ChildVaccination } from '../../types';
import { formatDate } from '../../utils';

const SCREEN_W = Dimensions.get('window').width;

const HospitalReportsScreen: React.FC = () => {
  const { user } = useAuthStore();
  const [records, setRecords] = useState<ChildVaccination[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(useCallback(() => {
    if (!user) return;
    hospitalService.getHospitalByUserId(user.id).then(async hRes => {
      if (hRes) {
        const res = await hospitalService.getHospitalVaccinationRecords(hRes.id);
        setRecords(res);
      }
      setLoading(false);
    });
  }, [user]));

  if (loading) return <LoadingScreen message="Building reports…" />;

  const total = records.length;
  const completed = records.filter(r => r.status === 'completed').length;
  const pending = records.filter(r => r.status === 'pending').length;
  const missed = records.filter(r => r.status === 'missed').length;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  // Last 7 days bar chart
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = d.toISOString().split('T')[0];
    return { label: d.toLocaleString('en', { weekday: 'short' }), count: records.filter(r => r.administered_date === key).length };
  });

  // Top 5 vaccines
  const vaccineCounts: Record<string, { name: string; count: number }> = {};
  records.filter(r => r.status === 'completed').forEach(r => {
    const name = r.vaccine?.name ?? 'Unknown';
    if (!vaccineCounts[name]) vaccineCounts[name] = { name, count: 0 };
    vaccineCounts[name].count++;
  });
  const topVaccines = Object.values(vaccineCounts).sort((a, b) => b.count - a.count).slice(0, 5);

  const StatBox = ({ emoji, label, value, color }: any) => (
    <View style={[styles.statBox, { borderTopColor: color }]}>
      <Text style={{ fontSize: 22 }}>{emoji}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );

  const chartConfig = {
    backgroundGradientFrom: Colors.white,
    backgroundGradientTo: Colors.white,
    color: (opacity = 1) => `rgba(56, 189, 248, ${opacity})`,
    labelColor: () => Colors.gray500,
    barPercentage: 0.6,
    decimalPlaces: 0,
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Reports & Analytics</Text>
        <Text style={styles.subtitle}>Based on {total} total records</Text>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        {/* Stats row */}
        <View style={styles.statsRow}>
          <StatBox emoji="💉" label="Total" value={total} color={Colors.hospitalColor} />
          <StatBox emoji="✅" label="Done" value={completed} color={Colors.success} />
          <StatBox emoji="⏳" label="Pending" value={pending} color={Colors.warning} />
          <StatBox emoji="⚠️" label="Missed" value={missed} color={Colors.error} />
        </View>

        {/* Completion rate */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Overall Completion Rate</Text>
          <View style={styles.rateRow}>
            <Text style={styles.rateValue}>{completionRate}%</Text>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${completionRate}%` as any, backgroundColor: completionRate >= 80 ? Colors.success : completionRate >= 50 ? Colors.warning : Colors.error }]} />
            </View>
          </View>
        </View>

        {/* Bar chart — daily */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Vaccinations — Last 7 Days</Text>
          <BarChart
            data={{ labels: last7Days.map(d => d.label), datasets: [{ data: last7Days.map(d => d.count) }] }}
            width={SCREEN_W - Spacing.base * 2 - Spacing.base * 2}
            height={200}
            chartConfig={chartConfig}
            style={{ borderRadius: 14 }}
            showValuesOnTopOfBars
            yAxisLabel=""
            yAxisSuffix=""
          />
        </View>

        {/* Top vaccines */}
        {topVaccines.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Top Vaccines Administered</Text>
            {topVaccines.map((v, i) => (
              <View key={v.name} style={styles.vaccineRow}>
                <View style={styles.rankCircle}><Text style={styles.rankText}>{i + 1}</Text></View>
                <Text style={styles.vaccineName}>{v.name}</Text>
                <Text style={styles.vaccineCount}>{v.count} given</Text>
              </View>
            ))}
          </View>
        )}

        {/* Recent activity */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Recent Activity</Text>
          {records.filter(r => r.status === 'completed').slice(0, 8).map(r => (
            <View key={r.id} style={styles.activityRow}>
              <View style={styles.actDot} />
              <Text style={styles.actChild}>{(r as any).child?.name ?? '—'}</Text>
              <Text style={styles.actVaccine}>{r.vaccine?.name}</Text>
              <Text style={styles.actDate}>{formatDate(r.administered_date ?? r.due_date)}</Text>
            </View>
          ))}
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
  body: { padding: Spacing.base, gap: 14 },
  statsRow: { flexDirection: 'row', gap: 8 },
  statBox: {
    flex: 1, backgroundColor: Colors.white, borderRadius: 12, padding: 10,
    alignItems: 'center', gap: 3, borderTopWidth: 3, ...Shadows.sm,
  },
  statValue: { fontSize: Typography.fontSize.xl, fontWeight: '800' },
  statLabel: { fontSize: 9, color: Colors.gray500, fontWeight: '600', textAlign: 'center' },
  card: { backgroundColor: Colors.white, borderRadius: 16, padding: Spacing.base, ...Shadows.sm },
  cardTitle: { fontSize: Typography.fontSize.base, fontWeight: '700', color: Colors.gray800, marginBottom: 12 },
  rateRow: { gap: 8 },
  rateValue: { fontSize: Typography.fontSize['3xl'], fontWeight: '900', color: Colors.hospitalColor },
  progressBar: { height: 10, backgroundColor: Colors.gray100, borderRadius: 5 },
  progressFill: { height: 10, borderRadius: 5 },
  vaccineRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.gray50 },
  rankCircle: { width: 28, height: 28, borderRadius: 14, backgroundColor: Colors.hospitalColor + '15', alignItems: 'center', justifyContent: 'center' },
  rankText: { fontSize: Typography.fontSize.sm, fontWeight: '800', color: Colors.hospitalColor },
  vaccineName: { flex: 1, fontSize: Typography.fontSize.sm, fontWeight: '600', color: Colors.gray800 },
  vaccineCount: { fontSize: Typography.fontSize.sm, color: Colors.gray500 },
  activityRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.gray50 },
  actDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.success },
  actChild: { flex: 1, fontSize: Typography.fontSize.sm, fontWeight: '600', color: Colors.gray800 },
  actVaccine: { fontSize: Typography.fontSize.xs, color: Colors.gray500 },
  actDate: { fontSize: Typography.fontSize.xs, color: Colors.gray400 },
});

export default HospitalReportsScreen;
