import { useState, useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import { ThemeProvider, useTheme } from './ThemeContext';
import LockScreen from './screens/LockScreen';
import PasswordsScreen from './screens/PasswordsScreen';
import DetailScreen from './screens/DetailScreen';
import EditScreen from './screens/EditScreen';
import AddScreen from './screens/AddScreen';
import SettingsScreen from './screens/SettingsScreen';
import SetPinScreen from './screens/SetPinScreen';

const Tab = createBottomTabNavigator();
const PasswordsStack = createNativeStackNavigator();
const SettingsStack = createNativeStackNavigator();

function PasswordsNavigator() {
  const { colors } = useTheme();
  return (
    <PasswordsStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.card },
        headerTintColor: colors.text,
      }}
    >
      <PasswordsStack.Screen name="PasswordsList" component={PasswordsScreen} options={{ title: 'Passwords' }} />
      <PasswordsStack.Screen name="Detail" component={DetailScreen} options={{ title: 'Password Details' }} />
      <PasswordsStack.Screen name="Edit" component={EditScreen} options={{ title: 'Edit Password' }} />
    </PasswordsStack.Navigator>
  );
}

function SettingsNavigator() {
  const { colors } = useTheme();
  return (
    <SettingsStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.card },
        headerTintColor: colors.text,
      }}
    >
      <SettingsStack.Screen name="SettingsMain" component={SettingsScreen} options={{ title: 'Settings' }} />
      <SettingsStack.Screen name="SetPin" component={SetPinScreen} options={{ title: 'Set PIN' }} />
    </SettingsStack.Navigator>
  );
}

function AppNavigator() {
  const { colors } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          const icons: Record<string, string> = {
            Passwords: 'key',
            Add: 'add-circle',
            Settings: 'settings',
          };
          return <Ionicons name={icons[route.name] as any} size={size} color={color} />;
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.subtext,
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
        headerShown: false,
      })}
    >
      <Tab.Screen name="Passwords" component={PasswordsNavigator} />
      <Tab.Screen name="Add" component={AddScreen} />
      <Tab.Screen name="Settings" component={SettingsNavigator} />
    </Tab.Navigator>
  );
}

function AppContent() {
  const [isLocked, setIsLocked] = useState(true);
  const appState = useRef(AppState.currentState);

  useEffect(() => {
    const sub = AppState.addEventListener('change', next => {
      if (appState.current === 'active' && next === 'background') setIsLocked(true);
      appState.current = next;
    });
    return () => sub.remove();
  }, []);

  if (isLocked) return <LockScreen onUnlock={() => setIsLocked(false)} />;

  return (
    <NavigationContainer>
      <AppNavigator />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
