// ──────────────────────────────────────────────────────────────
// Admin Navigator – Bottom Tabs + Stack
// ──────────────────────────────────────────────────────────────
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Platform } from 'react-native';
import { Colors, Typography } from '../theme';

import AdminDashboardScreen from '../screens/admin/AdminDashboardScreen';
import UserManagementScreen from '../screens/admin/UserManagementScreen';
import HospitalManagementScreen from '../screens/admin/HospitalManagementScreen';
import SystemAnalyticsScreen from '../screens/admin/SystemAnalyticsScreen';
import NotificationControlScreen from '../screens/admin/NotificationControlScreen';
import UserDetailScreen from '../screens/admin/UserDetailScreen';
import HospitalApprovalScreen from '../screens/admin/HospitalApprovalScreen';
import ProfileScreen from '../screens/parent/ProfileScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

function tabIcon(name: string, focused: boolean, size: number) {
  const iconMap: Record<string, [string, string]> = {
    Dashboard:  ['grid', 'grid-outline'],
    Users:      ['people', 'people-outline'],
    Hospitals:  ['business', 'business-outline'],
    Analytics:  ['analytics', 'analytics-outline'],
    Notify:     ['notifications', 'notifications-outline'],
  };
  const [active, inactive] = iconMap[name] ?? ['ellipse', 'ellipse-outline'];
  return (
    <Ionicons
      name={(focused ? active : inactive) as any}
      size={size}
      color={focused ? Colors.adminColor : Colors.gray400}
    />
  );
}

const AdminTabs: React.FC = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      tabBarIcon: ({ focused, size }) => tabIcon(route.name, focused, size),
      tabBarActiveTintColor: Colors.adminColor,
      tabBarInactiveTintColor: Colors.gray400,
      tabBarStyle: {
        backgroundColor: Colors.white,
        borderTopColor: Colors.gray100,
        borderTopWidth: 1,
        height: Platform.OS === 'ios' ? 88 : 64,
        paddingBottom: Platform.OS === 'ios' ? 24 : 8,
        paddingTop: 8,
      },
      tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      headerShown: false,
    })}
  >
    <Tab.Screen name="Dashboard" component={AdminDashboardScreen} />
    <Tab.Screen name="Users" component={UserManagementScreen} />
    <Tab.Screen name="Hospitals" component={HospitalManagementScreen} />
    <Tab.Screen name="Analytics" component={SystemAnalyticsScreen} />
    <Tab.Screen name="Notify" component={NotificationControlScreen} />
  </Tab.Navigator>
);

const AdminNavigator: React.FC = () => (
  <Stack.Navigator
    screenOptions={{
      headerStyle: { backgroundColor: Colors.white },
      headerTintColor: Colors.gray900,
      headerTitleStyle: { fontWeight: '700', fontSize: Typography.fontSize.lg },
      headerShadowVisible: false,
    }}
  >
    <Stack.Screen name="AdminTabs" component={AdminTabs} options={{ headerShown: false }} />
    <Stack.Screen name="UserDetail" component={UserDetailScreen} options={{ headerShown: false }} />
    <Stack.Screen name="HospitalApproval" component={HospitalApprovalScreen} options={{ headerShown: false }} />
    <Stack.Screen name="AdminProfile" component={ProfileScreen} options={{ title: 'Profile' }} />
  </Stack.Navigator>
);

export default AdminNavigator;
