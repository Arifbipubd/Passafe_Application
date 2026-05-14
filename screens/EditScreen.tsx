import { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { Password, STORAGE_KEY } from './PasswordsScreen';
import { useTheme } from '../ThemeContext';
import { generatePassword, getStrength } from '../utils/generator';
import IconPicker from '../components/IconPicker';
import { CATEGORIES } from '../constants/categories';

type Props = {
  navigation: NativeStackNavigationProp<any>;
  route: RouteProp<any>;
};

export default function EditScreen({ navigation, route }: Props) {
  const { colors } = useTheme();
  const entry: Password = (route.params as any).entry;

  const [site, setSite] = useState(entry.site);
  const [username, setUsername] = useState(entry.username);
  const [password, setPassword] = useState(entry.password);
  const [notes, setNotes] = useState(entry.notes ?? '');
  const [icon, setIcon] = useState(entry.icon ?? '');
  const [category, setCategory] = useState(entry.category ?? '');
  const [showPassword, setShowPassword] = useState(false);
  const [pickerVisible, setPickerVisible] = useState(false);

  const strength = getStrength(password);
  const canSave = site.trim() && username.trim() && password.trim();

  const handleGenerate = () => {
    setPassword(generatePassword(16, true));
    setShowPassword(true);
  };

  const handleSave = async () => {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    if (!stored) return;
    const all: Password[] = JSON.parse(stored);
    const updated = all.map(p =>
      p.id === entry.id
        ? { ...p, site: site.trim(), username: username.trim(), password: password.trim(), notes: notes.trim() || undefined, icon: icon || undefined, category: category || undefined }
        : p
    );
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    navigation.navigate('PasswordsList');
  };

  return (
    <>
      <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>

        {/* Icon selector */}
        <TouchableOpacity style={styles.iconSelector} onPress={() => setPickerVisible(true)}>
          <View style={[styles.iconAvatar, { backgroundColor: colors.primary }]}>
            {icon
              ? <Ionicons name={icon as any} size={32} color="#fff" />
              : <Text style={styles.iconLetter}>{entry.site[0].toUpperCase()}</Text>
            }
          </View>
          <Text style={[styles.iconLabel, { color: colors.subtext }]}>Change Icon</Text>
        </TouchableOpacity>

        <Text style={[styles.label, { color: colors.subtext }]}>Site / App Name</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.card, color: colors.text }]}
          placeholderTextColor={colors.placeholder}
          value={site}
          onChangeText={setSite}
          autoCapitalize="none"
        />

        <Text style={[styles.label, { color: colors.subtext }]}>Username / Email</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.card, color: colors.text }]}
          placeholderTextColor={colors.placeholder}
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Text style={[styles.label, { color: colors.subtext }]}>Password</Text>
        <View style={styles.passwordRow}>
          <TextInput
            style={[styles.input, styles.passwordInput, { backgroundColor: colors.card, color: colors.text }]}
            placeholderTextColor={colors.placeholder}
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
          />
          <TouchableOpacity style={styles.eyeButton} onPress={() => setShowPassword(p => !p)}>
            <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={20} color={colors.subtext} />
          </TouchableOpacity>
        </View>

        {password.length > 0 && (
          <View style={styles.strengthContainer}>
            <View style={[styles.strengthBar, { backgroundColor: colors.border }]}>
              <View style={[styles.strengthFill, { width: strength.width, backgroundColor: strength.color }]} />
            </View>
            <Text style={[styles.strengthLabel, { color: strength.color }]}>{strength.label}</Text>
          </View>
        )}

        <TouchableOpacity style={[styles.generateButton, { borderColor: colors.primary }]} onPress={handleGenerate}>
          <Ionicons name="flash" size={16} color={colors.primary} />
          <Text style={[styles.generateText, { color: colors.primary }]}>Generate New Password</Text>
        </TouchableOpacity>

        {/* Category picker */}
        <Text style={[styles.label, { color: colors.subtext }]}>Category</Text>
        <View style={styles.categoryGrid}>
          {CATEGORIES.map(cat => {
            const isSelected = category === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.categoryChip,
                  { backgroundColor: colors.card, borderColor: colors.border },
                  isSelected && { backgroundColor: cat.color, borderColor: cat.color },
                ]}
                onPress={() => setCategory(isSelected ? '' : cat.id)}
              >
                <Ionicons name={cat.icon as any} size={16} color={isSelected ? '#fff' : colors.subtext} />
                <Text style={[styles.categoryChipText, { color: isSelected ? '#fff' : colors.subtext }]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={[styles.label, { color: colors.subtext }]}>Notes (Optional)</Text>
        <TextInput
          style={[styles.input, styles.notesInput, { backgroundColor: colors.card, color: colors.text }]}
          placeholder="Add any notes..."
          placeholderTextColor={colors.placeholder}
          value={notes}
          onChangeText={setNotes}
          multiline
        />

        <TouchableOpacity
          style={[styles.button, { backgroundColor: canSave ? colors.primary : colors.border }]}
          onPress={handleSave}
          disabled={!canSave}
        >
          <Text style={styles.buttonText}>Save Changes</Text>
        </TouchableOpacity>

      </ScrollView>

      <IconPicker
        visible={pickerVisible}
        selected={icon}
        onSelect={setIcon}
        onClose={() => setPickerVisible(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 24, paddingTop: 32 },
  iconSelector: { alignItems: 'center', marginBottom: 32 },
  iconAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  iconLetter: { color: '#fff', fontWeight: 'bold', fontSize: 32 },
  iconLabel: { fontSize: 13, fontWeight: '600' },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: { borderRadius: 12, padding: 14, fontSize: 15, marginBottom: 20 },
  passwordRow: { position: 'relative' },
  passwordInput: { paddingRight: 48 },
  eyeButton: { position: 'absolute', right: 14, top: 14 },
  strengthContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: -12,
    marginBottom: 16,
  },
  strengthBar: { flex: 1, height: 4, borderRadius: 2, overflow: 'hidden' },
  strengthFill: { height: '100%', borderRadius: 2 },
  strengthLabel: { fontSize: 12, fontWeight: '600', width: 48 },
  generateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderRadius: 12,
    paddingVertical: 12,
    marginBottom: 20,
  },
  generateText: { fontSize: 15, fontWeight: '600' },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 28 },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1,
  },
  categoryChipText: { fontSize: 13, fontWeight: '600' },
  notesInput: { height: 90, textAlignVertical: 'top', paddingTop: 12 },
  button: { paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
