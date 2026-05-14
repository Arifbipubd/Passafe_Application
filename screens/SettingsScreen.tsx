import { useState, useCallback } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Alert, Switch } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { STORAGE_KEY } from './PasswordsScreen';
import { PIN_KEY } from './SetPinScreen';
import { useTheme } from '../ThemeContext';

type Props = {
  navigation: NativeStackNavigationProp<any>;
};

export default function SettingsScreen({ navigation }: Props) {
  const { colors, theme, toggleTheme } = useTheme();
  const [count, setCount] = useState(0);
  const [pinEnabled, setPinEnabled] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    setCount(stored ? JSON.parse(stored).length : 0);
    const pin = await AsyncStorage.getItem(PIN_KEY);
    setPinEnabled(!!pin);
  };

  const handleRemovePin = () => {
    Alert.alert(
      'Remove PIN',
      'Are you sure you want to remove the PIN lock?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.removeItem(PIN_KEY);
            setPinEnabled(false);
          },
        },
      ]
    );
  };

  const handleClearAll = () => {
    Alert.alert(
      'Clear All Passwords',
      'This will permanently delete all saved passwords. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.removeItem(STORAGE_KEY);
            setCount(0);
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.heading, { color: colors.text }]}>Settings</Text>

      {/* Appearance */}
      <View style={[styles.card, { backgroundColor: colors.card }]}>
        <View style={styles.row}>
          <Ionicons name={theme === 'dark' ? 'moon' : 'sunny'} size={20} color={colors.primary} />
          <Text style={[styles.rowLabel, { color: colors.text }]}>Dark Mode</Text>
          <Switch
            value={theme === 'dark'}
            onValueChange={toggleTheme}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor="#fff"
          />
        </View>
      </View>

      {/* PIN Lock */}
      <View style={[styles.card, { backgroundColor: colors.card }]}>
        <TouchableOpacity style={styles.row} onPress={() => navigation.navigate('SetPin')}>
          <Ionicons name="keypad-outline" size={20} color={colors.primary} />
          <Text style={[styles.rowLabel, { color: colors.text }]}>App PIN</Text>
          <Text style={[styles.rowValue, { color: pinEnabled ? colors.primary : colors.subtext }]}>
            {pinEnabled ? 'On' : 'Off'}
          </Text>
          <Ionicons name="chevron-forward" size={16} color={colors.subtext} />
        </TouchableOpacity>
        {pinEnabled && (
          <>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <TouchableOpacity style={styles.row} onPress={handleRemovePin}>
              <Ionicons name="close-circle-outline" size={20} color="#ef4444" />
              <Text style={[styles.rowLabel, { color: '#ef4444' }]}>Remove PIN</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      {/* Stats */}
      <View style={[styles.card, { backgroundColor: colors.card }]}>
        <View style={styles.row}>
          <Ionicons name="key" size={20} color={colors.primary} />
          <Text style={[styles.rowLabel, { color: colors.text }]}>Saved Passwords</Text>
          <Text style={[styles.rowValue, { color: colors.subtext }]}>{count}</Text>
        </View>
      </View>

      {/* Danger */}
      <View style={[styles.card, { backgroundColor: colors.card }]}>
        <TouchableOpacity style={styles.row} onPress={handleClearAll}>
          <Ionicons name="trash" size={20} color="#ef4444" />
          <Text style={[styles.rowLabel, { color: '#ef4444' }]}>Clear All Passwords</Text>
        </TouchableOpacity>
      </View>

      <Text style={[styles.note, { color: colors.subtext }]}>
        Passafe stores passwords locally on your device only. Nothing is sent to the cloud.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, paddingTop: 48 },
  heading: { fontSize: 28, fontWeight: 'bold', marginBottom: 32 },
  card: { borderRadius: 12, paddingHorizontal: 16, marginBottom: 16 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, gap: 12 },
  rowLabel: { flex: 1, fontSize: 15, fontWeight: '500' },
  rowValue: { fontSize: 15, fontWeight: '600' },
  divider: { height: 1 },
  note: { fontSize: 13, textAlign: 'center', marginTop: 16, lineHeight: 20 },
});
