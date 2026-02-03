import { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useLocation } from '@/contexts/LocationContext';
import { useSubscription } from '@/contexts/SubscriptionContext';
import { useNearbyTrails } from '@/hooks/useTrails';
import { colors, spacing, borderRadius, typography, shadows } from '@/utils/theme';
import TrailMap from '@/components/maps/TrailMap';
import TrailCard from '@/components/trails/TrailCard';
import type { TrailWithDistance, TrailDifficulty } from '@pawsglobal/types';

type ViewMode = 'map' | 'list';

const DIFFICULTIES: { key: TrailDifficulty | 'all'; label: string; color: string }[] = [
  { key: 'all', label: 'All', color: colors.textSecondary },
  { key: 'easy', label: 'Easy', color: colors.difficultyEasy },
  { key: 'moderate', label: 'Moderate', color: colors.difficultyModerate },
  { key: 'challenging', label: 'Challenging', color: colors.difficultyChallenging },
  { key: 'difficult', label: 'Difficult', color: colors.difficultyDifficult },
];

export default function TrailsScreen() {
  const router = useRouter();
  const { geoPoint } = useLocation();
  const { isPremium } = useSubscription();

  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [difficulty, setDifficulty] = useState<TrailDifficulty | 'all'>('all');
  const [offLeashOnly, setOffLeashOnly] = useState(false);

  const { trails, isLoading, refresh } = useNearbyTrails(
    geoPoint?.coordinates[1] ?? 52.3676,
    geoPoint?.coordinates[0] ?? 4.9041,
    25, // larger radius for trails
    difficulty === 'all' ? undefined : difficulty,
    offLeashOnly
  );

  const handleTrailPress = useCallback(
    (trail: TrailWithDistance) => {
      router.push(`/(modals)/trail-details?id=${trail.id}`);
    },
    [router]
  );

  const handleStartTrail = useCallback(
    (trail: TrailWithDistance) => {
      router.push(`/(modals)/trail-navigation?trailId=${trail.id}`);
    },
    [router]
  );

  const handleDownloadTrail = useCallback(
    () => {
      // Premium feature - download for offline
      if (!isPremium) {
        router.push('/(modals)/subscription');
        return;
      }
      // TODO: Implement download
    },
    [isPremium, router]
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Trails</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.filterToggle}
            onPress={() => setOffLeashOnly(!offLeashOnly)}
          >
            <Ionicons
              name={offLeashOnly ? 'paw' : 'paw-outline'}
              size={20}
              color={offLeashOnly ? colors.primary : colors.textSecondary}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.viewToggle}
            onPress={() => setViewMode(viewMode === 'map' ? 'list' : 'map')}
          >
            <Ionicons
              name={viewMode === 'map' ? 'list' : 'map'}
              size={24}
              color={colors.primary}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Difficulty Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filterContent}
      >
        {DIFFICULTIES.map((d) => (
          <TouchableOpacity
            key={d.key}
            style={[
              styles.difficultyButton,
              difficulty === d.key && { backgroundColor: d.color },
            ]}
            onPress={() => setDifficulty(d.key)}
          >
            <Text
              style={[
                styles.difficultyText,
                difficulty === d.key && styles.difficultyTextActive,
              ]}
            >
              {d.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Content */}
      {viewMode === 'map' ? (
        <View style={styles.mapContainer}>
          <TrailMap
            trails={trails || []}
            onTrailPress={handleTrailPress}
          />
        </View>
      ) : (
        <FlatList
          data={trails}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TrailCard
              trail={item}
              onPress={() => handleTrailPress(item)}
              onStart={() => handleStartTrail(item)}
              onDownload={() => handleDownloadTrail()}
              isPremium={isPremium}
            />
          )}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="map" size={48} color={colors.textDisabled} />
              <Text style={styles.emptyStateTitle}>No trails found</Text>
              <Text style={styles.emptyStateText}>
                Try adjusting your filters or expanding the search area
              </Text>
            </View>
          }
          refreshing={isLoading}
          onRefresh={refresh}
        />
      )}

      {/* FAB - Free Walk (no trail) */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/(modals)/trail-navigation')}
      >
        <Ionicons name="walk" size={24} color={colors.white} />
        <Text style={styles.fabText}>Free Walk</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  filterToggle: {
    padding: spacing.sm,
  },
  viewToggle: {
    padding: spacing.sm,
  },
  filterScroll: {
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  filterContent: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  difficultyButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.background,
    marginRight: spacing.sm,
  },
  difficultyText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  difficultyTextActive: {
    color: colors.white,
  },
  mapContainer: {
    flex: 1,
  },
  listContent: {
    padding: spacing.md,
  },
  separator: {
    height: spacing.md,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
  },
  emptyStateTitle: {
    ...typography.h4,
    color: colors.textPrimary,
    marginTop: spacing.md,
  },
  emptyStateText: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    bottom: spacing.xl,
    right: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.full,
    backgroundColor: colors.secondary,
    gap: spacing.sm,
    ...shadows.lg,
  },
  fabText: {
    ...typography.button,
    color: colors.white,
  },
});
