// Player modal - Full-screen audio player (Expo Router modal)
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  LayoutChangeEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlassCard, GlassButton } from '../../components/ui/GlassCard';
import { PointsCounter } from '../../components/ui/PointsCounter';
import { useMusicPlayer } from '../../hooks/useMusicPlayer';
import { usePointsCounter } from '../../hooks/usePointsCounter';
import { THEME } from '../../constants/theme';
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Music,
  CheckCircle,
  Headphones,
  Trophy,
  Clock
} from 'lucide-react-native';
import { formatTime } from '../../utils/formatters';

export default function PlayerModal() {
  const {
    currentTrack,
    isPlaying,
    currentPosition,
    duration,
    play,
    pause,
    resume,
    seekTo,
    loading,
    error
  } = useMusicPlayer();

  // Points counter hook for real-time points calculation
  const {
    currentPoints,
    pointsEarned,
    progress: pointsProgress,
    isActive: isCountingPoints,
    startCounting,
    stopCounting,
    resetProgress,
  } = usePointsCounter();

  // Store progress bar layout for instant seeking
  const progressBarLayout = useRef({ width: 0, pageX: 0 });

  // Start counting points when a track starts playing
  useEffect(() => {
    if (currentTrack && isPlaying && !currentTrack.completed) {
      startCounting({
        totalPoints: currentTrack.points,
        durationSeconds: currentTrack.duration,
        challengeId: currentTrack.id,
      });
    } else if (!isPlaying) {
      // Keep the counter active but don't reset when paused
      // This allows the counter to maintain state
    }
  }, [currentTrack, isPlaying, startCounting]);

  const getProgress = (): number => {
    if (!duration || duration === 0) return 0;
    return (currentPosition / duration) * 100;
  };

  const handleSeek = (percentage: number) => {
    if (duration) {
      const newPosition = (percentage / 100) * duration;
      seekTo(newPosition);
    }
  };

  // Store layout on mount/change for instant calculation
  const handleProgressLayout = (event: LayoutChangeEvent) => {
    const { width, x } = event.nativeEvent.layout;
    // Get page position for absolute calculations
    event.target.measure((fx, fy, w, h, pageX, pageY) => {
      progressBarLayout.current = { width: w, pageX };
    });
  };

  // Handle touch - instant calculation using stored layout
  const handleProgressTouch = (event: any) => {
    const { width, pageX } = progressBarLayout.current;
    if (width > 0) {
      const touchX = event.nativeEvent.pageX - pageX;
      const percentage = Math.max(0, Math.min(100, (touchX / width) * 100));
      handleSeek(percentage);
    }
  };

  const handlePlayPause = async () => {
    if (isPlaying) {
      pause();
    } else {
      if (currentTrack) {
        resume();
      }
    }
  };

  if (error) {
    Alert.alert('Playback Error', error);
  }

  if (!currentTrack) {
    return (
      <SafeAreaView style={styles.container}>
        <GlassCard style={styles.noTrackCard}>
          <Music size={64} color={THEME.colors.text.secondary} />
          <Text style={styles.noTrackText}>No track selected</Text>
          <Text style={styles.noTrackSubtext}>
            Go back and select a challenge to start playing music
          </Text>
        </GlassCard>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Track Info */}
        <GlassCard contentContainerStyle={styles.trackInfoCard}>
          <Text style={styles.trackTitle}>{currentTrack.title}</Text>
          <Text style={styles.trackArtist}>{currentTrack.artist}</Text>
          <Text style={styles.trackDescription}>{currentTrack.description}</Text>
        </GlassCard>

        {/* Real-time Points Counter - only show when challenge is in progress */}
        {!currentTrack.completed && (
          <PointsCounter
            currentPoints={currentPoints}
            totalPoints={currentTrack.points}
            isActive={isPlaying && !currentTrack.completed}
            progress={pointsProgress}
          />
        )}

        {/* Progress Section */}
        <GlassCard contentContainerStyle={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Clock size={16} color={THEME.colors.text.primary} />
            <Text style={styles.progressLabel}>Listening Progress</Text>
          </View>

          {/* Progress Bar */}
          <TouchableOpacity
            style={styles.progressTrack}
            onLayout={handleProgressLayout}
            onPress={handleProgressTouch}
            activeOpacity={0.8}
          >
            <View style={styles.progressBackground}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${getProgress()}%` }
                ]}
              />
            </View>
          </TouchableOpacity>

          {/* Time Display */}
          <View style={styles.timeContainer}>
            <Text style={styles.timeText}>{formatTime(currentPosition)}</Text>
            <Text style={styles.timeText}>{formatTime(duration)}</Text>
          </View>

          <Text style={styles.progressPercentage}>
            {Math.round(getProgress())}% Complete
          </Text>
        </GlassCard>

        {/* Challenge Progress / Completion */}
        {currentTrack.completed ? (
          <GlassCard
            contentContainerStyle={styles.completionCard}
            gradientColors={THEME.glass.gradientColors.primary}
          >
            <View style={styles.completionIcon}>
              <CheckCircle size={80} color={THEME.colors.secondary} />
            </View>
            <Text style={styles.completionTitle}>Challenge Complete!</Text>
            <Text style={styles.completionMessage}>
              Congratulations! You've earned {currentTrack.points} points
            </Text>
            {currentTrack.completedAt && (
              <Text style={styles.completedDate}>
                Completed on {new Date(currentTrack.completedAt).toLocaleDateString()}
              </Text>
            )}
            <GlassButton
              title="Play Again"
              onPress={() => play(currentTrack)}
              variant="primary"
              style={styles.playAgainButton}
              accessibilityLabel="Play this challenge again"
              accessibilityRole="button"
            />
          </GlassCard>
        ) : (
          <GlassCard contentContainerStyle={styles.challengeCard}>
            <View style={styles.challengeHeader}>
              <Trophy size={16} color={THEME.colors.text.primary} />
              <Text style={styles.challengeLabel}>Challenge Status</Text>
            </View>
            <View style={styles.challengeInfo}>
              <View style={styles.statusRow}>
                <Headphones size={18} color={THEME.colors.accent} />
                <Text style={[styles.challengeStatus, { color: THEME.colors.accent }]}>
                  In Progress
                </Text>
              </View>
              <Text style={styles.challengeProgress}>
                {Math.round(currentTrack.progress)}% of challenge complete
              </Text>
            </View>
          </GlassCard>
        )}
      </ScrollView>
      {/* Sticky bottom controls - always available for playback */}
      <View style={styles.controlsWrapper}>
        <View style={styles.controlsRow}>
          <GlassButton
            title={<SkipBack size={38} color={THEME.colors.text.primary} />}
            onPress={() => handleSeek(Math.max(0, getProgress() - (10 / duration) * 100))}
            variant="secondary"
            style={styles.controlButton}
            accessibilityLabel="Skip backward 10 seconds"
          />
          <GlassButton
            title={loading ? "..." : isPlaying ? <Pause size={38} color={THEME.colors.text.primary} /> : <Play size={38} color={THEME.colors.text.primary} />}
            onPress={handlePlayPause}
            variant="primary"
            style={styles.mainControlButton}
            loading={loading}
            accessibilityLabel={isPlaying ? "Pause" : "Play"}
          />
          <GlassButton
            title={<SkipForward size={38} color={THEME.colors.text.primary} />}
            onPress={() => handleSeek(Math.min(100, getProgress() + (10 / duration) * 100))}
            variant="secondary"
            style={styles.controlButton}
            accessibilityLabel="Skip forward 10 seconds"
          />
        </View>
        {currentTrack.completed && (
          <Text style={styles.replayNote}>
            Replaying completed challenge - points already earned
          </Text>
        )}
        {error && (
          <Text style={styles.errorText}>{error}</Text>
        )}
      </View>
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
    flexGrow: 1,
    padding: THEME.spacing.lg,
    justifyContent: 'space-between',
    gap: THEME.spacing.md,
    paddingBottom: THEME.spacing.lg + 80,
  },
  controlsWrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: THEME.spacing.lg,
    paddingBottom: THEME.spacing.md,
    backgroundColor: THEME.colors.glass,
  },
  noTrackCard: {
    margin: THEME.spacing.xl,
    alignItems: 'center',
    gap: THEME.spacing.md,
  },
  noTrackText: {
    fontSize: THEME.fonts.sizes.xl,
    fontWeight: 'bold',
    color: THEME.colors.text.primary,
  },
  noTrackSubtext: {
    fontSize: THEME.fonts.sizes.md,
    color: THEME.colors.text.secondary,
    textAlign: 'center',
  },
  trackInfoCard: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'flex-start',
    alignItems: 'center',
    gap: THEME.spacing.md,
  },
  trackTitle: {
    fontSize: THEME.fonts.sizes.xxl,
    fontWeight: 'bold',
    color: THEME.colors.text.primary,
    textAlign: 'center',
  },
  trackArtist: {
    fontSize: THEME.fonts.sizes.lg,
    color: THEME.colors.text.secondary,
    textAlign: 'center',
  },
  trackDescription: {
    fontSize: THEME.fonts.sizes.sm,
    color: THEME.colors.text.tertiary,
    textAlign: 'center',
  },
  pointsContainer: {
    alignItems: 'center',
  },
  pointsLabel: {
    fontSize: THEME.fonts.sizes.sm,
    color: THEME.colors.text.secondary,
  },
  pointsValue: {
    fontSize: THEME.fonts.sizes.xl,
    fontWeight: 'bold',
    color: THEME.colors.accent,
  },
  progressCard: {
    display: 'flex',
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: THEME.spacing.sm,
    marginBottom: THEME.spacing.md,
  },
  progressLabel: {
    fontSize: THEME.fonts.sizes.md,
    fontWeight: '600',
    color: THEME.colors.text.primary,
    textAlign: 'center',
  },
  progressTrack: {
    display: 'flex',
  },
  progressBackground: {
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
  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: THEME.spacing.xs,
  },
  timeText: {
    fontSize: THEME.fonts.sizes.sm,
    color: THEME.colors.text.secondary,
  },
  progressPercentage: {
    fontSize: THEME.fonts.sizes.lg,
    fontWeight: 'bold',
    color: THEME.colors.accent,
    textAlign: 'center',
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: THEME.spacing.md,
  },
  controlButton: {
    paddingHorizontal: 0,
  },
  mainControlButton: {
    paddingHorizontal: 0,
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: THEME.fonts.sizes.sm,
    textAlign: 'center',
  },
  replayNote: {
    color: THEME.colors.accent,
    fontSize: THEME.fonts.sizes.sm,
    textAlign: 'center',
    marginTop: THEME.spacing.sm,
    fontStyle: 'italic',
  },
  challengeCard: {
    marginBottom: THEME.spacing.md,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'flex-start',
    alignItems: 'center',
    gap: THEME.spacing.md,
  },
  challengeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: THEME.spacing.sm,
  },
  challengeLabel: {
    fontSize: THEME.fonts.sizes.md,
    fontWeight: '600',
    color: THEME.colors.text.primary,
    textAlign: 'center',
  },
  challengeInfo: {
    alignItems: 'center',
    gap: THEME.spacing.sm,
  },
  challengeStatus: {
    fontSize: THEME.fonts.sizes.lg,
    fontWeight: 'bold',
  },
  challengeProgress: {
    fontSize: THEME.fonts.sizes.sm,
    color: THEME.colors.text.secondary,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: THEME.spacing.sm,
  },
  completionCard: {
    marginBottom: THEME.spacing.md,
    alignItems: 'center',
    gap: THEME.spacing.md,
    paddingVertical: THEME.spacing.xl,
  },
  completionIcon: {
    marginBottom: THEME.spacing.sm,
  },
  completionTitle: {
    fontSize: THEME.fonts.sizes.xxl,
    fontWeight: 'bold',
    color: THEME.colors.secondary,
    textAlign: 'center',
  },
  completionMessage: {
    fontSize: THEME.fonts.sizes.md,
    color: THEME.colors.text.secondary,
    textAlign: 'center',
    paddingHorizontal: THEME.spacing.md,
  },
  completedDate: {
    fontSize: THEME.fonts.sizes.sm,
    color: THEME.colors.text.tertiary,
    textAlign: 'center',
    marginTop: THEME.spacing.xs,
  },
  playAgainButton: {
    marginTop: THEME.spacing.md,
    minWidth: 150,
  },
});