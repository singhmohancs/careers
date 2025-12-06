// Audio service - TrackPlayer setup and configuration
import TrackPlayer, { Capability, AppKilledPlaybackBehavior, State } from 'react-native-track-player';

// Keep track of whether the player has been initialized
let isInitialized = false;

// TrackPlayer service setup - call this in your App.tsx or _layout.tsx
export const setupTrackPlayer = async (): Promise<void> => {
  try {
    // If already initialized, return
    if (isInitialized) {
      return;
    }

    // Try to get the current state - if this fails, player is not initialized
    try {
      const state = await TrackPlayer.getState();
      if (state !== undefined) {
        isInitialized = true;
        return;
      }
    } catch {
      // Player not initialized, continue with setup
    }

    // Setup the player with proper configuration
    await TrackPlayer.setupPlayer({
      waitForBuffer: true,
      maxCacheSize: 1024 * 10, // 10MB
    });

    // Configure capabilities
    await TrackPlayer.updateOptions({
      // Configure which control center / notification controls are shown
      capabilities: [
        Capability.Play,
        Capability.Pause,
        Capability.SkipToNext,
        Capability.SkipToPrevious,
        Capability.SeekTo,
      ],

      // Capabilities that will show up when the notification is in the compact form on Android
      compactCapabilities: [
        Capability.Play,
        Capability.Pause,
      ],

      // Configure behavior when app is killed
      android: {
        appKilledPlaybackBehavior: AppKilledPlaybackBehavior.StopPlaybackAndRemoveNotification,
      },

      // Configure notification
      notificationCapabilities: [
        Capability.Play,
        Capability.Pause,
      ],
    });

    // Mark as initialized
    isInitialized = true;
  } catch (error) {
    isInitialized = false;
    throw error;
  }
};

// Export a function to check if player is initialized
export const isPlayerInitialized = (): boolean => {
  return isInitialized;
};

// Reset player state
export const resetPlayer = async (): Promise<void> => {
  try {
    await TrackPlayer.reset();
  } catch (error) {
    // Silently fail
  }
};

// Add track to player
export const addTrack = async (track: {
  id: string;
  url: string;
  title: string;
  artist: string;
  duration?: number;
}): Promise<void> => {
  try {
    await TrackPlayer.add({
      id: track.id,
      url: track.url,
      title: track.title,
      artist: track.artist,
      duration: track.duration,
      // Optional: Add artwork if available
      // artwork: track.artwork,
    });
  } catch (error) {
    throw error;
  }
};

// Play current track
export const playTrack = async (): Promise<void> => {
  try {
    await TrackPlayer.play();
  } catch (error) {
    throw error;
  }
};

// Pause current track
export const pauseTrack = async (): Promise<void> => {
  try {
    await TrackPlayer.pause();
  } catch (error) {
    throw error;
  }
};

// Seek to position
export const seekToPosition = async (seconds: number): Promise<void> => {
  try {
    await TrackPlayer.seekTo(seconds);
  } catch (error) {
    throw error;
  }
};

// Get current position
export const getCurrentPosition = async (): Promise<number> => {
  try {
    return await TrackPlayer.getPosition();
  } catch (error) {
    return 0;
  }
};

// Get track duration
export const getTrackDuration = async (): Promise<number> => {
  try {
    return await TrackPlayer.getDuration();
  } catch (error) {
    return 0;
  }
};

// Handle playback errors
export const handlePlaybackError = (error: unknown): { message: string; code: string } => {
  // You can add error reporting here
  // Example: report to crash analytics
  // crashlytics().recordError(error);

  const errorMessage = error instanceof Error ? error.message : 'Unknown playback error';
  const errorCode = (error as any)?.code || 'UNKNOWN_ERROR';

  return {
    message: errorMessage,
    code: errorCode,
  };
};

// Cleanup function - call when app is unmounting
export const cleanupTrackPlayer = async (): Promise<void> => {
  try {
    await TrackPlayer.reset();
  } catch (error) {
    // Silently fail
  }
};
