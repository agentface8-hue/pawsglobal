import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useLocation } from '@/contexts/LocationContext';
import { useSubscription } from '@/contexts/SubscriptionContext';
import { useDogs } from '@/hooks/useDogs';
import { useNearbyAlerts } from '@/hooks/useAlerts';
import { colors, spacing, borderRadius, typography, shadows } from '@/utils/theme';
import DogCard from '@/components/dogs/DogCard';
import AlertCard from '@/components/alerts/AlertCard';
export default function HomeScreen() {
  const router = useRouter();
  const { geoPoint, error: locationError, requestPermission } = useLocation();
  const { tier } = useSubscription();
  const { dogs, isLoading: dogsLoading, refresh: refreshDogs } = useDogs();
  const { alerts, isLoading: alertsLoading, refresh: refreshAlerts } = useNearbyAlerts(
    geoPoint?.coordinates[1] ?? 0,
    geoPoint?.coordinates[0] ?? 0,
    10
  );

  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refreshDogs(), refreshAlerts()]);
    setRefreshing(false);
  }, [refreshDogs, refreshAlerts]);

  // Request location permission on mount
  useEffect(() => {
    if (!geoPoint) {
      requestPermission();
    }
  }, []);

  const recentAlerts = alerts?.slice(0, 3) ?? [];
  const lostDogAlerts = recentAlerts.filter((a) => a.alert_type === 'lost');

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Welcome Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Welcome back!</Text>
            <Text style={styles.subtitle}>
              {tier === 'premium' && '⭐ Premium Member'}
              {tier === 'professional' && '💎 Professional Member'}
              {tier === 'free' && "Let's explore together"}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.settingsButton}
            onPress={() => router.push('/settings')}
          >
            <Ionicons name="settings-outline" size={24} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={[styles.quickAction, { backgroundColor: colors.lostDog }]}
            onPress={() => router.push('/(modals)/report-lost-dog')}
          >
            <Ionicons name="alert-circle" size={24} color={colors.white} />
            <Text style={styles.quickActionText}>Report Lost</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.quickAction, { backgroundColor: colors.foundDog }]}
            onPress={() => router.push('/(modals)/report-sighting')}
          >
            <Ionicons name="checkmark-circle" size={24} color={colors.white} />
            <Text style={styles.quickActionText}>Found Dog</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.quickAction, { backgroundColor: colors.secondary }]}
            onPress={() => router.push('/(tabs)/parks')}
          >
            <Ionicons name="location" size={24} color={colors.white} />
            <Text style={styles.quickActionText}>Check In</Text>
          </TouchableOpacity>
        </View>

        {/* My Dogs Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>My Dogs</Text>
            <TouchableOpacity onPress={() => router.push('/dog/add')}>
              <Ionicons name="add-circle" size={24} color={colors.primary} />
            </TouchableOpacity>
          </View>

          {dogsLoading ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>Loading...</Text>
            </View>
          ) : dogs.length === 0 ? (
            <TouchableOpacity
              style={styles.addDogCard}
              onPress={() => router.push('/dog/add')}
            >
              <Ionicons name="paw" size={48} color={colors.textDisabled} />
              <Text style={styles.addDogText}>Add your first dog</Text>
            </TouchableOpacity>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.dogsScroll}
            >
              {dogs.map((dog) => (
                <DogCard
                  key={dog.id}
                  dog={dog}
                  onPress={() => router.push(`/dog/${dog.id}`)}
                  compact
                />
              ))}
            </ScrollView>
          )}
        </View>

        {/* Nearby Alerts Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Nearby Alerts</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/alerts')}>
              <Text style={styles.seeAllText}>See all</Text>
            </TouchableOpacity>
          </View>

          {locationError ? (
            <View style={styles.emptyState}>
              <Ionicons name="location-outline" size={32} color={colors.textDisabled} />
              <Text style={styles.emptyStateText}>Enable location to see nearby alerts</Text>
              <TouchableOpacity
                style={styles.enableButton}
                onPress={requestPermission}
              >
                <Text style={styles.enableButtonText}>Enable Location</Text>
              </TouchableOpacity>
            </View>
          ) : alertsLoading ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>Loading...</Text>
            </View>
          ) : lostDogAlerts.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="checkmark-circle" size={32} color={colors.success} />
              <Text style={styles.emptyStateText}>No lost dogs nearby</Text>
            </View>
          ) : (
            <View style={styles.alertsList}>
              {lostDogAlerts.map((alert) => (
                <AlertCard
                  key={alert.id}
                  alert={alert}
                  onPress={() => router.push(`/(tabs)/alerts?alertId=${alert.id}`)}
                />
              ))}
            </View>
          )}
        </View>

        {/* Location Status */}
        {geoPoint && (
          <View style={styles.locationStatus}>
            <Ionicons name="location" size={16} color={colors.textSecondary} />
            <Text style={styles.locationText}>
              Showing results for your current location
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  greeting: {
    ...typography.h2,
    color: colors.textPrimary,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  settingsButton: {
    padding: spacing.sm,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
  },
  quickAction: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginHorizontal: spacing.xs,
    ...shadows.md,
  },
  quickActionText: {
    ...typography.caption,
    color: colors.white,
    marginTop: spacing.xs,
    fontWeight: '600',
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  seeAllText: {
    ...typography.body,
    color: colors.primary,
  },
  dogsScroll: {
    paddingRight: spacing.md,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    ...shadows.sm,
  },
  emptyStateText: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  addDogCard: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  addDogText: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },
  alertsList: {
    gap: spacing.md,
  },
  enableButton: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
  },
  enableButtonText: {
    ...typography.button,
    color: colors.white,
  },
  locationStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
  },
  locationText: {
    ...typography.caption,
    color: colors.textSecondary,
    marginLeft: spacing.xs,
  },
});
