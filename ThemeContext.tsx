import { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Theme = 'light' | 'dark';

export type Colors = {
  background: string;
  card: string;
  text: string;
  subtext: string;
  border: string;
  primary: string;
  placeholder: string;
};

const lightColors: Colors = {
  background: '#f2f2f4',
  card: '#ffffff',
  text: '#18181b',
  subtext: '#6c6c74',
  border: '#e0e0e6',
  primary: '#4338ca',
  placeholder: '#adadb5',
};

const darkColors: Colors = {
  background: '#0d0d0d',
  card: '#1a1a1d',
  text: '#f0f0f5',
  subtext: '#8a8a90',
  border: '#28282c',
  primary: '#7c6cf0',
  placeholder: '#48484e',
};

type ThemeContextType = {
  theme: Theme;
  colors: Colors;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextType>({} as ThemeContextType);

const THEME_KEY = 'passafe_theme';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [theme, setTheme] = useState<Theme>(systemScheme === 'dark' ? 'dark' : 'light');

  useEffect(() => {
    loadTheme();
  }, []);

  const loadTheme = async () => {
    const saved = await AsyncStorage.getItem(THEME_KEY);
    if (saved) setTheme(saved as Theme);
    else setTheme(systemScheme === 'dark' ? 'dark' : 'light');
  };

  const toggleTheme = async () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    await AsyncStorage.setItem(THEME_KEY, next);
  };

  return (
    <ThemeContext.Provider value={{
      theme,
      colors: theme === 'dark' ? darkColors : lightColors,
      toggleTheme,
    }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
