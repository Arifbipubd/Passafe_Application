import { useEffect, useState, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Animated } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../ThemeContext';
import { PIN_KEY } from './SetPinScreen';

const PIN_LENGTH = 4;
const PAD_DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

type Props = { onUnlock: () => void };

export default function LockScreen({ onUnlock }: Props) {
  const { colors } = useTheme();
  const [storedPin, setStoredPin] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [bioError, setBioError] = useState('');
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    init();
  }, []);

  const init = async () => {
    const saved = await AsyncStorage.getItem(PIN_KEY);
    setStoredPin(saved);
    setLoading(false);
    if (!saved) checkBiometrics();
  };

  const checkBiometrics = async () => {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const enrolled = await LocalAuthentication.isEnrolledAsync();
    if (!hasHardware || !enrolled) { onUnlock(); return; }
    authenticate();
  };

  const authenticate = async () => {
    setBioError('');
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Unlock Passafe',
      fallbackLabel: 'Use Passcode',
    });
    if (result.success) onUnlock();
    else setBioError('Authentication failed. Try again.');
  };

  const shake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  };

  const handlePinPress = (digit: string) => {
    if (pin.length >= PIN_LENGTH) return;
    const newPin = pin + digit;
    setPin(newPin);
    if (newPin.length === PIN_LENGTH) {
      if (newPin === storedPin) {
        onUnlock();
      } else {
        shake();
        setPinError('Wrong PIN. Try again.');
        setTimeout(() => { setPin(''); setPinError(''); }, 700);
      }
    }
  };

  const handleDelete = () => {
    setPin(p => p.slice(0, -1));
    setPinError('');
  };

  if (loading) return <View style={[styles.container, { backgroundColor: colors.background }]} />;

  if (storedPin) {
    const dots = Array.from({ length: PIN_LENGTH }, (_, i) => i < pin.length);
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.iconWrapper, { backgroundColor: colors.primary + '20' }]}>
          <Ionicons name="lock-closed" size={36} color={colors.primary} />
        </View>
        <Text style={[styles.title, { color: colors.text }]}>Passafe</Text>
        <Text style={[styles.subtitle, { color: colors.subtext }]}>Enter your PIN</Text>

        <Animated.View style={[styles.dots, { transform: [{ translateX: shakeAnim }] }]}>
          {dots.map((filled, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                { borderColor: pinError ? '#ef4444' : colors.primary },
                filled && { backgroundColor: pinError ? '#ef4444' : colors.primary },
              ]}
            />
          ))}
        </Animated.View>

        <Text style={[styles.pinError, { opacity: pinError ? 1 : 0 }]}>{pinError || ' '}</Text>

        <View style={styles.pad}>
          {PAD_DIGITS.map(d => (
            <TouchableOpacity
              key={d}
              style={[styles.key, { backgroundColor: colors.card }]}
              onPress={() => handlePinPress(d)}
            >
              <Text style={[styles.keyText, { color: colors.text }]}>{d}</Text>
            </TouchableOpacity>
          ))}
          <View style={styles.keyPlaceholder} />
          <TouchableOpacity style={[styles.key, { backgroundColor: colors.card }]} onPress={() => handlePinPress('0')}>
            <Text style={[styles.keyText, { color: colors.text }]}>0</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.keyPlaceholder} onPress={handleDelete}>
            <Ionicons name="backspace-outline" size={26} color={colors.subtext} />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.iconWrapper, { backgroundColor: colors.primary + '20' }]}>
        <Ionicons name="lock-closed" size={48} color={colors.primary} />
      </View>
      <Text style={[styles.title, { color: colors.text }]}>Passafe</Text>
      <Text style={[styles.subtitle, { color: colors.subtext }]}>Your vault is locked</Text>
      {bioError ? <Text style={styles.bioError}>{bioError}</Text> : null}
      <TouchableOpacity style={[styles.button, { backgroundColor: colors.primary }]} onPress={authenticate}>
        <Ionicons name="finger-print" size={20} color="#fff" />
        <Text style={styles.buttonText}>Unlock with Face ID</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  iconWrapper: {
    width: 90, height: 90, borderRadius: 45,
    alignItems: 'center', justifyContent: 'center', marginBottom: 20,
  },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 6 },
  subtitle: { fontSize: 15, marginBottom: 36 },
  dots: { flexDirection: 'row', gap: 20, marginBottom: 10 },
  dot: { width: 16, height: 16, borderRadius: 8, borderWidth: 2 },
  pinError: { color: '#ef4444', fontSize: 13, marginBottom: 20 },
  pad: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: 264,
    gap: 16,
    justifyContent: 'center',
  },
  key: {
    width: 76, height: 76, borderRadius: 38,
    alignItems: 'center', justifyContent: 'center',
  },
  keyText: { fontSize: 24, fontWeight: '400' },
  keyPlaceholder: {
    width: 76, height: 76,
    alignItems: 'center', justifyContent: 'center',
  },
  bioError: { color: '#ef4444', fontSize: 14, marginBottom: 16, textAlign: 'center' },
  button: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingVertical: 16, paddingHorizontal: 32, borderRadius: 16,
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
