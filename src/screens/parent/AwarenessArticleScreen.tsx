// ──────────────────────────────────────────────────────────────
// Awareness Article Screen — full article reader
// ──────────────────────────────────────────────────────────────
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AWARENESS_ARTICLES } from '../../constants';
import { Colors, Spacing, Typography, Shadows } from '../../theme';

const AwarenessArticleScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const route = useRoute<any>();
  const { articleId } = route.params as { articleId: string };
  const article = AWARENESS_ARTICLES.find(a => a.id === articleId);

  if (!article) return (
    <SafeAreaView style={styles.safe}>
      <TouchableOpacity onPress={nav.goBack} style={styles.backCircle}>
        <Ionicons name="arrow-back" size={22} color={Colors.white} />
      </TouchableOpacity>
      <Text style={{ margin: 20, color: Colors.gray500 }}>Article not found.</Text>
    </SafeAreaView>
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: article.color }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={nav.goBack} style={styles.backCircle}>
          <Ionicons name="arrow-back" size={22} color={Colors.white} />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.emoji}>{article.emoji}</Text>
          <View style={styles.catBadge}>
            <Text style={styles.catBadgeText}>{article.category}</Text>
          </View>
          <Text style={styles.headerTitle}>{article.title}</Text>
          <Text style={styles.readTime}>⏱ {article.readTime} read</Text>
        </View>
      </View>

      {/* Body */}
      <ScrollView style={styles.scroll} contentContainerStyle={styles.body}>
        {/* Summary Card */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Summary</Text>
          <Text style={styles.summaryText}>{article.summary}</Text>
        </View>

        {/* Full content */}
        {article.content && (
          <View style={styles.contentCard}>
            {typeof article.content === 'string' ? (
              <Text style={styles.contentText}>{article.content}</Text>
            ) : (
              (article.content as Array<{ heading?: string; text: string }>).map((section, i: number) => (
                <View key={i} style={styles.contentSection}>
                  {section.heading && <Text style={styles.contentHeading}>{section.heading}</Text>}
                  <Text style={styles.contentText}>{section.text}</Text>
                </View>
              ))
            )}
          </View>
        )}

        {/* Key facts */}
        {article.keyFacts && (
          <View style={[styles.factsCard, { borderLeftColor: article.color }]}>
            <Text style={styles.factsTitle}>🔑 Key Facts</Text>
            {article.keyFacts.map((fact: string, i: number) => (
              <View key={i} style={styles.factRow}>
                <View style={[styles.factDot, { backgroundColor: article.color }]} />
                <Text style={styles.factText}>{fact}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Source */}
        {article.source && (
          <Text style={styles.source}>Source: {article.source}</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { paddingBottom: 24 },
  backCircle: {
    position: 'absolute', top: 12, left: 12, zIndex: 10,
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: 'rgba(0,0,0,0.2)', alignItems: 'center', justifyContent: 'center',
  },
  headerContent: { alignItems: 'center', paddingTop: 50, paddingHorizontal: Spacing.base },
  emoji: { fontSize: 52, marginBottom: 8 },
  catBadge: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, marginBottom: 10 },
  catBadgeText: { color: Colors.white, fontSize: Typography.fontSize.xs, fontWeight: '700' },
  headerTitle: { color: Colors.white, fontSize: Typography.fontSize.xl, fontWeight: '800', textAlign: 'center', lineHeight: 28 },
  readTime: { color: 'rgba(255,255,255,0.7)', fontSize: Typography.fontSize.sm, marginTop: 8 },
  scroll: { flex: 1, backgroundColor: Colors.background },
  body: { padding: Spacing.base, gap: 14, paddingBottom: Spacing.xl },
  summaryCard: { backgroundColor: Colors.white, borderRadius: 16, padding: Spacing.base, ...Shadows.sm },
  summaryLabel: { fontSize: Typography.fontSize.xs, fontWeight: '700', color: Colors.gray400, letterSpacing: 1, marginBottom: 6 },
  summaryText: { fontSize: Typography.fontSize.base, color: Colors.gray700, lineHeight: 22, fontStyle: 'italic' },
  contentCard: { backgroundColor: Colors.white, borderRadius: 16, padding: Spacing.base, ...Shadows.sm },
  contentSection: { marginBottom: Spacing.base },
  contentHeading: { fontSize: Typography.fontSize.base, fontWeight: '700', color: Colors.gray800, marginBottom: 6 },
  contentText: { fontSize: Typography.fontSize.sm, color: Colors.gray600, lineHeight: 22 },
  factsCard: {
    backgroundColor: Colors.white, borderRadius: 16, padding: Spacing.base,
    borderLeftWidth: 4, ...Shadows.sm,
  },
  factsTitle: { fontSize: Typography.fontSize.base, fontWeight: '700', color: Colors.gray800, marginBottom: 10 },
  factRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 8 },
  factDot: { width: 8, height: 8, borderRadius: 4, marginTop: 5 },
  factText: { flex: 1, fontSize: Typography.fontSize.sm, color: Colors.gray600, lineHeight: 20 },
  source: { fontSize: Typography.fontSize.xs, color: Colors.gray400, textAlign: 'center', fontStyle: 'italic' },
});

export default AwarenessArticleScreen;
