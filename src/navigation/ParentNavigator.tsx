// ──────────────────────────────────────────────────────────────
// Parent Navigator – Bottom Tabs + Stack
// ──────────────────────────────────────────────────────────────
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Platform, View, Text } from 'react-native';
import { Colors, Typography } from '../theme';
import { useNotificationStore } from '../store/notificationStore';

// Screens
import ParentDashboardScreen from '../screens/parent/ParentDashboardScreen';
import ChildrenListScreen from '../screens/parent/ChildrenListScreen';
import AddChildScreen from '../screens/parent/AddChildScreen';
import EditChildScreen from '../screens/parent/EditChildScreen';
import ChildDetailScreen from '../screens/parent/ChildDetailScreen';
import VaccinationScheduleScreen from '../screens/parent/VaccinationScheduleScreen';
import VaccinationDetailScreen from '../screens/parent/VaccinationDetailScreen';
import AddVaccinationRecordScreen from '../screens/parent/AddVaccinationRecordScreen';
import NearbyHospitalsScreen from '../screens/parent/NearbyHospitalsScreen';
import HospitalDetailScreen from '../screens/parent/HospitalDetailScreen';
import AwarenessScreen from '../screens/parent/AwarenessScreen';
import AwarenessArticleScreen from '../screens/parent/AwarenessArticleScreen';
import NotificationsScreen from '../screens/parent/NotificationsScreen';
import ProfileScreen from '../screens/parent/ProfileScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// ── Tab icons helper ──
function tabIcon(name: string, focused: boolean, size: number) {
  const iconMap: Record<string, [string, string]> = {
    Home:      ['home', 'home-outline'],
    Children:  ['people', 'people-outline'],
    Schedule:  ['calendar', 'calendar-outline'],
    Hospitals: ['location', 'location-outline'],
    Awareness: ['book', 'book-outline'],
  };
  const [active, inactive] = iconMap[name] ?? ['ellipse', 'ellipse-outline'];
  return (
    <Ionicons
      name={(focused ? active : inactive) as any}
      size={size}
      color={focused ? Colors.primary : Colors.gray400}
    />
  );
}

// ── Bottom Tabs ──
const ParentTabs: React.FC = () => {
  const { unreadCount } = useNotificationStore();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, size }) => tabIcon(route.name, focused, size),
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.gray400,
        tabBarStyle: {
          backgroundColor: Colors.white,
          borderTopColor: Colors.gray100,
          borderTopWidth: 1,
          height: Platform.OS === 'ios' ? 88 : 64,
          paddingBottom: Platform.OS === 'ios' ? 24 : 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
        headerShown: false,
      })}
    >
      <Tab.Screen name="Home" component={ParentDashboardScreen} />
      <Tab.Screen name="Children" component={ChildrenListScreen} />
      <Tab.Screen name="Schedule" component={VaccinationScheduleScreen} />
      <Tab.Screen name="Hospitals" component={NearbyHospitalsScreen} />
      <Tab.Screen name="Awareness" component={AwarenessScreen} />
    </Tab.Navigator>
  );
};

// ── Full Parent Stack ──
const ParentNavigator: React.FC = () => (
  <Stack.Navigator
    screenOptions={{
      headerStyle: { backgroundColor: Colors.white },
      headerTintColor: Colors.gray900,
      headerTitleStyle: { fontWeight: '700', fontSize: Typography.fontSize.lg },
      headerShadowVisible: false,
    }}
  >
    <Stack.Screen name="ParentTabs" component={ParentTabs} options={{ headerShown: false }} />
    <Stack.Screen name="AddChild" component={AddChildScreen} options={{ title: 'Add Child' }} />
    <Stack.Screen name="EditChild" component={EditChildScreen} options={{ headerShown: false }} />
    <Stack.Screen name="ChildDetail" component={ChildDetailScreen} options={{ headerShown: false }} />
    <Stack.Screen name="VaccinationDetail" component={VaccinationDetailScreen} options={{ headerShown: false }} />
    <Stack.Screen name="AddVaccinationRecord" component={AddVaccinationRecordScreen} options={{ headerShown: false }} />
    <Stack.Screen name="HospitalDetail" component={HospitalDetailScreen} options={{ headerShown: false }} />
    <Stack.Screen name="AwarenessArticle" component={AwarenessArticleScreen} options={{ headerShown: false }} />
    <Stack.Screen name="Notifications" component={NotificationsScreen} options={{ headerShown: false }} />
    <Stack.Screen name="Profile" component={ProfileScreen} options={{ title: 'My Profile' }} />
  </Stack.Navigator>
);

export default ParentNavigator;
