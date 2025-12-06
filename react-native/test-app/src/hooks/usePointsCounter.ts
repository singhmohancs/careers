// usePointsCounter hook - Real-time points calculation with animation
import { useState, useCallback, useEffect, useRef } from 'react';
import { useProgress } from 'react-native-track-player';
import { useMusicStore } from '../stores/musicStore';
import type { UsePointsCounterReturn, PointsCounterConfig } from '../types';

export const usePointsCounter = (): UsePointsCounterReturn => {
  const [currentPoints, setCurrentPoints] = useState(0);
  const [pointsEarned, setPointsEarned] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [config, setConfig] = useState<PointsCounterConfig | null>(null);

  // Get real-time playback progress from TrackPlayer for smooth updates
  const progress = useProgress();

  // Get challenges from store for the progress percentage return value
  const challenges = useMusicStore((state) => state.challenges);

  // Reference for animation frame
  const animationFrameRef = useRef<number | undefined>(undefined);
  const lastUpdateRef = useRef<number>(0);
  const currentChallengeIdRef = useRef<string | null>(null);

  const startCounting = useCallback((newConfig: PointsCounterConfig) => {
    // Only reset if it's a different challenge
    if (currentChallengeIdRef.current !== newConfig.challengeId) {
      currentChallengeIdRef.current = newConfig.challengeId;
      setCurrentPoints(0);
      setPointsEarned(0);
      lastUpdateRef.current = 0;
    }
    setConfig(newConfig);
    setIsActive(true);
  }, []);

  const stopCounting = useCallback(() => {
    setIsActive(false);
    if (animationFrameRef.current !== undefined) {
      cancelAnimationFrame(animationFrameRef.current);
    }
  }, []);

  const resetProgress = useCallback(() => {
    setCurrentPoints(0);
    setPointsEarned(0);
    lastUpdateRef.current = 0;
    currentChallengeIdRef.current = null;
  }, []);

  // Calculate points based on real-time playback progress from TrackPlayer
  useEffect(() => {
    if (!isActive || !config) {
      return;
    }

    // Calculate current progress percentage from TrackPlayer (0-100)
    const progressPercentage = progress.duration > 0
      ? Math.min((progress.position / progress.duration) * 100, 100)
      : 0;

    // Calculate potential points based on progress
    // Shows gradual accumulation for visual feedback
    // Note: Actual points are only awarded at 99% completion
    const calculatedPoints = Math.floor((progressPercentage / 100) * config.totalPoints);

    // Only update if points have increased (prevent decreasing on seek back)
    if (calculatedPoints > lastUpdateRef.current) {
      lastUpdateRef.current = calculatedPoints;

      // Animate the counter incrementing
      const animatePoints = (start: number, end: number) => {
        const duration = 300; // Animation duration in ms
        const startTime = Date.now();

        const animate = () => {
          const now = Date.now();
          const elapsed = now - startTime;
          const progress = Math.min(elapsed / duration, 1);

          // Ease-out animation
          const easeOut = 1 - Math.pow(1 - progress, 3);
          const current = Math.floor(start + (end - start) * easeOut);

          setCurrentPoints(current);
          setPointsEarned(current);

          if (progress < 1) {
            animationFrameRef.current = requestAnimationFrame(animate);
          }
        };

        animationFrameRef.current = requestAnimationFrame(animate);
      };

      animatePoints(currentPoints, calculatedPoints);
    }

    // Cleanup animation frame on unmount
    return () => {
      if (animationFrameRef.current !== undefined) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [progress.position, progress.duration, isActive, config, currentPoints]);

  // Get current progress for display
  const currentChallenge = config ? challenges.find(c => c.id === config.challengeId) : null;

  return {
    currentPoints,
    pointsEarned,
    progress: currentChallenge ? currentChallenge.progress : 0,
    isActive,
    startCounting,
    stopCounting,
    resetProgress,
  };
};
