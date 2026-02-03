import { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useLocation } from '@/contexts/LocationContext';
import { useNearbyAlerts } from '@/hooks/useAlerts';
import { colors, spacing, borderRadius, typography, shadows } from '@/utils/theme';
import AlertMap from '@/components/maps/AlertMap';
import AlertCard from '@/components/alerts/AlertCard';
import type { Alert, AlertType } from '@pawsglobal/types';

type ViewMode = 'map' | 'list';
type FilterType = 'all' | AlertType;

export default function AlertsScreen() {
  const router = useRouter();
  const { geoPoint } = useLocation();

  const [viewMode, setViewMode] = useState<ViewMode>('map');
  const [filter, setFilter] = useState<FilterType>('all');
  const [radius_km] = useState(10);

  const { alerts, isLoading, refresh } = useNearbyAlerts(
    geoPoint?.coordinates[1] ?? 52.3676, // Default to Amsterdam
    geoPoint?.coordinates[0] ?? 4.9041,
    radius_km
  );

  const filteredAlerts = useMemo(() => {
    if (!alerts) return [];
    if (filter === 'all') return alerts;
    return alerts.filter((a) => a.alert_type === filter);
  }, [alerts, filter]);

  const handleAlertPress = useCallback(
    (alert: Alert) => {
      router.push(`/(modals)/alert-details?id=${alert.id}`);
    },
    [router]
  );


  const renderFilterButton = (type: FilterType, label: string, icon: string) => (
    <TouchableOpacity
      style={[
        styles.filterButton,
        filter === type && styles.filterButtonActive,
        type === 'lost' && filter === type && { backgroundColor: colors.lostDog },
        type === 'found' && filter === type && { backgroundColor: colors.foundDog },
      ]}
      onPress={() => setFilter(type)}
    >
      <Ionicons
        name={icon as any}
        size={16}
        color={filter === type ? colors.white : colors.textSecondary}
      />
      <Text
        style={[
          styles.filterButtonText,
          filter === type && styles.filterButtonTextActive,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Alerts</Text>
        <View style={styles.headerActions}>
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

      {/* Filters */}
      <View style={styles.filters}>
        {renderFilterButton('all', 'All', 'apps')}
        {renderFilterButton('lost', 'Lost', 'alert-circle')}
        {renderFilterButton('found', 'Found', 'checkmark-circle')}
      </View>

      {/* Content */}
      {viewMode === 'map' ? (
        <View style={styles.mapContainer}>
          <AlertMap
            alerts={filteredAlerts}
            onAlertPress={handleAlertPress}
          />

          {/* Floating Alert Count */}
          <View style={styles.alertCountBadge}>
            <Text style={styles.alertCountText}>
              {filteredAlerts.length} alert{filteredAlerts.length !== 1 ? 's' : ''} nearby
            </Text>
          </View>
        </View>
      ) : (
        <FlatList
          data={filteredAlerts}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <AlertCard
              alert={item}
              onPress={() => handleAlertPress(item)}
            />
          )}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons
                name={filter === 'lost' ? 'happy' : 'information-circle'}
                size={48}
                color={colors.textDisabled}
              />
              <Text style={styles.emptyStateTitle}>
                {filter === 'lost'
                  ? 'No lost dogs nearby'
                  : 'No alerts in this area'}
              </Text>
              <Text style={styles.emptyStateText}>
                {filter === 'lost'
                  ? "That's great news! All dogs are safe."
                  : 'Try expanding your search radius.'}
              </Text>
            </View>
          }
          refreshing={isLoading}
          onRefresh={refresh}
        />
      )}

      {/* FAB - Report Lost Dog */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/(modals)/report-lost-dog')}
      >
        <Ionicons name="add" size={28} color={colors.white} />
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
  },
  viewToggle: {
    padding: spacing.sm,
  },
  filters: {
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.sm,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.background,
    gap: spacing.xs,
  },
  filterButtonActive: {
    backgroundColor: colors.primary,
  },
  filterButtonText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  filterButtonTextActive: {
    color: colors.white,
    fontWeight: '600',
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  alertCountBadge: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.md,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    ...shadows.md,
  },
  alertCountText: {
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
  fab: {
    position: 'absolute',
    bottom: spacing.xl,
    right: spacing.md,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.lostDog,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.lg,
  },
});
