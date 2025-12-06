/**
 * Styling utility functions
 */

import { THEME } from '../constants/theme';

/**
 * Get the appropriate color for a difficulty level
 * @param difficulty - The difficulty level (easy, medium, hard)
 * @param theme - The theme object (optional, defaults to THEME)
 * @returns The color hex code for the difficulty
 */
export const getDifficultyColor = (
  difficulty: string,
  theme: typeof THEME = THEME
): string => {
  const colorMap: Record<string, string> = {
    easy: theme.colors.secondary,
    medium: theme.colors.accent,
    hard: theme.colors.primary,
  };
  return colorMap[difficulty.toLowerCase()] || theme.colors.text.secondary;
};

/**
 * Calculate opacity based on completion percentage
 * @param percentage - Completion percentage (0-100)
 * @param minOpacity - Minimum opacity (default: 0.3)
 * @param maxOpacity - Maximum opacity (default: 1)
 * @returns Calculated opacity value
 */
export const getProgressOpacity = (
  percentage: number,
  minOpacity: number = 0.3,
  maxOpacity: number = 1
): number => {
  const clampedPercentage = Math.max(0, Math.min(100, percentage));
  const opacity = minOpacity + (clampedPercentage / 100) * (maxOpacity - minOpacity);
  return Math.round(opacity * 100) / 100; // Round to 2 decimal places
};