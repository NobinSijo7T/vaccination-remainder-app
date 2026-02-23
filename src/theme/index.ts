// ─────────────────────────────────
// App Color Theme & Design Tokens
// ─────────────────────────────────

export const Colors = {
  // Brand
  primary: '#0EA5E9',       // Sky blue – trust, health
  primaryDark: '#0369A1',
  primaryLight: '#BAE6FD',
  secondary: '#10B981',     // Emerald – growth, health
  secondaryDark: '#047857',
  secondaryLight: '#A7F3D0',
  accent: '#F59E0B',        // Amber – attention, alerts
  accentLight: '#FDE68A',

  // Status
  success: '#22C55E',
  successLight: '#DCFCE7',
  warning: '#F59E0B',
  warningLight: '#FEF3C7',
  error: '#EF4444',
  errorLight: '#FEE2E2',
  info: '#3B82F6',
  infoLight: '#DBEAFE',

  // Vaccine Status
  completed: '#22C55E',
  pending: '#F59E0B',
  missed: '#EF4444',
  upcoming: '#3B82F6',

  // Neutrals
  white: '#FFFFFF',
  black: '#000000',
  gray50: '#F9FAFB',
  gray100: '#F3F4F6',
  gray200: '#E5E7EB',
  gray300: '#D1D5DB',
  gray400: '#9CA3AF',
  gray500: '#6B7280',
  gray600: '#4B5563',
  gray700: '#374151',
  gray800: '#1F2937',
  gray900: '#111827',

  // Role colors
  parentColor: '#0EA5E9',
  hospitalColor: '#10B981',
  adminColor: '#8B5CF6',
  // Aliases used across screens
  parent: '#0EA5E9',
  hospital: '#10B981',
  admin: '#8B5CF6',

  // Backgrounds
  background: '#F0F9FF',
  cardBackground: '#FFFFFF',
  inputBackground: '#F8FAFC',
  tabBarBackground: '#FFFFFF',

  // Shadows
  shadowColor: '#000000',
  transparent: 'transparent',
};

export const Typography = {
  fontFamily: {
    regular: 'System',
    medium: 'System',
    semibold: 'System',
    bold: 'System',
  },
  fontSize: {
    xs: 11,
    sm: 13,
    base: 15,
    md: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 28,
    '4xl': 32,
    '5xl': 40,
  },
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
  '5xl': 64,
};

export const BorderRadius = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 18,
  '2xl': 24,
  full: 9999,
};

export const Shadows = {
  sm: {
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  lg: {
    shadowColor: Colors.shadowColor,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
};
