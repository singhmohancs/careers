// ChallengeList component - Displays list of music challenges
import React from 'react';
import { FlatList, StyleSheet, ListRenderItem } from 'react-native';
import { ChallengeCard } from './ChallengeCard';
import { THEME } from '../../constants/theme';
import type { MusicChallenge } from '../../types';

interface ChallengeListProps {
  challenges: MusicChallenge[];
  currentTrackId: string | null;
  isPlaying: boolean;
  onPlayChallenge: (challenge: MusicChallenge) => void;
  onRefresh?: () => void;
  refreshing?: boolean;
}

export const ChallengeList: React.FC<ChallengeListProps> = React.memo(({
  challenges,
  currentTrackId,
  isPlaying,
  onPlayChallenge,
  onRefresh,
  refreshing = false,
}) => {
  const renderChallenge: ListRenderItem<MusicChallenge> = ({ item }) => (
    <ChallengeCard
      challenge={item}
      onPlay={onPlayChallenge}
      isCurrentTrack={currentTrackId === item.id}
      isPlaying={isPlaying}
    />
  );

  const keyExtractor = (item: MusicChallenge) => item.id;

  return (
    <FlatList
      data={challenges}
      renderItem={renderChallenge}
      keyExtractor={keyExtractor}
      contentContainerStyle={styles.listContainer}
      showsVerticalScrollIndicator={false}
      onRefresh={onRefresh}
      refreshing={refreshing}
      // Performance optimizations
      removeClippedSubviews={true}
      maxToRenderPerBatch={10}
      updateCellsBatchingPeriod={50}
      windowSize={10}
    />
  );
});

ChallengeList.displayName = 'ChallengeList';

const styles = StyleSheet.create({
  listContainer: {
    paddingBottom: THEME.spacing.xl,
  },
});
