// ============================================
// PawsGlobal - Tabs: Venues Discovery
// ============================================

import { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    FlatList,
    ScrollView,
    Switch,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useLocation } from '@/contexts/LocationContext';
import { useNearbyVenues } from '@/hooks/useVenues';
import { colors, spacing, borderRadius, typography } from '@/utils/theme';
import VenueCard from '@/components/venues/VenueCard';
import type { VenueWithDistance, VenueCategory } from '@pawsglobal/types';

const CATEGORIES: { key: VenueCategory | 'all'; label: string; icon: string }[] = [
    { key: 'all', label: 'All', icon: 'apps' },
    { key: 'restaurant', label: 'Dining', icon: 'restaurant' },
    { key: 'cafe', label: 'Cafe', icon: 'cafe' },
    { key: 'bar', label: 'Bar', icon: 'beer' },
    { key: 'hotel', label: 'Hotels', icon: 'bed' },
    { key: 'store', label: 'Shops', icon: 'cart' },
    { key: 'groomer', label: 'Grooming', icon: 'cut' },
    { key: 'vet', label: 'Vets', icon: 'medkit' },
];

export default function VenuesScreen() {
    const router = useRouter();
    const { geoPoint } = useLocation();

    const [category, setCategory] = useState<VenueCategory | 'all'>('all');
    const [dogsInside, setDogsInside] = useState(false);
    const [radius_km] = useState(5);

    const { venues, isLoading, refresh } = useNearbyVenues(
        geoPoint?.coordinates[1] ?? 52.3676,
        geoPoint?.coordinates[0] ?? 4.9041,
        radius_km,
        category === 'all' ? undefined : category,
        dogsInside
    );

    const handleVenuePress = useCallback(
        (venue: VenueWithDistance) => {
            router.push(`/(modals)/venue-details?id=${venue.id}`);
        },
        [router]
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.title}>Venues</Text>
                <TouchableOpacity style={styles.searchButton}>
                    <Ionicons name="search" size={24} color={colors.primary} />
                </TouchableOpacity>
            </View>

            {/* Category Filter */}
            <View style={styles.filters}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.categoryScroll}
                >
                    {CATEGORIES.map((cat) => (
                        <TouchableOpacity
                            key={cat.key}
                            style={[
                                styles.categoryButton,
                                category === cat.key && styles.categoryButtonActive,
                            ]}
                            onPress={() => setCategory(cat.key)}
                        >
                            <Ionicons
                                name={cat.icon as any}
                                size={18}
                                color={category === cat.key ? colors.white : colors.textSecondary}
                            />
                            <Text
                                style={[
                                    styles.categoryText,
                                    category === cat.key && styles.categoryTextActive,
                                ]}
                            >
                                {cat.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                <View style={styles.filterOptions}>
                    <View style={styles.optionItem}>
                        <Text style={styles.optionLabel}>Dogs allowed inside</Text>
                        <Switch
                            value={dogsInside}
                            onValueChange={setDogsInside}
                            trackColor={{ false: colors.border, true: colors.primaryLight }}
                            thumbColor={dogsInside ? colors.primary : colors.white}
                        />
                    </View>
                </View>
            </View>

            {/* List */}
            <FlatList
                data={venues}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <VenueCard
                        venue={item}
                        onPress={() => handleVenuePress(item)}
                    />
                )}
                contentContainerStyle={styles.listContent}
                ItemSeparatorComponent={() => <View style={styles.separator} />}
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <Ionicons name="business" size={48} color={colors.textDisabled} />
                        <Text style={styles.emptyStateTitle}>No venues found</Text>
                        <Text style={styles.emptyStateText}>
                            Try changing your filters or area.
                        </Text>
                    </View>
                }
                refreshing={isLoading}
                onRefresh={refresh}
            />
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
    searchButton: {
        padding: spacing.sm,
    },
    filters: {
        backgroundColor: colors.white,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    categoryScroll: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.md,
        gap: spacing.sm,
    },
    categoryButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.full,
        backgroundColor: colors.background,
        gap: spacing.xs,
    },
    categoryButtonActive: {
        backgroundColor: colors.primary,
    },
    categoryText: {
        ...typography.bodySmall,
        color: colors.textSecondary,
        fontWeight: '600',
    },
    categoryTextActive: {
        color: colors.white,
    },
    filterOptions: {
        paddingHorizontal: spacing.md,
        paddingBottom: spacing.sm,
    },
    optionItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    optionLabel: {
        ...typography.bodySmall,
        color: colors.textPrimary,
    },
    listContent: {
        padding: spacing.md,
    },
    separator: {
        height: spacing.sm,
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
    },
});
