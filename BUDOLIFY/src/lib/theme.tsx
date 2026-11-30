import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

type ColorMode = 'light' | 'dark';
type ThemeContextValue = {
  isDark: boolean;
  setDarkMode: (enabled: boolean) => void;
};

const THEME_STORAGE_KEY = 'budolify.darkMode';
let activeMode: ColorMode = 'light';
const ThemeContext = createContext<ThemeContextValue>({
  isDark: false,
  setDarkMode: () => undefined,
});

const darkSurfaces: Record<string, string> = {
  '#ffffff': '#19231e', '#fffefa': '#19231e', '#fffdf8': '#1b251f', '#fbf9f4': '#1b251f',
  '#f8f7f2': '#101714', '#f8f7f1': '#101714', '#f6f3eb': '#101714', '#f5f4ed': '#101714',
  '#f5f7f0': '#232f28', '#f5f5ef': '#232f28', '#f5f4e9': '#232f28', '#f2f4ed': '#232f28',
  '#f1f3ea': '#232f28', '#f0f0e8': '#232f28', '#f0efe7': '#232f28', '#f0eee7': '#232f28',
  '#f8f1e7': '#30291f', '#f8f4eb': '#232f28', '#fff8f5': '#362622', '#fff0ec': '#3b2926',
  '#edf4e9': '#22362a', '#e7f2df': '#22362a', '#eff2e9': '#232f28', '#edf1e7': '#232f28',
  '#e9eee2': '#2a382f', '#e8eee3': '#2a382f', '#e8e9de': '#2a382f',
  '#e8e6dc': '#2a382f', '#e8e4d8': '#2a382f', '#eeece2': '#2a382f', '#eeeee4': '#2a382f',
  '#e5eddb': '#2a382f', '#e5edf1': '#253039', '#e4e9e3': '#2a382f', '#e7eee8': '#2a382f',
  '#f3e8d8': '#382f23', '#f3e7df': '#382723', '#f6e5e0': '#382723', '#f1ead8': '#38311f',
  '#183d32': '#315d49', '#315141': '#315d49',
};

const darkText: Record<string, string> = {
  '#183d32': '#b7d899', '#193c31': '#e8eee5', '#203c30': '#e8eee5', '#26372e': '#e2e9e0',
  '#283a30': '#e2e9e0', '#285445': '#b7d899', '#315141': '#b7d899', '#315b46': '#b7d899',
  '#35463a': '#dce5d8', '#355a3c': '#b7d899', '#435646': '#dce5d8', '#4d564c': '#dce5d8',
  '#4d5c4d': '#dce5d8', '#4d6655': '#b7d899', '#51584d': '#dce5d8', '#52594f': '#dce5d8',
  '#52644f': '#c4d3bd', '#5e7660': '#c4d3bd', '#627262': '#c0cbb9', '#64665b': '#c0cbb9',
  '#64665d': '#c0cbb9', '#667365': '#c0cbb9', '#687466': '#b8c3b4', '#697464': '#b8c3b4',
  '#73796e': '#b8c3b4', '#74766d': '#b8c3b4', '#75806e': '#b8c3b4', '#767c70': '#b8c3b4',
  '#77796f': '#b8c3b4', '#777c70': '#b8c3b4', '#79786e': '#b8c3b4', '#7d7a70': '#b8c3b4',
  '#85877e': '#adb8aa', '#87897f': '#adb8aa', '#89877d': '#adb8aa', '#89877e': '#adb8aa',
  '#8b8b7f': '#adb8aa', '#969287': '#c0c2b5', '#a3a39a': '#c0c2b5', '#a7a79b': '#c0c2b5',
  '#a54032': '#ff9a88', '#a44738': '#ff9a88', '#a43e2d': '#ff9a88', '#8c3e31': '#ff9a88',
  '#2c6548': '#9ed5a6', '#3a6949': '#9ed5a6', '#4d7558': '#b0d8a6', '#98694f': '#e3b896',
  '#9a7951': '#e3bd8b', '#936a35': '#e3bd8b', '#aa6d50': '#e3b896', '#a66e50': '#e3b896',
};

const darkBorders: Record<string, string> = {
  '#e7e5dc': '#39473e', '#e4e2d8': '#39473e', '#dedfd5': '#39473e', '#d6ddd1': '#39473e',
  '#cbd5c3': '#46574a', '#efd0c8': '#68433c', '#d8e4d1': '#405142',
};

function themeColor(property: PropertyKey, value: unknown) {
  if (activeMode !== 'dark' || typeof value !== 'string') return value;
  const normalized = value.toLowerCase();
  if (property === 'backgroundColor') {
    const mapped = darkSurfaces[normalized];
    if (mapped) return mapped;
    const channels = normalized.match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/);
    if (!channels) return value;
    const [red, green, blue] = channels.slice(1).map((channel) => parseInt(channel, 16) / 255);
    const brightness = (Math.max(red, green, blue) + Math.min(red, green, blue)) / 2;
    const saturation = Math.max(red, green, blue) - Math.min(red, green, blue);
    if (brightness > 0.72 && saturation < 0.18) return '#232f28';
    if (brightness > 0.72 && green > red * 1.08 && green > blue * 1.05) return '#26382c';
    if (brightness > 0.72 && red > green * 1.12 && green > blue * 1.1) return '#382f23';
    if (brightness > 0.72 && red > green * 1.2 && red > blue * 1.2) return '#3b2926';
    return value;
  }
  if (property === 'borderColor' || (typeof property === 'string' && property.startsWith('border') && property.endsWith('Color'))) {
    const mapped = darkBorders[normalized];
    if (mapped) return mapped;
    if (/^#[0-9a-f]{6}$/.test(normalized)) {
      const channels = normalized.match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/)!;
      const brightness = channels.slice(1).reduce((sum, channel) => sum + parseInt(channel, 16), 0) / (3 * 255);
      if (brightness > 0.48) return '#3b493f';
    }
    return value;
  }
  if (property === 'color' || property === 'shadowColor' || property === 'tintColor') {
    const mapped = darkText[normalized];
    if (mapped) return mapped;
    const channels = normalized.match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/);
    if (!channels) return value;
    const [red, green, blue] = channels.slice(1).map((channel) => parseInt(channel, 16));
    const brightness = (red + green + blue) / (3 * 255);
    if (brightness < 0.48) {
      if (red > green * 1.2 && red > blue * 1.2) return '#ff9a88';
      if (red > green * 1.08 && green > blue * 1.05) return '#e3bd8b';
      if (green > red * 1.08 && green > blue * 1.05) return '#b7d899';
      return '#e2e9e0';
    }
    if (brightness < 0.72) return '#b8c3b4';
  }
  return value;
}

export function adaptThemeColor(property: 'backgroundColor' | 'borderColor' | 'color', value: string) {
  return themeColor(property, value) as string;
}

function adaptStyle(style: object) {
  const result: Record<PropertyKey, unknown> = {};
  for (const property of Reflect.ownKeys(style)) {
    result[property] = themeColor(property, Reflect.get(style, property));
  }
  return result;
}

function adaptStyles(styles: object) {
  const result: Record<PropertyKey, unknown> = {};
  for (const property of Reflect.ownKeys(styles)) {
    Object.defineProperty(result, property, {
      configurable: true,
      enumerable: true,
      get: () => {
        const style = Reflect.get(styles, property);
        return style && typeof style === 'object' ? adaptStyle(style) : style;
      },
    });
  }
  return result;
}

export function withThemeStyles<T extends object>(baseStyleSheet: T): T {
  return new Proxy(baseStyleSheet, {
    get(target, property, receiver) {
      const value = Reflect.get(target, property, receiver);
      if (property === 'create' && typeof value === 'function') {
        return (styles: object) => adaptStyles(Reflect.apply(value, target, [styles]) as object);
      }
      return value;
    },
  });
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    let mounted = true;
    void AsyncStorage.getItem(THEME_STORAGE_KEY)
      .then((storedMode) => {
        if (!mounted || storedMode !== 'dark') return;
        activeMode = 'dark';
        setIsDark(true);
      })
      .catch(() => undefined);
    return () => { mounted = false; };
  }, []);

  const setDarkMode = useCallback((enabled: boolean) => {
    activeMode = enabled ? 'dark' : 'light';
    setIsDark(enabled);
    void AsyncStorage.setItem(THEME_STORAGE_KEY, enabled ? 'dark' : 'light').catch(() => undefined);
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.style.backgroundColor = isDark ? '#101714' : '#f8f7f2';
      document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
    }
  }, [isDark]);

  const value = useMemo(() => ({ isDark, setDarkMode }), [isDark, setDarkMode]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme() {
  return useContext(ThemeContext);
}
