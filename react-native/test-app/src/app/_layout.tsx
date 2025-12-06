// Root layout for Expo Router
import { Stack } from 'expo-router';
import { useEffect } from 'react';
import TrackPlayer from 'react-native-track-player';
import { setupTrackPlayer } from '../services/audioService';
import { ErrorBoundary } from '../components/ui/ErrorBoundary';
import { useUserStore } from '../stores/userStore';

// Register the playback service before the app starts
// This must be done outside of any component
// TrackPlayer.registerPlaybackService(() => require('../services/playbackService'));

const clearAsyncStorage = useUserStore((state) => state.clearAsyncStorage);
export default function RootLayout() {
  useEffect(() => {
    console.log('clearAsyncStorage');
    clearAsyncStorage();
    // Initialize TrackPlayer when app starts
    const initializePlayer = async () => {
      try {
        await setupTrackPlayer();
      } catch (error) {
        // Failed to setup TrackPlayer - handle silently
      }
    };

    initializePlayer();

    // Cleanup when app unmounts
    return () => {
      TrackPlayer.reset().catch(() => { });
    };
  }, []);

  return (
    <ErrorBoundary>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="(modals)"
          options={{
            presentation: 'modal',
            headerShown: false
          }}
        />
      </Stack>
    </ErrorBoundary>
  );
}