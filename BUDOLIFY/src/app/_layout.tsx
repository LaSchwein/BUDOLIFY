import { Stack } from 'expo-router';
import { Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import { AuthProvider } from '@/lib/auth-context';
import { ThemeProvider, useAppTheme } from '@/lib/theme';

export const unstable_settings = { anchor: 'index' };

function AppNavigator() {
  const { isDark } = useAppTheme();
  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="admin" options={{ presentation: 'card' }} />
        <Stack.Screen
          name="profile"
          options={{
            presentation: Platform.select({ web: 'transparentModal', default: 'modal' }),
            animation: Platform.select({ web: 'none', default: undefined }),
          }}
        />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppNavigator />
      </AuthProvider>
    </ThemeProvider>
  );
}
