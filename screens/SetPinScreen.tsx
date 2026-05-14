import { useState, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Animated } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../ThemeContext';

export const PIN_KEY = 'passafe_pin';

const PIN_LENGTH = 4;
const PAD_DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

type Props = {
  navigation: NativeStackNavigationProp<any>;
};

export default function SetPinScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const [step, setStep] = useState<'enter' | 'confirm'>('enter');
  const [firstPin, setFirstPin] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const shake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  };

  const handlePress = async (digit: string) => {
    if (pin.length >= PIN_LENGTH) return;
    const newPin = pin + digit;
    setPin(newPin);

    if (newPin.length === PIN_LENGTH) {
      if (step === 'enter') {
        setFirstPin(newPin);
        setTimeout(() => { setStep('confirm'); setPin(''); setError(''); }, 200);
      } else {
        if (newPin === firstPin) {
          await AsyncStorage.setItem(PIN_KEY, newPin);
          navigation.goBack();
        } else {
          shake();
          setError("PINs don't match. Try again.");
          setTimeout(() => { setFirstPin(''); setPin(''); setStep('enter'); setError(''); }, 800);
        }
      }
    }
  };

  const handleDelete = () => {
    setPin(p => p.slice(0, -1));
    setError('');
  };

  const dots = Array.from({ length: PIN_LENGTH }, (_, i) => i < pin.length);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>
        {step === 'enter' ? 'Set New PIN' : 'Confirm PIN'}
      </Text>
      <Text style={[styles.subtitle, { color: colors.subtext }]}>
        {step === 'enter' ? 'Choose a 4-digit PIN' : 'Enter your PIN again to confirm'}
      </Text>

      <Animated.View style={[styles.dots, { transform: [{ translateX: shakeAnim }] }]}>
        {dots.map((filled, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              { borderColor: error ? '#ef4444' : colors.primary },
              filled && { backgroundColor: error ? '#ef4444' : colors.primary },
            ]}
          />
        ))}
      </Animated.View>

      <Text style={[styles.error, { opacity: error ? 1 : 0 }]}>{error || ' '}</Text>

      <View style={styles.pad}>
        {PAD_DIGITS.map(d => (
          <TouchableOpacity
            key={d}
            style={[styles.key, { backgroundColor: colors.card }]}
            onPress={() => handlePress(d)}
          >
            <Text style={[styles.keyText, { color: colors.text }]}>{d}</Text>
          </TouchableOpacity>
        ))}
        <View style={styles.keyPlaceholder} />
        <TouchableOpacity style={[styles.key, { backgroundColor: colors.card }]} onPress={() => handlePress('0')}>
          <Text style={[styles.keyText, { color: colors.text }]}>0</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.keyPlaceholder} onPress={handleDelete}>
          <Ionicons name="backspace-outline" size={26} color={colors.subtext} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 8 },
  subtitle: { fontSize: 14, marginBottom: 40, textAlign: 'center' },
  dots: { flexDirection: 'row', gap: 20, marginBottom: 12 },
  dot: { width: 16, height: 16, borderRadius: 8, borderWidth: 2 },
  error: { color: '#ef4444', fontSize: 13, marginBottom: 28, textAlign: 'center' },
  pad: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: 264,
    gap: 16,
    justifyContent: 'center',
  },
  key: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyText: { fontSize: 24, fontWeight: '400' },
  keyPlaceholder: {
    width: 76,
    height: 76,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
