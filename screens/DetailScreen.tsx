import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Alert } from 'react-native';
import { RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { Password, STORAGE_KEY } from './PasswordsScreen';
import { useTheme } from '../ThemeContext';
import { getCategoryById } from '../constants/categories';

type Props = {
  navigation: NativeStackNavigationProp<any>;
  route: RouteProp<any>;
};

type CopiedField = 'username' | 'password' | null;

export default function DetailScreen({ navigation, route }: Props) {
  const { colors } = useTheme();
  const entry: Password = (route.params as any).entry;
  const [showPassword, setShowPassword] = useState(false);
  const [copiedField, setCopiedField] = useState<CopiedField>(null);
  const [isFavorite, setIsFavorite] = useState(entry.favorite ?? false);

  useEffect(() => {
    const toggleFavorite = async () => {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (!stored) return;
      const all: Password[] = JSON.parse(stored);
      const next = !isFavorite;
      const updated = all.map(p => p.id === entry.id ? { ...p, favorite: next } : p);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setIsFavorite(next);
    };

    navigation.setOptions({
      headerRight: () => (
        <View style={{ flexDirection: 'row', gap: 4 }}>
          <TouchableOpacity
            onPress={toggleFavorite}
            style={{ width: 36, height: 36, alignItems: 'center', justifyContent: 'center' }}
          >
            <Ionicons name={isFavorite ? 'star' : 'star-outline'} size={22} color="#f59e0b" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigation.navigate('Edit', { entry })}
            style={{ width: 36, height: 36, alignItems: 'center', justifyContent: 'center' }}
          >
            <Ionicons name="create-outline" size={24} color={colors.primary} />
          </TouchableOpacity>
        </View>
      ),
    });
  }, [colors, isFavorite]);

  const handleCopy = async (text: string, field: CopiedField) => {
    await Clipboard.setStringAsync(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Password',
      `Remove ${entry.site} from your vault?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const stored = await AsyncStorage.getItem(STORAGE_KEY);
            if (stored) {
              const all: Password[] = JSON.parse(stored);
              const updated = all.filter(p => p.id !== entry.id);
              await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
            }
            navigation.goBack();
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
        {entry.icon
          ? <Ionicons name={entry.icon as any} size={36} color="#fff" />
          : <Text style={styles.avatarText}>{entry.site[0].toUpperCase()}</Text>
        }
      </View>
      <Text style={[styles.siteName, { color: colors.text }]}>{entry.site}</Text>
      {(() => {
        const cat = getCategoryById(entry.category);
        return cat ? (
          <View style={[styles.categoryBadge, { backgroundColor: cat.color + '20' }]}>
            <Ionicons name={cat.icon as any} size={12} color={cat.color} />
            <Text style={[styles.categoryBadgeText, { color: cat.color }]}>{cat.label}</Text>
          </View>
        ) : null;
      })()}
      <Text style={[styles.createdAt, { color: colors.subtext }]}>Added {entry.createdAt}</Text>

      <View style={[styles.card, { backgroundColor: colors.card }]}>

        {/* Username */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.subtext }]}>USERNAME</Text>
          <View style={styles.valueRow}>
            <Text style={[styles.value, { color: colors.text }]}>{entry.username}</Text>
            <TouchableOpacity onPress={() => handleCopy(entry.username, 'username')} style={styles.iconButton}>
              {copiedField === 'username'
                ? <Text style={styles.copiedBadge}>Copied!</Text>
                : <Ionicons name="copy-outline" size={18} color={colors.subtext} />
              }
            </TouchableOpacity>
          </View>
        </View>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        {/* Password */}
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.subtext }]}>PASSWORD</Text>
          <View style={styles.valueRow}>
            <Text style={[styles.value, { color: colors.text }]}>
              {showPassword ? entry.password : '••••••••••'}
            </Text>
            <TouchableOpacity onPress={() => setShowPassword(p => !p)} style={styles.iconButton}>
              <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={18} color={colors.subtext} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleCopy(entry.password, 'password')} style={styles.iconButton}>
              {copiedField === 'password'
                ? <Text style={styles.copiedBadge}>Copied!</Text>
                : <Ionicons name="copy-outline" size={18} color={colors.subtext} />
              }
            </TouchableOpacity>
          </View>
        </View>

        {/* Notes */}
        {entry.notes ? (
          <>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <View style={styles.field}>
              <Text style={[styles.label, { color: colors.subtext }]}>NOTES</Text>
              <Text style={[styles.value, styles.notesValue, { color: colors.text }]}>{entry.notes}</Text>
            </View>
          </>
        ) : null}

      </View>

      <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
        <Ionicons name="trash" size={18} color="#ef4444" />
        <Text style={styles.deleteText}>Delete Password</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', padding: 24 },
  avatar: {
    width: 72, height: 72, borderRadius: 36,
    alignItems: 'center', justifyContent: 'center',
    marginTop: 24, marginBottom: 12,
  },
  avatarText: { color: '#fff', fontWeight: 'bold', fontSize: 32 },
  categoryBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, marginTop: 6,
  },
  categoryBadgeText: { fontSize: 12, fontWeight: '700' },
  siteName: { fontSize: 24, fontWeight: 'bold' },
  createdAt: { fontSize: 13, marginTop: 4, marginBottom: 32 },
  card: { borderRadius: 16, width: '100%', padding: 20 },
  field: { paddingVertical: 8 },
  label: { fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 6 },
  valueRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  value: { fontSize: 16, flex: 1 },
  notesValue: { lineHeight: 22 },
  iconButton: { padding: 4 },
  copiedBadge: { fontSize: 12, fontWeight: '700', color: '#10b981' },
  divider: { height: 1, marginVertical: 4 },
  deleteButton: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    marginTop: 32, padding: 14,
  },
  deleteText: { color: '#ef4444', fontSize: 16, fontWeight: '500' },
});
