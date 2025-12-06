// PointsCounter component - Animated real-time points display
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Music, Headphones, CheckCircle } from 'lucide-react-native';
import { THEME } from '../../constants/theme';

interface PointsCounterProps {
  currentPoints: number;
  totalPoints: number;
  isActive: boolean;
  progress: number; // 0-100
  style?: ViewStyle | Animated.AnimatedProps<ViewStyle>;
}

export const PointsCounter: React.FC<PointsCounterProps> = ({
  currentPoints,
  totalPoints,
  isActive,
  progress,
  style,
}) => {
  // Animated values for smooth transitions
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const previousPoints = useRef(currentPoints);

  // Pulse animation when points increase
  useEffect(() => {
    if (currentPoints > previousPoints.current && isActive) {
      // Quick scale up animation when points increase
      Animated.sequence([
        Animated.spring(scaleAnim, {
          toValue: 1.1,
          useNativeDriver: true,
          tension: 100,
          friction: 3,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
          tension: 100,
          friction: 7,
        }),
      ]).start();
    }
    previousPoints.current = currentPoints;
  }, [currentPoints, isActive, scaleAnim]);

  // Continuous pulse animation while active
  useEffect(() => {
    if (isActive) {
      const pulseAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.05,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      );
      pulseAnimation.start();

      return () => pulseAnimation.stop();
    }
  }, [isActive, pulseAnim]);

  // Calculate completion percentage
  const completionPercentage = totalPoints > 0 ? (currentPoints / totalPoints) * 100 : 0;

  return (
    <View style={[styles.container, style]}>
      <BlurView intensity={30} style={styles.blurContainer}>
        <LinearGradient
          colors={[
            'rgba(117, 83, 219, 0.2)', // Belong purple with opacity
            'rgba(52, 203, 118, 0.1)', // Belong green with opacity
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradient}
        >
          {/* Header */}
          <View style={styles.header}>
            {isActive ? (
              <Music size={16} color={THEME.colors.text.primary} />
            ) : (
              <Headphones size={16} color={THEME.colors.text.primary} />
            )}
            <Text style={styles.label}>
              {isActive ? 'Earning Points...' : 'Points Earned'}
            </Text>
            {isActive && (
              <View style={styles.statusIndicator}>
                <Animated.View
                  style={[
                    styles.statusDot,
                    {
                      transform: [{ scale: pulseAnim }],
                    },
                  ]}
                />
              </View>
            )}
          </View>

          {/* Points Display */}
          <Animated.View
            style={[
              styles.pointsContainer,
              {
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            <Text style={styles.currentPoints}>{currentPoints}</Text>
            <Text style={styles.separator}>/</Text>
            <Text style={styles.totalPoints}>{totalPoints}</Text>
            <Text style={styles.pointsText}>pts</Text>
          </Animated.View>

          {/* Progress Bar */}
          <View style={styles.progressBarContainer}>
            <View style={styles.progressBarBackground}>
              <LinearGradient
                colors={[THEME.colors.accent, THEME.colors.secondary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[
                  styles.progressBarFill,
                  { width: `${Math.min(completionPercentage, 100)}%` },
                ]}
              />
            </View>
            <Text style={styles.progressText}>
              {Math.round(completionPercentage)}% Complete
            </Text>
          </View>

          {/* Completion Status */}
          {completionPercentage >= 100 && (
            <View style={styles.completionBadge}>
              <View style={styles.completionContent}>
                <CheckCircle size={16} color={THEME.colors.secondary} />
                <Text style={styles.completionText}>Challenge Complete!</Text>
              </View>
            </View>
          )}

          {/* Active Indicator */}
          {isActive && completionPercentage < 100 && (
            <Text style={styles.activeText}>
              Keep listening to earn more points!
            </Text>
          )}
        </LinearGradient>
      </BlurView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: THEME.borderRadius.lg,
    overflow: 'hidden',
  },
  blurContainer: {
    borderRadius: THEME.borderRadius.lg,
    overflow: 'hidden',
  },
  gradient: {
    padding: THEME.spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: THEME.borderRadius.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: THEME.spacing.sm,
    marginBottom: THEME.spacing.md,
  },
  label: {
    fontSize: THEME.fonts.sizes.md,
    fontWeight: '600',
    color: THEME.colors.text.primary,
    textAlign: 'center',
  },
  statusIndicator: {
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: THEME.colors.secondary,
  },
  pointsContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    marginBottom: THEME.spacing.md,
  },
  currentPoints: {
    fontSize: 48,
    fontWeight: 'bold',
    color: THEME.colors.accent,
    textShadowColor: 'rgba(252, 190, 37, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  separator: {
    fontSize: 32,
    fontWeight: '300',
    color: THEME.colors.text.secondary,
    marginHorizontal: THEME.spacing.xs,
  },
  totalPoints: {
    fontSize: 32,
    fontWeight: '600',
    color: THEME.colors.text.secondary,
  },
  pointsText: {
    fontSize: THEME.fonts.sizes.sm,
    fontWeight: '600',
    color: THEME.colors.text.tertiary,
    marginLeft: THEME.spacing.xs,
    alignSelf: 'center',
  },
  progressBarContainer: {
    marginTop: THEME.spacing.md,
  },
  progressBarBackground: {
    height: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: THEME.spacing.sm,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 6,
  },
  progressText: {
    fontSize: THEME.fonts.sizes.sm,
    color: THEME.colors.text.secondary,
    textAlign: 'center',
    fontWeight: '500',
  },
  completionBadge: {
    marginTop: THEME.spacing.md,
    backgroundColor: 'rgba(52, 203, 118, 0.2)',
    paddingVertical: THEME.spacing.sm,
    paddingHorizontal: THEME.spacing.md,
    borderRadius: THEME.borderRadius.md,
    borderWidth: 1,
    borderColor: THEME.colors.secondary,
  },
  completionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: THEME.spacing.sm,
  },
  completionText: {
    fontSize: THEME.fonts.sizes.md,
    fontWeight: 'bold',
    color: THEME.colors.secondary,
    textAlign: 'center',
  },
  activeText: {
    fontSize: THEME.fonts.sizes.xs,
    color: THEME.colors.text.tertiary,
    textAlign: 'center',
    marginTop: THEME.spacing.sm,
    fontStyle: 'italic',
  },
});
