// Challenge Detail Modal - Individual challenge view with completion tracking
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlassCard, GlassButton } from '../../components/ui/GlassCard';
import { useMusicPlayer } from '../../hooks/useMusicPlayer';
import { useMusicStore, selectChallenges, selectCurrentTrack, selectIsPlaying } from '../../stores/musicStore';
import { useUserStore, selectCompletedChallenges } from '../../stores/userStore';
import { THEME } from '../../constants/theme';
import {
  Music,
  CheckCircle,
  Clock,
  Trophy,
  Star,
  Play,
  Headphones,
} from 'lucide-react-native';
import { formatDuration } from '../../utils/formatters';
import { getDifficultyColor } from '../../utils/styling';

export default function ChallengeDetailModal() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const challenges = useMusicStore(selectChallenges);
  const currentTrack = useMusicStore(selectCurrentTrack);
  const isPlaying = useMusicStore(selectIsPlaying);
  const completedChallenges = useUserStore(selectCompletedChallenges);
  const { play } = useMusicPlayer();

  // Find the challenge by ID
  const challenge = challenges.find((c) => c.id === id);

  if (!challenge) {
    return (
      <SafeAreaView style={styles.container}>
        <GlassCard style={styles.errorCard}>
          <Music size={64} color={THEME.colors.text.secondary} />
          <Text style={styles.errorText}>Challenge not found</Text>
        </GlassCard>
      </SafeAreaView>
    );
  }

  const isCurrentTrack = currentTrack?.id === challenge.id;
  const isCompleted = completedChallenges.includes(challenge.id);

  const handlePlay = async () => {
    await play(challenge);
    // Navigate to player modal
    router.push('/(modals)/player');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Card */}
        <GlassCard
          contentContainerStyle={styles.headerCard}
          gradientColors={
            isCurrentTrack
              ? THEME.glass.gradientColors.primary
              : THEME.glass.gradientColors.card
          }
        >
          <View style={styles.iconContainer}>
            {isCompleted ? (
              <CheckCircle size={64} color={THEME.colors.secondary} />
            ) : (
              <Headphones size={64} color={THEME.colors.accent} />
            )}
          </View>
          <Text style={styles.title}>{challenge.title}</Text>
          <Text style={styles.artist}>{challenge.artist}</Text>

          <View style={[
            styles.difficultyBadge,
            { backgroundColor: getDifficultyColor(challenge.difficulty) }
          ]}>
            <Text style={styles.difficultyText}>
              {challenge.difficulty.toUpperCase()}
            </Text>
          </View>
        </GlassCard>

        {/* Description Card */}
        <GlassCard contentContainerStyle={styles.descriptionCard}>
          <Text style={styles.sectionTitle}>About This Challenge</Text>
          <Text style={styles.description}>{challenge.description}</Text>
        </GlassCard>

        {/* Stats Card */}
        <GlassCard contentContainerStyle={styles.statsCard}>
          <Text style={styles.sectionTitle}>Challenge Details</Text>

          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <View style={styles.statIcon}>
                <Clock size={24} color={THEME.colors.accent} />
              </View>
              <Text style={styles.statLabel}>Duration</Text>
              <Text style={styles.statValue}>{formatDuration(challenge.duration)}</Text>
            </View>

            <View style={styles.statItem}>
              <View style={styles.statIcon}>
                <Trophy size={24} color={THEME.colors.accent} />
              </View>
              <Text style={styles.statLabel}>Points</Text>
              <Text style={styles.statValue}>{challenge.points}</Text>
            </View>

            <View style={styles.statItem}>
              <View style={styles.statIcon}>
                <Star size={24} color={THEME.colors.accent} />
              </View>
              <Text style={styles.statLabel}>Difficulty</Text>
              <Text style={styles.statValue}>
                {challenge.difficulty.charAt(0).toUpperCase() + challenge.difficulty.slice(1)}
              </Text>
            </View>
          </View>
        </GlassCard>

        {/* Progress Card */}
        <GlassCard contentContainerStyle={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.sectionTitle}>Your Progress</Text>
            <Text style={styles.progressPercentage}>
              {Math.round(challenge.progress)}%
            </Text>
          </View>

          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${challenge.progress}%` }
              ]}
            />
          </View>

          <View style={styles.statusRow}>
            {isCompleted ? (
              <>
                <CheckCircle size={20} color={THEME.colors.secondary} />
                <Text style={[styles.statusText, { color: THEME.colors.secondary }]}>
                  Completed
                </Text>
              </>
            ) : challenge.progress > 0 ? (
              <>
                <Music size={20} color={THEME.colors.accent} />
                <Text style={[styles.statusText, { color: THEME.colors.accent }]}>
                  In Progress
                </Text>
              </>
            ) : (
              <>
                <Play size={20} color={THEME.colors.text.secondary} />
                <Text style={[styles.statusText, { color: THEME.colors.text.secondary }]}>
                  Not Started
                </Text>
              </>
            )}
          </View>

          {challenge.completedAt && (
            <Text style={styles.completedDate}>
              Completed on {new Date(challenge.completedAt).toLocaleDateString()}
            </Text>
          )}
        </GlassCard>

        {/* Action Button */}
        <GlassButton
          title={
            isCompleted ? (
              <View style={styles.buttonContent}>
                <CheckCircle size={24} color={THEME.colors.text.primary} />
                <Text style={styles.buttonText}>Play Again</Text>
              </View>
            ) : isCurrentTrack && isPlaying ? (
              <View style={styles.buttonContent}>
                <Music size={24} color={THEME.colors.text.primary} />
                <Text style={styles.buttonText}>Now Playing</Text>
              </View>
            ) : challenge.progress > 0 ? (
              <View style={styles.buttonContent}>
                <Play size={24} color={THEME.colors.text.primary} />
                <Text style={styles.buttonText}>Continue Challenge</Text>
              </View>
            ) : (
              <View style={styles.buttonContent}>
                <Play size={24} color={THEME.colors.text.primary} />
                <Text style={styles.buttonText}>Start Challenge</Text>
              </View>
            )
          }
          onPress={handlePlay}
          variant="primary"
          style={styles.actionButton}
          accessibilityLabel={`Start ${challenge.title} challenge`}
          accessibilityHint={`Play this ${challenge.difficulty} challenge to earn ${challenge.points} points`}
          accessibilityRole="button"
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.colors.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: THEME.spacing.lg,
    gap: THEME.spacing.md,
    paddingBottom: THEME.spacing.xxl,
  },
  errorCard: {
    margin: THEME.spacing.xl,
    alignItems: 'center',
    gap: THEME.spacing.md,
  },
  errorText: {
    fontSize: THEME.fonts.sizes.xl,
    fontWeight: 'bold',
    color: THEME.colors.text.primary,
  },
  headerCard: {
    alignItems: 'center',
    gap: THEME.spacing.sm,
    paddingVertical: THEME.spacing.xl,
  },
  iconContainer: {
    marginBottom: THEME.spacing.md,
  },
  title: {
    fontSize: THEME.fonts.sizes.xxl,
    fontWeight: 'bold',
    color: THEME.colors.text.primary,
    textAlign: 'center',
  },
  artist: {
    fontSize: THEME.fonts.sizes.lg,
    color: THEME.colors.text.secondary,
    textAlign: 'center',
    marginBottom: THEME.spacing.sm,
  },
  difficultyBadge: {
    paddingHorizontal: THEME.spacing.md,
    paddingVertical: THEME.spacing.sm,
    borderRadius: THEME.borderRadius.sm,
  },
  difficultyText: {
    fontSize: THEME.fonts.sizes.sm,
    fontWeight: 'bold',
    color: THEME.colors.background,
  },
  descriptionCard: {
    gap: THEME.spacing.sm,
  },
  sectionTitle: {
    fontSize: THEME.fonts.sizes.lg,
    fontWeight: 'bold',
    color: THEME.colors.text.primary,
  },
  description: {
    fontSize: THEME.fonts.sizes.md,
    color: THEME.colors.text.secondary,
    lineHeight: 22,
  },
  statsCard: {
    gap: THEME.spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: THEME.spacing.md,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: THEME.spacing.xs,
  },
  statIcon: {
    marginBottom: THEME.spacing.xs,
  },
  statLabel: {
    fontSize: THEME.fonts.sizes.xs,
    color: THEME.colors.text.tertiary,
    textTransform: 'uppercase',
  },
  statValue: {
    fontSize: THEME.fonts.sizes.lg,
    fontWeight: 'bold',
    color: THEME.colors.text.primary,
  },
  progressCard: {
    gap: THEME.spacing.md,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressPercentage: {
    fontSize: THEME.fonts.sizes.xl,
    fontWeight: 'bold',
    color: THEME.colors.accent,
  },
  progressTrack: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: THEME.colors.accent,
    borderRadius: 4,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: THEME.spacing.sm,
    justifyContent: 'center',
  },
  statusText: {
    fontSize: THEME.fonts.sizes.md,
    fontWeight: '600',
  },
  completedDate: {
    fontSize: THEME.fonts.sizes.sm,
    color: THEME.colors.text.tertiary,
    textAlign: 'center',
  },
  actionButton: {
    marginTop: THEME.spacing.md,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: THEME.spacing.sm,
  },
  buttonText: {
    fontSize: THEME.fonts.sizes.md,
    fontWeight: '600',
    color: THEME.colors.text.primary,
  },
});
