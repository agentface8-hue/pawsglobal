// ============================================
// PawsGlobal - Parks: Park Card
// ============================================

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, typography } from '@/utils/theme';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import type { ParkWithDistance } from '@pawsglobal/types';

interface ParkCardProps {
    park: ParkWithDistance;
    onPress: () => void;
    onCheckIn: () => void;
}

export default function ParkCard({ park, onPress, onCheckIn }: ParkCardProps) {
    const getDensityColor = (count: number) => {
        if (count < 5) return colors.densityLow;
        if (count < 15) return colors.densityMedium;
        return colors.densityHigh;
    };

    return (
        <TouchableOpacity onPress={onPress} activeOpacity={0.9}>
            <Card style={styles.card}>
                <View style={styles.header}>
                    <View style={styles.titleContainer}>
                        <Text style={styles.name}>{park.name}</Text>
                        {park.is_losloopgebied && (
                            <View style={styles.offLeashBadge}>
                                <Text style={styles.offLeashText}>OFF-LEASH</Text>
                            </View>
                        )}
                    </View>
                    <Text style={styles.distanceText}>{park.distance_km.toFixed(1)} km</Text>
                </View>

                <View style={styles.densityContainer}>
                    <View style={[styles.densityIndicator, { backgroundColor: getDensityColor(park.current_dog_count || 0) }]} />
                    <Text style={styles.densityText}>
                        <Text style={styles.countText}>{park.current_dog_count || 0}</Text> dogs currently here
                    </Text>
                </View>

                <View style={styles.features}>
                    {park.has_fence && (
                        <View style={styles.featureItem}>
                            <Ionicons name="shield-checkmark" size={14} color={colors.textSecondary} />
                            <Text style={styles.featureText}>Fenced</Text>
                        </View>
                    )}
                    {park.has_water && (
                        <View style={styles.featureItem}>
                            <Ionicons name="water" size={14} color={colors.textSecondary} />
                            <Text style={styles.featureText}>Water</Text>
                        </View>
                    )}
                </View>

                <Button
                    title="Check In"
                    onPress={onCheckIn}
                    variant="outline"
                    size="small"
                    style={styles.checkInButton}
                />
            </Card>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        padding: spacing.md,
        marginBottom: spacing.xs,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: spacing.sm,
    },
    titleContainer: {
        flex: 1,
    },
    name: {
        ...typography.h4,
        color: colors.textPrimary,
    },
    offLeashBadge: {
        backgroundColor: colors.offLeashZone,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: borderRadius.sm,
        marginTop: 4,
        alignSelf: 'flex-start',
    },
    offLeashText: {
        color: colors.white,
        fontSize: 10,
        fontWeight: '800',
    },
    distanceText: {
        ...typography.caption,
        color: colors.textSecondary,
    },
    densityContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.gray100,
        padding: spacing.sm,
        borderRadius: borderRadius.md,
        marginBottom: spacing.md,
    },
    densityIndicator: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: spacing.sm,
    },
    densityText: {
        ...typography.bodySmall,
        color: colors.textPrimary,
    },
    countText: {
        fontWeight: '700',
    },
    features: {
        flexDirection: 'row',
        gap: spacing.md,
        marginBottom: spacing.md,
    },
    featureItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    featureText: {
        ...typography.caption,
        color: colors.textSecondary,
    },
    checkInButton: {
        marginTop: spacing.xs,
    },
});
