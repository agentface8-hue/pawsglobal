// ============================================
// PawsGlobal - Venues: Venue Card
// ============================================

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, typography } from '@/utils/theme';
import Card from '@/components/ui/Card';
import type { VenueWithDistance } from '@pawsglobal/types';

interface VenueCardProps {
    venue: VenueWithDistance;
    onPress: () => void;
}

export default function VenueCard({ venue, onPress }: VenueCardProps) {
    const getCategoryIcon = (category: string) => {
        switch (category) {
            case 'restaurant': return 'restaurant';
            case 'cafe': return 'cafe';
            case 'bar': return 'beer';
            case 'hotel': return 'bed';
            case 'store': return 'cart';
            case 'groomer': return 'cut';
            case 'vet': return 'medkit';
            default: return 'business';
        }
    };

    return (
        <TouchableOpacity onPress={onPress} activeOpacity={0.9}>
            <Card style={styles.card}>
                <View style={styles.row}>
                    <Image
                        source={{ uri: (venue.photos && venue.photos[0]) || 'https://via.placeholder.com/150' }}
                        style={styles.image}
                    />
                    <View style={styles.content}>
                        <View style={styles.header}>
                            <Text style={styles.name} numberOfLines={1}>{venue.name}</Text>
                            <Text style={styles.distance}>{venue.distance_km.toFixed(1)} km</Text>
                        </View>

                        <View style={styles.categoryRow}>
                            <Ionicons name={getCategoryIcon(venue.category) as any} size={14} color={colors.textSecondary} />
                            <Text style={styles.categoryText}>{venue.category.charAt(0).toUpperCase() + venue.category.slice(1)}</Text>
                        </View>

                        <View style={styles.tags}>
                            {venue.dogs_allowed_inside && (
                                <View style={[styles.tag, { backgroundColor: '#E8F5E9' }]}>
                                    <Text style={[styles.tagText, { color: '#2E7D32' }]}>Inside Allowed</Text>
                                </View>
                            )}
                            {venue.water_bowls_available && (
                                <View style={[styles.tag, { backgroundColor: '#E3F2FD' }]}>
                                    <Text style={[styles.tagText, { color: '#1565C0' }]}>Water Bowls</Text>
                                </View>
                            )}
                        </View>

                        <View style={styles.footer}>
                            <View style={styles.rating}>
                                <Ionicons name="star" size={14} color="#FFD700" />
                                <Text style={styles.ratingText}>{venue.avg_rating || 'N/A'}</Text>
                                <Text style={styles.reviewCount}>({venue.review_count || 0})</Text>
                            </View>
                            {venue.is_verified && <Ionicons name="checkmark-circle" size={16} color={colors.primary} />}
                        </View>
                    </View>
                </View>
            </Card>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        padding: spacing.sm,
        marginBottom: spacing.xs,
    },
    row: {
        flexDirection: 'row',
    },
    image: {
        width: 100,
        height: 100,
        borderRadius: borderRadius.md,
        backgroundColor: colors.gray100,
    },
    content: {
        flex: 1,
        marginLeft: spacing.md,
        justifyContent: 'space-between',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    name: {
        ...typography.h4,
        color: colors.textPrimary,
        flex: 1,
        marginRight: spacing.sm,
    },
    distance: {
        ...typography.caption,
        color: colors.textTertiary,
    },
    categoryRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginTop: 2,
    },
    categoryText: {
        ...typography.caption,
        color: colors.textSecondary,
    },
    tags: {
        flexDirection: 'row',
        gap: spacing.xs,
        marginTop: 6,
    },
    tag: {
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
    },
    tagText: {
        fontSize: 9,
        fontWeight: '700',
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 6,
    },
    rating: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    ratingText: {
        ...typography.caption,
        fontWeight: '700',
        color: colors.textPrimary,
    },
    reviewCount: {
        ...typography.caption,
        color: colors.textTertiary,
    },
});
