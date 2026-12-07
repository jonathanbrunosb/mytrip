import { Stack } from 'expo-router';
import JoinFromLink from '../components/JoinFromLink.tsx';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function Root() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false }} />
        <JoinFromLink />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
