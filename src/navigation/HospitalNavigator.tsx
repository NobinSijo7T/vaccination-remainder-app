// ──────────────────────────────────────────────────────────────
// Hospital Navigator – Bottom Tabs + Stack
// ──────────────────────────────────────────────────────────────
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Platform } from 'react-native';
import { Colors, Typography } from '../theme';

import HospitalDashboardScreen from '../screens/hospital/HospitalDashboardScreen';
import HospitalProfileScreen from '../screens/hospital/HospitalProfileScreen';
import AppointmentsScreen from '../screens/hospital/AppointmentsScreen';
import ChildRecordsScreen from '../screens/hospital/ChildRecordsScreen';
import HospitalReportsScreen from '../screens/hospital/HospitalReportsScreen';
import ChildRecordDetailScreen from '../screens/hospital/ChildRecordDetailScreen';
import AddVaccinationEntryScreen from '../screens/hospital/AddVaccinationEntryScreen';
import GenerateCertificateScreen from '../screens/hospital/GenerateCertificateScreen';
import AppointmentDetailScreen from '../screens/hospital/AppointmentDetailScreen';
import ProfileScreen from '../screens/parent/ProfileScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

function tabIcon(name: string, focused: boolean, size: number) {
  const iconMap: Record<string, [string, string]> = {
    Dashboard:    ['grid', 'grid-outline'],
    Appointments: ['calendar', 'calendar-outline'],
    Records:      ['people', 'people-outline'],
    Reports:      ['bar-chart', 'bar-chart-outline'],
    Profile:      ['person', 'person-outline'],
  };
  const [active, inactive] = iconMap[name] ?? ['ellipse', 'ellipse-outline'];
  return (
    <Ionicons
      name={(focused ? active : inactive) as any}
      size={size}
      color={focused ? Colors.hospitalColor : Colors.gray400}
    />
  );
}

const HospitalTabs: React.FC = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      tabBarIcon: ({ focused, size }) => tabIcon(route.name, focused, size),
      tabBarActiveTintColor: Colors.hospitalColor,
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
    <Tab.Screen name="Dashboard" component={HospitalDashboardScreen} />
    <Tab.Screen name="Appointments" component={AppointmentsScreen} />
    <Tab.Screen name="Records" component={ChildRecordsScreen} />
    <Tab.Screen name="Reports" component={HospitalReportsScreen} />
    <Tab.Screen name="Profile" component={HospitalProfileScreen} />
  </Tab.Navigator>
);

const HospitalNavigator: React.FC = () => (
  <Stack.Navigator
    screenOptions={{
      headerStyle: { backgroundColor: Colors.white },
      headerTintColor: Colors.gray900,
      headerTitleStyle: { fontWeight: '700', fontSize: Typography.fontSize.lg },
      headerShadowVisible: false,
    }}
  >
    <Stack.Screen name="HospitalTabs" component={HospitalTabs} options={{ headerShown: false }} />
    <Stack.Screen name="ChildRecordDetail" component={ChildRecordDetailScreen} options={{ title: 'Child Record' }} />
    <Stack.Screen name="AddVaccinationEntry" component={AddVaccinationEntryScreen} options={{ title: 'Add Vaccination' }} />
    <Stack.Screen name="GenerateCertificate" component={GenerateCertificateScreen} options={{ title: 'Generate Certificate' }} />
    <Stack.Screen name="AppointmentDetail" component={AppointmentDetailScreen} options={{ title: 'Appointment' }} />
    <Stack.Screen name="HospitalProfile" component={ProfileScreen} options={{ title: 'Profile' }} />
  </Stack.Navigator>
);

export default HospitalNavigator;
