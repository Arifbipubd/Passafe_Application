import { useState, useCallback, useRef, useEffect } from 'react';
import {
  StyleSheet, Text, View, FlatList, TouchableOpacity,
  TextInput, Animated, Alert, PanResponder,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../ThemeContext';
import { CATEGORIES, getCategoryById } from '../constants/categories';

export type Password = {
  id: string;
  site: string;
  username: string;
  password: string;
  createdAt: string;
  icon?: string;
  category?: string;
  favorite?: boolean;
  notes?: string;
};

type Props = {
  navigation: NativeStackNavigationProp<any>;
};

type SortMode = 'az' | 'newest';

export const STORAGE_KEY = 'passafe_passwords';

const AVATAR_COLORS = ['#4f46e5', '#7c3aed', '#db2777', '#dc2626', '#d97706', '#059669', '#0284c7'];
const DELETE_WIDTH = 76;

function avatarColor(site: string) {
  return AVATAR_COLORS[site.charCodeAt(0) % AVATAR_COLORS.length];
}

function EntryAvatar({ icon, site, color }: { icon?: string; site: string; color: string }) {
  return (
    <View style={[styles.avatar, { backgroundColor: color }]}>
      {icon
        ? <Ionicons name={icon as any} size={22} color="#fff" />
        : <Text style={styles.avatarText}>{site[0].toUpperCase()}</Text>
      }
    </View>
  );
}

function SwipeableRow({ onDelete, children }: { onDelete: () => void; children: React.ReactNode }) {
  const translateX = useRef(new Animated.Value(0)).current;

  const deleteOpacity = translateX.interpolate({
    inputRange: [-DELETE_WIDTH, -20, 0],
    outputRange: [1, 0.4, 0],
    extrapolate: 'clamp',
  });

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) =>
        Math.abs(g.dx) > 8 && Math.abs(g.dy) < Math.abs(g.dx),
      onPanResponderMove: (_, g) => {
        translateX.setValue(Math.max(-DELETE_WIDTH * 1.1, Math.min(0, g.dx)));
      },
      onPanResponderRelease: (_, g) => {
        if (g.dx < -(DELETE_WIDTH * 0.45)) {
          Animated.spring(translateX, { toValue: -DELETE_WIDTH, useNativeDriver: true }).start();
        } else {
          Animated.spring(translateX, { toValue: 0, useNativeDriver: true }).start();
        }
      },
    })
  ).current;

  return (
    <View>
      <Animated.View style={[styles.deleteBtn, { opacity: deleteOpacity }]}>
        <TouchableOpacity style={styles.deleteBtnTouch} onPress={onDelete}>
          <Ionicons name="trash-outline" size={22} color="#fff" />
        </TouchableOpacity>
      </Animated.View>
      <Animated.View {...panResponder.panHandlers} style={{ transform: [{ translateX }] }}>
        {children}
      </Animated.View>
    </View>
  );
}

const DROPDOWN_ITEMS = CATEGORIES.length + 1;

export default function PasswordsScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const [passwords, setPasswords] = useState<Password[]>([]);
  const [search, setSearch] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('newest');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);

  const animValues = useRef(
    Array.from({ length: DROPDOWN_ITEMS }, () => ({
      opacity: new Animated.Value(0),
      y: new Animated.Value(-10),
    }))
  ).current;

  useEffect(() => {
    if (filterOpen) {
      animValues.forEach(v => { v.opacity.setValue(0); v.y.setValue(-10); });
      Animated.stagger(50,
        animValues.map(v =>
          Animated.parallel([
            Animated.timing(v.opacity, { toValue: 1, duration: 220, useNativeDriver: true }),
            Animated.timing(v.y, { toValue: 0, duration: 220, useNativeDriver: true }),
          ])
        )
      ).start();
    }
  }, [filterOpen]);

  const openFilter = () => setFilterOpen(true);

  const closeFilter = (callback?: () => void) => {
    Animated.parallel(
      animValues.map(v =>
        Animated.timing(v.opacity, { toValue: 0, duration: 130, useNativeDriver: true })
      )
    ).start(() => { setFilterOpen(false); callback?.(); });
  };

  const selectCategory = (id: string | null) => closeFilter(() => setActiveCategory(id));

  useFocusEffect(useCallback(() => { loadPasswords(); }, []));

  const loadPasswords = async () => {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    setPasswords(stored ? JSON.parse(stored) : []);
  };

  const confirmDelete = (item: Password) => {
    Alert.alert(
      'Delete Password',
      `Remove ${item.site} from your vault?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const updated = passwords.filter(p => p.id !== item.id);
            await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
            setPasswords(updated);
          },
        },
      ]
    );
  };

  const sorted = [...passwords].sort((a, b) => {
    if (a.favorite && !b.favorite) return -1;
    if (!a.favorite && b.favorite) return 1;
    return sortMode === 'az'
      ? a.site.toLowerCase().localeCompare(b.site.toLowerCase())
      : Number(b.id) - Number(a.id);
  });

  const filtered = sorted.filter(p => {
    const matchesSearch =
      p.site.toLowerCase().includes(search.toLowerCase()) ||
      p.username.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = activeCategory ? p.category === activeCategory : true;
    return matchesSearch && matchesCategory;
  });

  const activeCat = getCategoryById(activeCategory ?? undefined);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>

      {/* Search + Sort + Filter */}
      <View style={styles.topRow}>
        <View style={[styles.searchRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="search" size={18} color={colors.placeholder} style={styles.searchIcon} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search..."
            placeholderTextColor={colors.placeholder}
            value={search}
            onChangeText={setSearch}
          />
        </View>
        <TouchableOpacity
          style={[styles.iconBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={() => setSortMode(m => m === 'az' ? 'newest' : 'az')}
        >
          <Ionicons name={sortMode === 'az' ? 'text' : 'time-outline'} size={18} color={colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.iconBtn,
            {
              backgroundColor: activeCategory ? activeCat?.color : colors.card,
              borderColor: activeCategory ? activeCat?.color ?? colors.border : colors.border,
            },
          ]}
          onPress={filterOpen ? () => closeFilter() : openFilter}
        >
          <Ionicons
            name={filterOpen ? 'close' : 'funnel-outline'}
            size={18}
            color={activeCategory ? '#fff' : colors.primary}
          />
        </TouchableOpacity>
      </View>

      {/* Animated dropdown */}
      {filterOpen && (
        <View style={[styles.dropdown, { backgroundColor: colors.card }]}>
          <Animated.View style={{ opacity: animValues[0].opacity, transform: [{ translateY: animValues[0].y }] }}>
            <TouchableOpacity style={styles.dropdownItem} onPress={() => selectCategory(null)}>
              <View style={[styles.dropdownIcon, { backgroundColor: activeCategory === null ? colors.primary + '22' : colors.border }]}>
                <Ionicons name="apps-outline" size={16} color={activeCategory === null ? colors.primary : colors.subtext} />
              </View>
              <Text style={[styles.dropdownLabel, { color: colors.text }]}>All</Text>
              {activeCategory === null && <Ionicons name="checkmark" size={16} color={colors.primary} />}
            </TouchableOpacity>
            <View style={[styles.dropdownDivider, { backgroundColor: colors.border }]} />
          </Animated.View>
          {CATEGORIES.map((cat, i) => {
            const isActive = activeCategory === cat.id;
            return (
              <Animated.View key={cat.id} style={{ opacity: animValues[i + 1].opacity, transform: [{ translateY: animValues[i + 1].y }] }}>
                <TouchableOpacity style={styles.dropdownItem} onPress={() => selectCategory(isActive ? null : cat.id)}>
                  <View style={[styles.dropdownIcon, { backgroundColor: isActive ? cat.color + '22' : colors.border }]}>
                    <Ionicons name={cat.icon as any} size={16} color={isActive ? cat.color : colors.subtext} />
                  </View>
                  <Text style={[styles.dropdownLabel, { color: colors.text }]}>{cat.label}</Text>
                  {isActive && <Ionicons name="checkmark" size={16} color={cat.color} />}
                </TouchableOpacity>
                {i < CATEGORIES.length - 1 && (
                  <View style={[styles.dropdownDivider, { backgroundColor: colors.border }]} />
                )}
              </Animated.View>
            );
          })}
        </View>
      )}

      {filterOpen && (
        <TouchableOpacity style={styles.backdrop} onPress={() => closeFilter()} activeOpacity={1} />
      )}

      {filtered.length === 0 && (
        <View style={styles.emptyContainer}>
          <Ionicons name="key-outline" size={48} color={colors.border} />
          <Text style={[styles.empty, { color: colors.subtext }]}>
            {search || activeCategory ? 'No results found.' : 'No passwords saved yet.'}
          </Text>
        </View>
      )}

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const cat = getCategoryById(item.category);
          return (
            <SwipeableRow onDelete={() => confirmDelete(item)}>
              <TouchableOpacity
                style={[styles.item, { backgroundColor: colors.card }]}
                onPress={() => navigation.navigate('Detail', { entry: item })}
              >
                <EntryAvatar icon={item.icon} site={item.site} color={avatarColor(item.site)} />
                <View style={styles.itemText}>
                  <Text style={[styles.itemSite, { color: colors.text }]}>{item.site}</Text>
                  <Text style={[styles.itemUsername, { color: colors.subtext }]}>{item.username}</Text>
                </View>
                {item.favorite && (
                  <Ionicons name="star" size={14} color="#f59e0b" style={{ marginRight: 4 }} />
                )}
                {cat && (
                  <View style={[styles.categoryBadge, { backgroundColor: cat.color + '20' }]}>
                    <Ionicons name={cat.icon as any} size={11} color={cat.color} />
                    <Text style={[styles.categoryBadgeText, { color: cat.color }]}>{cat.label}</Text>
                  </View>
                )}
                <Ionicons name="chevron-forward" size={18} color={colors.placeholder} />
              </TouchableOpacity>
            </SwipeableRow>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 16 },
  topRow: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: 16, marginBottom: 12, gap: 10,
  },
  searchRow: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    borderRadius: 12, paddingHorizontal: 12, borderWidth: 1,
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, paddingVertical: 12, fontSize: 15 },
  iconBtn: {
    width: 44, height: 44, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center', borderWidth: 1,
  },
  dropdown: {
    position: 'absolute', top: 72, left: 16, right: 16,
    borderRadius: 16, zIndex: 200,
    shadowColor: '#000', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14, shadowRadius: 14, elevation: 10, overflow: 'hidden',
  },
  dropdownItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 12, gap: 12,
  },
  dropdownIcon: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  dropdownLabel: { flex: 1, fontSize: 15, fontWeight: '500' },
  dropdownDivider: { height: 1, marginHorizontal: 16 },
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 100 },
  emptyContainer: { alignItems: 'center', marginTop: 60, gap: 12 },
  empty: { fontSize: 15 },
  list: { paddingHorizontal: 16, gap: 10, paddingTop: 4 },
  item: {
    borderRadius: 12, padding: 14,
    flexDirection: 'row', alignItems: 'center', gap: 4,
  },
  avatar: {
    width: 42, height: 42, borderRadius: 21,
    alignItems: 'center', justifyContent: 'center', marginRight: 8,
  },
  avatarText: { color: '#fff', fontWeight: 'bold', fontSize: 18 },
  itemText: { flex: 1 },
  itemSite: { fontSize: 15, fontWeight: '600' },
  itemUsername: { fontSize: 13, marginTop: 2 },
  categoryBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, marginRight: 4,
  },
  categoryBadgeText: { fontSize: 11, fontWeight: '700' },
  deleteBtn: {
    position: 'absolute', right: 0, top: 0, bottom: 0,
    width: DELETE_WIDTH, backgroundColor: '#ef4444', borderRadius: 12,
  },
  deleteBtnTouch: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
