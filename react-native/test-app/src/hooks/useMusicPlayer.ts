// useMusicPlayer hook - Integrates react-native-track-player with Zustand
import { useCallback, useEffect, useState, useRef } from 'react';
import TrackPlayer, {
  State,
  usePlaybackState,
  useProgress,
  Event,
  useTrackPlayerEvents,
} from 'react-native-track-player';
import { useMusicStore, selectCurrentTrack, selectIsPlaying } from '../stores/musicStore';
import { useUserStore } from '../stores/userStore';
import type { MusicChallenge, UseMusicPlayerReturn } from '../types';

// Helper function to extract playback state value
const extractPlaybackState = (state: State | { state: State }): State => {
  return typeof state === 'object' && state !== null && 'state' in state
    ? state.state
    : state as State;
};

export const useMusicPlayer = (): UseMusicPlayerReturn => {
  // TrackPlayer hooks
  const playbackState = usePlaybackState();
  const progress = useProgress();

  // Local state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Refs to prevent duplicate operations
  const hasAwardedPointsRef = useRef<string | null>(null); // Track which challenge has been awarded
  const lastProgressUpdateRef = useRef<number>(0); // Track last progress update time for throttling
  const currentlyLoadedTrackIdRef = useRef<string | null>(null); // Track which track is currently loaded
  const lastPlaybackStateRef = useRef<boolean>(false); // Track last playback state to prevent loops

  // Zustand store selectors
  const currentTrack = useMusicStore(selectCurrentTrack);
  const isPlaying = useMusicStore(selectIsPlaying);
  const setCurrentTrack = useMusicStore((state) => state.setCurrentTrack);
  const setIsPlaying = useMusicStore((state) => state.setIsPlaying);
  const setCurrentPosition = useMusicStore((state) => state.setCurrentPosition);
  const updateProgress = useMusicStore((state) => state.updateProgress);
  const markChallengeComplete = useMusicStore((state) => state.markChallengeComplete);
  const addPoints = useUserStore((state) => state.addPoints);
  const completeChallenge = useUserStore((state) => state.completeChallenge);

  // Track playback state changes
  useEffect(() => {
    const actualState = extractPlaybackState(playbackState);
    const isCurrentlyPlaying = actualState === State.Playing;

    // Only update if state actually changed (use ref to prevent loops)
    if (isCurrentlyPlaying !== lastPlaybackStateRef.current) {
      lastPlaybackStateRef.current = isCurrentlyPlaying;
      setIsPlaying(isCurrentlyPlaying);
    }
  }, [playbackState, setIsPlaying]);

  // Update position and calculate progress/points
  useEffect(() => {
    if (currentTrack && progress.position > 0) {
      setCurrentPosition(progress.position);

      // Calculate progress percentage
      const progressPercentage = (progress.position / progress.duration) * 100;

      // Throttle progress updates for performance (every 500ms)
      const now = Date.now();
      if (now - lastProgressUpdateRef.current >= 500) {
        updateProgress(currentTrack.id, progressPercentage);
        lastProgressUpdateRef.current = now;
      }

      // Check if track is completed (99% threshold to account for small timing issues)
      // Use ref guard to prevent duplicate point awards
      if (progressPercentage >= 99 && !currentTrack.completed && hasAwardedPointsRef.current !== currentTrack.id) {
        hasAwardedPointsRef.current = currentTrack.id; // Mark as awarded immediately
        markChallengeComplete(currentTrack.id);
        completeChallenge(currentTrack.id);
        addPoints(currentTrack.points);
      }
    }
  }, [progress.position, progress.duration, currentTrack, setCurrentPosition, updateProgress, markChallengeComplete, completeChallenge, addPoints]);

  // Handle track player events
  useTrackPlayerEvents([Event.PlaybackError], (event) => {
    if (event.type === Event.PlaybackError) {
      setError(`Playback error: ${event.message}`);
      setLoading(false);
    }
  });

  const play = useCallback(async (track: MusicChallenge, retryCount = 0) => {
    const MAX_RETRIES = 3;
    const RETRY_DELAY = 1000; // 1 second

    try {
      // If the same track is already loaded, just ensure it's playing
      if (currentlyLoadedTrackIdRef.current === track.id) {
        // Same track already loaded, just resume if needed
        try {
          const state = await TrackPlayer.getPlaybackState();
          const actualState = extractPlaybackState(state);
          if (actualState !== State.Playing) {
            await TrackPlayer.play();
          }
          // Update currentTrack in store in case it changed
          setCurrentTrack(track);
          return;
        } catch (err) {
          // If there's an error getting state, fall through to reload the track
        }
      }

      setLoading(true);
      setError(null);

      // Reset point award ref when starting a new track
      hasAwardedPointsRef.current = null;

      // Always ensure player is initialized before trying to use it
      const { isPlayerInitialized, setupTrackPlayer } = await import('../services/audioService');
      const isInitialized = isPlayerInitialized();

      // Even if our flag says it's initialized, try to setup if reset fails
      try {
        if (!isInitialized) {
          await setupTrackPlayer();
          // Add a small delay to ensure setup is complete
          await new Promise(resolve => setTimeout(resolve, 200));
        }

        // Try to reset - if this fails, we need to setup
        await TrackPlayer.reset();
      } catch (resetError) {
        await setupTrackPlayer();
        await new Promise(resolve => setTimeout(resolve, 200));
        // Try reset again
        await TrackPlayer.reset();
      }

      await TrackPlayer.add({
        id: track.id,
        url: track.audioUrl,
        title: track.title,
        artist: track.artist,
        duration: track.duration,
      });

      // If track has saved progress and is NOT completed, seek to that position
      // For completed challenges (replay), start from the beginning
      if (track.progress > 0 && !track.completed) {
        const savedPosition = (track.progress / 100) * track.duration;
        await TrackPlayer.seekTo(savedPosition);
      } else if (track.completed) {
        // Explicitly seek to beginning for replay
        await TrackPlayer.seekTo(0);
      }

      // Start playback
      await TrackPlayer.play();

      // Update refs and state
      currentlyLoadedTrackIdRef.current = track.id;
      setCurrentTrack(track);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Playback failed';

      // Retry logic
      if (retryCount < MAX_RETRIES) {
        setError(`Connection issue, retrying... (${retryCount + 1}/${MAX_RETRIES})`);

        // Wait before retrying
        await new Promise(resolve => setTimeout(resolve, RETRY_DELAY));

        // Retry
        return play(track, retryCount + 1);
      }

      // Max retries reached
      setError(`${errorMessage}. Please check your connection and try again.`);
    } finally {
      // Only set loading false if we're not retrying
      if (retryCount >= MAX_RETRIES || retryCount === 0) {
        setLoading(false);
      }
    }
  }, [setCurrentTrack]);

  const pause = useCallback(async () => {
    try {
      await TrackPlayer.pause();
    } catch (err) {
      // Silently handle pause errors
    }
  }, []);

  const seekTo = useCallback(async (seconds: number) => {
    try {
      await TrackPlayer.seekTo(seconds);
    } catch (err) {
      // Silently handle seek errors
    }
  }, []);

  const resume = useCallback(async () => {
    try {
      await TrackPlayer.play();
    } catch (err) {
      // Silently handle resume errors
    }
  }, []);

  // Extract value for isPlaying return as well
  const actualState = extractPlaybackState(playbackState);

  return {
    isPlaying: actualState === State.Playing,
    currentTrack,
    currentPosition: progress.position,
    duration: progress.duration,
    play,
    pause,
    seekTo,
    resume,
    loading,
    error,
  };
};