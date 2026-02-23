// ──────────────────────────────────────────────────────────────
// Root Navigator – handles auth state and role-based routing
// ──────────────────────────────────────────────────────────────
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { LoadingScreen } from '../components/common';
import { useAuthStore } from '../store/authStore';
import { Colors } from '../theme';
import { testSupabaseConnection } from '../services/supabase';
import AuthNavigator from './AuthNavigator';
import ParentNavigator from './ParentNavigator';
import HospitalNavigator from './HospitalNavigator';
import AdminNavigator from './AdminNavigator';

const RootStack = createStackNavigator();

const AppNavigator: React.FC = () => {
  const { user, initialized, loading, initialize } = useAuthStore();

  useEffect(() => {
    initialize();
    // Test Supabase connection on startup
    testSupabaseConnection().then(({ ok, latencyMs, error }) => {
      if (ok) {
        console.log(`✅ Supabase connected (${latencyMs}ms)`);
      } else {
        console.warn(`❌ Supabase connection failed: ${error}`);
      }
    });
  }, []);

  if (!initialized || loading) {
    return <LoadingScreen message="Starting up..." />;
  }

  return (
    <NavigationContainer>
      <StatusBar style="auto" />
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {!user ? (
          <RootStack.Screen name="Auth" component={AuthNavigator} />
        ) : user.role === 'parent' ? (
          <RootStack.Screen name="Parent" component={ParentNavigator} />
        ) : user.role === 'hospital' ? (
          <RootStack.Screen name="Hospital" component={HospitalNavigator} />
        ) : (
          <RootStack.Screen name="Admin" component={AdminNavigator} />
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
