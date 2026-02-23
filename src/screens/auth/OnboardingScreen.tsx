// ──────────────────────────────────────────
// Onboarding Screen
// ──────────────────────────────────────────
import React, { useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Spacing, Typography } from '../../theme';
import AppButton from '../../components/common/AppButton';

const { width } = Dimensions.get('window');

const slides = [
  {
    id: '1',
    emoji: '💉',
    title: 'Never Miss a Vaccine',
    description:
      'Get smart reminders 7 days, 1 day, and on the day your child\'s vaccine is due. Stay ahead, stay protected.',
  },
  {
    id: '2',
    emoji: '👶',
    title: 'Complete Digital Records',
    description:
      'Store all vaccination certificates digitally. Quick access, easy sharing with hospitals and schools.',
  },
  {
    id: '3',
    emoji: '🏥',
    title: 'Find Nearby Clinics',
    description:
      'Locate government and private vaccination centers near you with real-time availability.',
  },
  {
    id: '4',
    emoji: '📊',
    title: 'Track Progress',
    description:
      'Visual vaccination progress charts, immunization history, and health timeline for each child.',
  },
];

const OnboardingScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const goNext = () => {
    if (currentIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
      setCurrentIndex(i => i + 1);
    } else {
      navigation.replace('Login');
    }
  };

  const skip = () => navigation.replace('Login');

  return (
    <SafeAreaView style={styles.container}>
      {/* Skip */}
      <TouchableOpacity style={styles.skipBtn} onPress={skip}>
        <Text style={styles.skipText}>Skip</Text>
      </TouchableOpacity>

      {/* Slides */}
      <FlatList
        ref={flatListRef}
        data={slides}
        horizontal
        pagingEnabled
        scrollEnabled={false}
        showsHorizontalScrollIndicator={false}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={styles.slide}>
            <View style={styles.emojiCircle}>
              <Text style={styles.emoji}>{item.emoji}</Text>
            </View>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.desc}>{item.description}</Text>
          </View>
        )}
      />

      {/* Dots */}
      <View style={styles.dots}>
        {slides.map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              { backgroundColor: i === currentIndex ? Colors.primary : Colors.gray300 },
              i === currentIndex && styles.activeDot,
            ]}
          />
        ))}
      </View>

      {/* Buttons */}
      <View style={styles.footer}>
        <AppButton
          title={currentIndex < slides.length - 1 ? 'Next →' : 'Get Started'}
          onPress={goNext}
          size="lg"
        />
        <TouchableOpacity style={styles.signInBtn} onPress={() => navigation.navigate('Login')}>
          <Text style={styles.signInText}>
            Already have an account? <Text style={styles.signInLink}>Sign In</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.white },
  skipBtn: { position: 'absolute', top: 56, right: 24, zIndex: 10 },
  skipText: { color: Colors.gray500, fontSize: Typography.fontSize.base, fontWeight: '600' },
  slide: {
    width,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing['3xl'],
    paddingTop: Spacing['4xl'],
  },
  emojiCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing['3xl'],
  },
  emoji: { fontSize: 64 },
  title: {
    fontSize: Typography.fontSize['3xl'],
    fontWeight: '800',
    color: Colors.gray900,
    textAlign: 'center',
    marginBottom: Spacing.base,
  },
  desc: {
    fontSize: Typography.fontSize.lg,
    color: Colors.gray600,
    textAlign: 'center',
    lineHeight: 28,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  activeDot: {
    width: 24,
  },
  footer: {
    paddingHorizontal: Spacing['2xl'],
    paddingBottom: Spacing['2xl'],
    gap: 12,
  },
  signInBtn: { alignItems: 'center', paddingVertical: Spacing.sm },
  signInText: { color: Colors.gray500, fontSize: Typography.fontSize.base },
  signInLink: { color: Colors.primary, fontWeight: '700' },
});

export default OnboardingScreen;
