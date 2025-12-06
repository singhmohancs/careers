/**
 * Formatting utility functions
 */

/**
 * Format duration from seconds to MM:SS format
 * @param seconds - Duration in seconds
 * @returns Formatted time string (e.g., "3:45")
 */
export const formatDuration = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
};

/**
 * Format time from seconds to MM:SS format (alias for consistency)
 * @param seconds - Time in seconds
 * @returns Formatted time string (e.g., "3:45")
 */
export const formatTime = formatDuration;

/**
 * Format milliseconds to MM:SS format
 * @param milliseconds - Duration in milliseconds
 * @returns Formatted time string (e.g., "3:45")
 */
export const formatMilliseconds = (milliseconds: number): string => {
  return formatDuration(Math.floor(milliseconds / 1000));
};

/**
 * Format percentage value
 * @param value - Number between 0 and 100
 * @returns Formatted percentage string (e.g., "75%")
 */
export const formatPercentage = (value: number): string => {
  return `${Math.round(value)}%`;
};