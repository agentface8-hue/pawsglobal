import { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Switch,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useLocation } from '@/contexts/LocationContext';
import { useNearbyParks } from '@/hooks/useParks';
import { colors, spacing, borderRadius, typography, shadows } from '@/utils/theme';
import ParkMap from '@/components/maps/ParkMap';
import ParkCard from '@/components/parks/ParkCard';
import type { ParkWithDistance } from '@pawsglobal/types';

type ViewMode = 'map' | 'list';

export default function ParksScreen() {
  const router = useRouter();
  const { geoPoint } = useLocation();

  const [viewMode, setViewMode] = useState<ViewMode>('map');
  const [losloopgebiedOnly, setLosloopgebiedOnly] = useState(false);
  const [radius_km] = useState(5);

  const { parks, isLoading, refresh } = useNearbyParks(
    geoPoint?.coordinates[1] ?? 52.3676,
    geoPoint?.coordinates[0] ?? 4.9041,
    radius_km,
    losloopgebiedOnly
  );

  const handleParkPress = useCallback(
    (park: ParkWithDistance) => {
      router.push(`/(modals)/park-details?id=${park.id}`);
    },
    [router]
  );

  const handleCheckIn = useCallback(
    (park: ParkWithDistance) => {
      router.push(`/(modals)/park-checkin?parkId=${park.id}`);
    },
    [router]
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Dog Parks</Text>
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

      {/* Filters */}
      <View style={styles.filters}>
        <View style={styles.filterRow}>
          <View style={styles.filterItem}>
            <Ionicons name="paw" size={20} color={colors.primary} />
            <Text style={styles.filterLabel}>Off-leash only</Text>
            <Switch
              value={losloopgebiedOnly}
              onValueChange={setLosloopgebiedOnly}
              trackColor={{ false: colors.border, true: colors.primaryLight }}
              thumbColor={losloopgebiedOnly ? colors.primary : colors.white}
            />
          </View>
        </View>

        {/* Legend for Dutch users */}
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.offLeashZone }]} />
            <Text style={styles.legendText}>Losloopgebied</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.leashRequired }]} />
            <Text style={styles.legendText}>Leash Required</Text>
          </View>
        </View>
      </View>

      {/* Content */}
      {viewMode === 'map' ? (
        <View style={styles.mapContainer}>
          <ParkMap
            parks={parks || []}
            onParkPress={handleParkPress}
          />

          {/* Park Count Badge */}
          <View style={styles.countBadge}>
            <Text style={styles.countText}>
              {parks?.length ?? 0} park{(parks?.length ?? 0) !== 1 ? 's' : ''} nearby
            </Text>
          </View>
        </View>
      ) : (
        <FlatList
          data={parks}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ParkCard
              park={item}
              onPress={() => handleParkPress(item)}
              onCheckIn={() => handleCheckIn(item)}
            />
          )}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="leaf" size={48} color={colors.textDisabled} />
              <Text style={styles.emptyStateTitle}>No parks found</Text>
              <Text style={styles.emptyStateText}>
                {losloopgebiedOnly
                  ? 'Try disabling the off-leash filter'
                  : 'Try expanding your search area'}
              </Text>
            </View>
          }
          refreshing={isLoading}
          onRefresh={refresh}
        />
      )}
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
  viewToggle: {
    padding: spacing.sm,
  },
  filters: {
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  filterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  filterItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  filterLabel: {
    ...typography.body,
    color: colors.textPrimary,
  },
  legend: {
    flexDirection: 'row',
    marginTop: spacing.sm,
    gap: spacing.lg,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  countBadge: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.md,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    ...shadows.md,
  },
  countText: {
    ...typography.bodySmall,
    color: colors.textPrimary,
    fontWeight: '600',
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
});
