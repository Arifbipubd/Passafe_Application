import { useState, useMemo } from 'react';
import {
  Modal, View, Text, TextInput, FlatList,
  TouchableOpacity, StyleSheet, Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../ThemeContext';

const ICONS: string[] = [
  // Brand logos
  'logo-github', 'logo-google', 'logo-facebook', 'logo-twitter',
  'logo-instagram', 'logo-linkedin', 'logo-youtube', 'logo-apple',
  'logo-slack', 'logo-reddit', 'logo-dropbox', 'logo-skype',
  'logo-steam', 'logo-twitch', 'logo-xbox', 'logo-playstation',
  'logo-windows', 'logo-npm', 'logo-nodejs', 'logo-javascript',
  'logo-python', 'logo-firebase', 'logo-html5', 'logo-css3',
  'logo-amazon', 'logo-wordpress',
  // Communication
  'mail-outline', 'call-outline', 'chatbubble-outline', 'videocam-outline',
  // Finance
  'card-outline', 'wallet-outline', 'cash-outline', 'bar-chart-outline',
  // Tech
  'laptop-outline', 'phone-portrait-outline', 'desktop-outline',
  'cloud-outline', 'wifi-outline', 'code-slash-outline', 'terminal-outline',
  'game-controller-outline',
  // Security
  'lock-closed-outline', 'shield-outline', 'key-outline', 'finger-print',
  // People & Places
  'person-outline', 'people-outline', 'home-outline', 'business-outline',
  'school-outline', 'briefcase-outline', 'globe-outline', 'map-outline',
  'airplane-outline', 'car-outline',
  // Media & Entertainment
  'musical-notes-outline', 'film-outline', 'tv-outline', 'camera-outline',
  'book-outline', 'newspaper-outline',
  // Shopping & Food
  'cart-outline', 'bag-outline', 'restaurant-outline', 'cafe-outline',
  // Health & Sport
  'heart-outline', 'medical-outline', 'fitness-outline', 'bicycle-outline',
  'barbell-outline', 'football-outline',
  // Misc
  'star-outline', 'gift-outline', 'calendar-outline', 'alarm-outline',
];

const NUM_COLUMNS = 6;
const SCREEN_WIDTH = Dimensions.get('window').width;
const CELL_SIZE = Math.floor((SCREEN_WIDTH - 32 - (NUM_COLUMNS - 1) * 8) / NUM_COLUMNS);

type Props = {
  visible: boolean;
  selected: string;
  onSelect: (icon: string) => void;
  onClose: () => void;
};

export default function IconPicker({ visible, selected, onSelect, onClose }: Props) {
  const { colors } = useTheme();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() =>
    ICONS.filter(icon => icon.toLowerCase().includes(search.toLowerCase())),
    [search]
  );

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={[styles.container, { backgroundColor: colors.background }]}>

        {/* Header */}
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <Text style={[styles.title, { color: colors.text }]}>Choose Icon</Text>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color={colors.subtext} />
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View style={[styles.searchRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="search" size={16} color={colors.placeholder} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search icons..."
            placeholderTextColor={colors.placeholder}
            value={search}
            onChangeText={setSearch}
            autoCapitalize="none"
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={16} color={colors.placeholder} />
            </TouchableOpacity>
          )}
        </View>

        {/* Grid */}
        <FlatList
          data={filtered}
          keyExtractor={item => item}
          numColumns={NUM_COLUMNS}
          contentContainerStyle={styles.grid}
          columnWrapperStyle={styles.row}
          renderItem={({ item }) => {
            const isSelected = item === selected;
            return (
              <TouchableOpacity
                style={[
                  styles.cell,
                  { width: CELL_SIZE, height: CELL_SIZE, backgroundColor: colors.card },
                  isSelected && { backgroundColor: colors.primary },
                ]}
                onPress={() => { onSelect(item); onClose(); }}
              >
                <Ionicons
                  name={item as any}
                  size={24}
                  color={isSelected ? '#fff' : colors.text}
                />
              </TouchableOpacity>
            );
          }}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 24,
    borderBottomWidth: 1,
  },
  title: { fontSize: 18, fontWeight: '700' },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    margin: 16,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  searchInput: { flex: 1, fontSize: 15 },
  grid: { paddingHorizontal: 16, paddingBottom: 40 },
  row: { gap: 8, marginBottom: 8 },
  cell: {
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
