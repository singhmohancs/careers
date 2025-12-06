// ChallengeCard component - Individual challenge display
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Check, Info } from 'lucide-react-native';
import { router } from 'expo-router';
import { GlassCard, GlassButton } from '../ui/GlassCard';
import { THEME } from '../../constants/theme';
import type { MusicChallenge } from '../../types';
import { formatDuration } from '../../utils/formatters';
import { getDifficultyColor } from '../../utils/styling';

interface ChallengeCardProps {
  challenge: MusicChallenge;
  onPlay: (challenge: MusicChallenge) => void;
  isCurrentTrack?: boolean;
  isPlaying?: boolean;
}

export const ChallengeCard: React.FC<ChallengeCardProps> = React.memo(({
  challenge,
  onPlay,
  isCurrentTrack = false,
  isPlaying = false,
}) => {
  const getButtonTitle = () => {
    if (challenge.completed) {
      return (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={{ color: THEME.colors.text.primary }}>Play Again</Text>
          <Check size={18} color={THEME.colors.secondary} />
        </View>
      );
    }
    if (isCurrentTrack && isPlaying) return 'Playing...';
    if (isCurrentTrack && !isPlaying) return 'Resume';
    return 'Play Challenge';
  };

  return (
    <GlassCard
      style={StyleSheet.flatten([
        styles.card,
        isCurrentTrack && styles.currentTrackCard
      ])}
      gradientColors={
        isCurrentTrack
          ? THEME.glass.gradientColors.primary
          : THEME.glass.gradientColors.card
      }
    >
      <View style={styles.header}>
        <View style={styles.titleSection}>
          <Text style={styles.title}>{challenge.title}</Text>
          <Text style={styles.artist}>{challenge.artist}</Text>
        </View>
        <View style={styles.headerRight}>
          <View style={StyleSheet.flatten([
            styles.difficultyBadge,
            { backgroundColor: getDifficultyColor(challenge.difficulty) }
          ])}>
            <Text style={styles.difficultyText}>
              {challenge.difficulty.toUpperCase()}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push(`/(modals)/challenge-detail?id=${challenge.id}`)}
            style={styles.infoButton}
            accessibilityLabel="View challenge details"
            accessibilityRole="button"
            accessibilityHint="View detailed information about this challenge"
          >
            <Info size={20} color={THEME.colors.text.secondary} />
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.description} numberOfLines={2}>
        {challenge.description}
      </Text>

      <View style={styles.infoRow}>
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Duration</Text>
          <Text style={styles.infoValue}>{formatDuration(challenge.duration)}</Text>
        </View>
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Points</Text>
          <Text style={[styles.infoValue, { color: THEME.colors.accent }]}> 
            {challenge.points}
          </Text>
        </View>
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Progress</Text>
          <Text style={styles.infoValue}>{Math.round(challenge.progress)}%</Text>
        </View>
      </View>

      {challenge.progress > 0 && (
        <View style={styles.progressContainer}>
          <View style={styles.progressTrack}>
            <View
              style={StyleSheet.flatten([
                styles.progressFill,
                { width: `${challenge.progress}%` }
              ])}
            />
          </View>
        </View>
      )}

      <GlassButton
        title={getButtonTitle()}
        onPress={() => onPlay(challenge)}
        variant={isCurrentTrack ? 'primary' : 'secondary'}
        style={styles.playButton}
        accessibilityLabel={challenge.completed ? `Play ${challenge.title} again` : `Play ${challenge.title} by ${challenge.artist}`}
        accessibilityHint={challenge.completed ? 'Replay this completed challenge' : `Start playing this ${challenge.difficulty} challenge to earn ${challenge.points} points`}
        accessibilityRole="button"
      />
    </GlassCard>
  );
}, (prevProps, nextProps) => {
  // Custom comparison function for optimization
  return (
    prevProps.challenge.id === nextProps.challenge.id &&
    prevProps.challenge.completed === nextProps.challenge.completed &&
    prevProps.challenge.progress === nextProps.challenge.progress &&
    prevProps.isCurrentTrack === nextProps.isCurrentTrack &&
    prevProps.isPlaying === nextProps.isPlaying
  );
});

ChallengeCard.displayName = 'ChallengeCard';

const styles = StyleSheet.create({
  card: {
    marginBottom: THEME.spacing.md,
  },
  currentTrackCard: {
    borderWidth: 2,
    borderColor: THEME.colors.primary,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: THEME.spacing.sm,
  },
  titleSection: {
    flex: 1,
    marginRight: THEME.spacing.sm,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: THEME.spacing.sm,
  },
  infoButton: {
    padding: THEME.spacing.xs,
    borderRadius: THEME.borderRadius.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  title: {
    fontSize: THEME.fonts.sizes.lg,
    fontWeight: 'bold',
    color: THEME.colors.text.primary,
    marginBottom: THEME.spacing.xs,
  },
  artist: {
    fontSize: THEME.fonts.sizes.md,
    color: THEME.colors.text.secondary,
  },
  difficultyBadge: {
    paddingHorizontal: THEME.spacing.sm,
    paddingVertical: THEME.spacing.xs,
    borderRadius: THEME.borderRadius.sm,
  },
  difficultyText: {
    fontSize: THEME.fonts.sizes.xs,
    fontWeight: 'bold',
    color: THEME.colors.background,
  },
  description: {
    fontSize: THEME.fonts.sizes.sm,
    color: THEME.colors.text.tertiary,
    lineHeight: 20,
    marginBottom: THEME.spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: THEME.spacing.md,
  },
  infoItem: {
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: THEME.fonts.sizes.xs,
    color: THEME.colors.text.tertiary,
    marginBottom: THEME.spacing.xs,
  },
  infoValue: {
    fontSize: THEME.fonts.sizes.sm,
    fontWeight: '600',
    color: THEME.colors.text.primary,
  },
  progressContainer: {
    marginBottom: THEME.spacing.md,
  },
  progressTrack: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: THEME.colors.accent,
    borderRadius: 2,
  },
  playButton: {
    marginTop: THEME.spacing.sm,
  },
});