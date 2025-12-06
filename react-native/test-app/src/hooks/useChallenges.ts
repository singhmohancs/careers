// useChallenges hook - Challenge management and operations
import { useCallback, useState } from 'react';
import { useMusicStore, selectChallenges } from '../stores/musicStore';
import { useUserStore } from '../stores/userStore';
import type { UseChallengesReturn } from '../types';

export const useChallenges = (): UseChallengesReturn => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get challenges from store
  const challenges = useMusicStore(selectChallenges);
  const loadChallenges = useMusicStore((state) => state.loadChallenges);
  const markChallengeComplete = useMusicStore((state) => state.markChallengeComplete);

  // Get completed challenges from user store
  const completedChallenges = useUserStore((state) => state.completedChallenges);
  const userCompleteChallenge = useUserStore((state) => state.completeChallenge);
  const addPoints = useUserStore((state) => state.addPoints);

  /**
   * Refresh challenges from source (could be API in production)
   * Currently just reloads from initial state
   */
  const refreshChallenges = useCallback(async (): Promise<void> => {
    try {
      setLoading(true);
      setError(null);

      // Simulate network delay for realistic UX
      await new Promise(resolve => setTimeout(resolve, 500));

      // Reload challenges
      loadChallenges();

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to refresh challenges';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [loadChallenges]);

  /**
   * Mark a challenge as complete
   * Updates both music store and user store
   */
  const completeChallenge = useCallback(async (challengeId: string): Promise<void> => {
    try {
      setLoading(true);
      setError(null);

      // Find the challenge
      const challenge = challenges.find(c => c.id === challengeId);
      if (!challenge) {
        throw new Error('Challenge not found');
      }

      // Check if already completed
      if (completedChallenges.includes(challengeId)) {
        return;
      }

      // Simulate API call for completion
      await new Promise(resolve => setTimeout(resolve, 300));

      // Update stores
      markChallengeComplete(challengeId);
      userCompleteChallenge(challengeId);
      addPoints(challenge.points);

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to complete challenge';
      setError(errorMessage);
      throw err; // Re-throw so caller can handle
    } finally {
      setLoading(false);
    }
  }, [challenges, completedChallenges, markChallengeComplete, userCompleteChallenge, addPoints]);

  return {
    challenges,
    completedChallenges,
    loading,
    error,
    refreshChallenges,
    completeChallenge,
  };
};
