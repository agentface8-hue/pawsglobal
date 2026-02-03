// ============================================
// PawsGlobal - Trails: Trail Card
// ============================================

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, typography } from '@/utils/theme';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import type { TrailWithDistance } from '@pawsglobal/types';

interface TrailCardProps {
    trail: TrailWithDistance;
    onPress: () => void;
    onStart: () => void;
    onDownload: () => void;
    isPremium: boolean;
}

export default function TrailCard({ trail, onPress, onStart, onDownload, isPremium }: TrailCardProps) {
    const getDifficultyColor = (diff: string) => {
        switch (diff) {
            case 'easy': return colors.difficultyEasy;
            case 'moderate': return colors.difficultyModerate;
            case 'challenging': return colors.difficultyChallenging;
            case 'difficult': return colors.difficultyDifficult;
            default: return colors.primary;
        }
    };

    return (
        <TouchableOpacity onPress={onPress} activeOpacity={0.9}>
            <Card style={styles.card}>
                <View style={styles.header}>
                    <View style={styles.titleContainer}>
                        <Text style={styles.name}>{trail.name}</Text>
                        <View style={styles.metaRow}>
                            <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(trail.difficulty) }]}>
                                <Text style={styles.difficultyText}>{trail.difficulty.toUpperCase()}</Text>
                            </View>
                            <Text style={styles.distanceText}>{trail.distance_km} km • {trail.estimated_duration_min} min</Text>
                        </View>
                    </View>
                    <Text style={styles.proximityText}>{trail.distance_km.toFixed(1)} km away</Text>
                </View>

                <View style={styles.features}>
                    {trail.off_leash_allowed && (
                        <View style={styles.featureItem}>
                            <Ionicons name="paw" size={14} color={colors.primary} />
                            <Text style={styles.featureText}>Off-leash sections</Text>
                        </View>
                    )}
                    {trail.water_access_points && (
                        <View style={styles.featureItem}>
                            <Ionicons name="water" size={14} color={colors.secondary} />
                            <Text style={styles.featureText}>Water nearby</Text>
                        </View>
                    )}
                </View>

                <View style={styles.actions}>
                    <Button
                        title="Start Tracking"
                        onPress={onStart}
                        size="small"
                        style={styles.actionButton}
                    />
                    <TouchableOpacity onPress={onDownload} style={styles.downloadButton}>
                        <Ionicons
                            name={isPremium ? "download-outline" : "lock-closed-outline"}
                            size={20}
                            color={isPremium ? colors.primary : colors.textDisabled}
                        />
                    </TouchableOpacity>
                </View>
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
        marginBottom: spacing.md,
    },
    titleContainer: {
        flex: 1,
    },
    name: {
        ...typography.h4,
        color: colors.textPrimary,
        marginBottom: 4,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },
    difficultyBadge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: borderRadius.sm,
    },
    difficultyText: {
        color: colors.white,
        fontSize: 9,
        fontWeight: '800',
    },
    distanceText: {
        ...typography.caption,
        color: colors.textSecondary,
    },
    proximityText: {
        ...typography.caption,
        color: colors.textTertiary,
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
    actions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },
    actionButton: {
        flex: 1,
    },
    downloadButton: {
        padding: spacing.sm,
        backgroundColor: colors.gray100,
        borderRadius: borderRadius.md,
    },
});
