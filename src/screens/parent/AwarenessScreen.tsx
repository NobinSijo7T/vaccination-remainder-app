// ──────────────────────────────────────────────────────────────
// Awareness Screen — educational articles
// ──────────────────────────────────────────────────────────────
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import {
  FlatList, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AWARENESS_ARTICLES } from '../../constants';
import { Colors, Spacing, Typography, Shadows } from '../../theme';

const CATEGORIES = ['All', 'Vaccine Education', 'Disease Prevention', 'Child Health', 'Myths & Facts'];

const AwarenessScreen: React.FC = () => {
  const nav = useNavigation<any>();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const articles = AWARENESS_ARTICLES.filter(a => {
    const matchesSearch = search.trim() === '' ||
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.summary.toLowerCase().includes(search.toLowerCase());
    const matchesCat = category === 'All' || a.category === category;
    return matchesSearch && matchesCat;
  });

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Awareness Hub</Text>
        <Text style={styles.subtitle}>Stay informed about child health & vaccines</Text>
        {/* Search */}
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color={Colors.gray400} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search articles…"
            placeholderTextColor={Colors.gray400}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={18} color={Colors.gray400} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Category chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.catRow}
      >
        {CATEGORIES.map(item => (
          <TouchableOpacity
            key={item}
            style={[styles.catChip, category === item && styles.catChipActive]}
            onPress={() => setCategory(item)}
          >
            <Text style={[styles.catText, category === item && styles.catTextActive]}>{item}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Articles */}
      <FlatList
        data={articles}
        keyExtractor={a => a.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', marginTop: 40 }}>
            <Text style={{ fontSize: 40 }}>🔍</Text>
            <Text style={{ color: Colors.gray500, marginTop: 8 }}>No articles found</Text>
          </View>
        }
        renderItem={({ item: a }) => (
          <TouchableOpacity
            style={styles.articleCard}
            onPress={() => nav.navigate('AwarenessArticle', { articleId: a.id })}
          >
            <View style={[styles.articleEmoji, { backgroundColor: a.color + '15' }]}>
              <Text style={{ fontSize: 28 }}>{a.emoji}</Text>
            </View>
            <View style={styles.articleContent}>
              <View style={styles.categoryRow}>
                <View style={[styles.catBadge, { backgroundColor: a.color + '20' }]}>
                  <Text style={[styles.catBadgeText, { color: a.color }]}>{a.category}</Text>
                </View>
                <Text style={styles.readTime}>⏱ {a.readTime}</Text>
              </View>
              <Text style={styles.articleTitle} numberOfLines={2}>{a.title}</Text>
              <Text style={styles.articleSummary} numberOfLines={2}>{a.summary}</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    backgroundColor: Colors.white, paddingHorizontal: Spacing.base,
    paddingTop: Spacing.base, paddingBottom: Spacing.sm,
    borderBottomWidth: 1, borderBottomColor: Colors.gray100,
  },
  title: { fontSize: Typography.fontSize['2xl'], fontWeight: '800', color: Colors.gray900 },
  subtitle: { fontSize: Typography.fontSize.sm, color: Colors.gray500, marginTop: 2, marginBottom: Spacing.sm },
  searchBox: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: Colors.gray50, borderRadius: 12, paddingHorizontal: Spacing.base, height: 44,
    borderWidth: 1.5, borderColor: Colors.gray200,
  },
  searchInput: { flex: 1, fontSize: Typography.fontSize.sm, color: Colors.gray800 },
  catRow: { paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm, gap: 8, backgroundColor: Colors.white, alignItems: 'center' },
  catChip: {
    height: 34,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1.5, borderColor: Colors.gray200, backgroundColor: Colors.white,
    alignItems: 'center', justifyContent: 'center',
  },
  catChipActive: { borderColor: Colors.primary, backgroundColor: Colors.primaryLight },
  catText: { fontSize: Typography.fontSize.xs, fontWeight: '600', color: Colors.gray600 },
  catTextActive: { color: Colors.primaryDark },
  list: { padding: Spacing.base, gap: 12 },
  articleCard: { backgroundColor: Colors.white, borderRadius: 16, padding: Spacing.base, flexDirection: 'row', gap: 14, ...Shadows.sm },
  articleEmoji: { width: 64, height: 64, borderRadius: 16, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  articleContent: { flex: 1, gap: 4 },
  categoryRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 },
  catBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  catBadgeText: { fontSize: 10, fontWeight: '700' },
  readTime: { fontSize: Typography.fontSize.xs, color: Colors.gray400 },
  articleTitle: { fontSize: Typography.fontSize.base, fontWeight: '700', color: Colors.gray900, lineHeight: 20 },
  articleSummary: { fontSize: Typography.fontSize.xs, color: Colors.gray500, lineHeight: 16, marginTop: 2 },
});

export default AwarenessScreen;
