// ============================================
// PawsGlobal - Modals: Trail Details
// ============================================

import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Image,
    TouchableOpacity,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { colors, spacing, borderRadius, typography } from '@/utils/theme';
import Button from '@/components/ui/Button';
import { supabase } from '@/services/supabase';
import type { Trail } from '@pawsglobal/types';

export default function TrailDetailsModal() {
    const router = useRouter();
    const { id } = useLocalSearchParams();
    const [trail, setTrail] = useState<Trail | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function fetchTrail() {
            if (!id) return;
            try {
                const { data, error } = await supabase
                    .from('trails')
                    .select('*')
                    .eq('id', id)
                    .single();

                if (error) throw error;
                setTrail(data);
            } catch (err) {
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        }
        fetchTrail();
    }, [id]);

    if (isLoading) return <View style={styles.container}><Text>Loading...</Text></View>;
    if (!trail) return <View style={styles.container}><Text>Trail not found</Text></View>;

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
                    <Ionicons name="close" size={24} color={colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.title}>Trail Details</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                {trail.cover_photo_url ? (
                    <Image source={{ uri: trail.cover_photo_url }} style={styles.image} />
                ) : (
                    <View style={styles.placeholderImage}>
                        <Ionicons name="map" size={60} color={colors.gray300} />
                    </View>
                )}

                <View style={styles.content}>
                    <Text style={styles.trailName}>{trail.name}</Text>

                    <View style={styles.statsRow}>
                        <StatItem icon="resize" label="Distance" value={`${trail.distance_km} km`} />
                        <StatItem icon="time" label="Duration" value={`${trail.estimated_duration_min}m`} />
                        <StatItem icon="trending-up" label="Ascent" value={`${trail.elevation_gain_m || 0}m`} />
                    </View>

                    <Text style={styles.description}>{trail.description || 'Enjoy this beautiful trail with your dog.'}</Text>

                    <View style={styles.rulesCard}>
                        <View style={styles.rulesHeader}>
                            <Ionicons name="information-circle" size={20} color={colors.secondary} />
                            <Text style={styles.rulesTitle}>Trail Rules</Text>
                        </View>
                        <View style={styles.ruleItem}>
                            <Ionicons name={trail.off_leash_allowed ? "checkmark-circle" : "alert-circle"} size={16} color={trail.off_leash_allowed ? colors.success : colors.warning} />
                            <Text style={styles.ruleText}>{trail.off_leash_allowed ? 'Off-leash sections available' : 'Leash required at all times'}</Text>
                        </View>
                        {trail.natuurgebied_rules && (
                            <Text style={styles.smallNote}>{trail.natuurgebied_rules}</Text>
                        )}
                    </View>

                    <Button
                        title="Start Trail Tracking"
                        onPress={() => router.push({ pathname: '/(modals)/trail-navigation', params: { trailId: trail.id } })}
                        style={styles.startButton}
                    />
                </View>
            </ScrollView>
        </View>
    );
}

function StatItem({ icon, label, value }: { icon: string; label: string; value: string }) {
    return (
        <View style={styles.statItem}>
            <Ionicons name={icon as any} size={18} color={colors.textSecondary} />
            <View>
                <Text style={styles.statValue}>{value}</Text>
                <Text style={styles.statLabel}>{label}</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.white,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    closeButton: {
        padding: spacing.xs,
    },
    title: {
        ...typography.h3,
        color: colors.textPrimary,
    },
    scrollContent: {
        flexGrow: 1,
    },
    image: {
        width: '100%',
        height: 250,
        backgroundColor: colors.gray100,
    },
    placeholderImage: {
        width: '100%',
        height: 250,
        backgroundColor: colors.gray100,
        alignItems: 'center',
        justifyContent: 'center',
    },
    content: {
        padding: spacing.lg,
    },
    trailName: {
        ...typography.h2,
        color: colors.textPrimary,
        marginBottom: spacing.lg,
    },
    statsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: spacing.xl,
        backgroundColor: colors.gray50,
        padding: spacing.md,
        borderRadius: borderRadius.lg,
    },
    statItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },
    statValue: {
        ...typography.label,
        color: colors.textPrimary,
    },
    statLabel: {
        ...typography.caption,
        color: colors.textTertiary,
    },
    description: {
        ...typography.body,
        color: colors.textSecondary,
        marginBottom: spacing.xl,
        lineHeight: 22,
    },
    rulesCard: {
        backgroundColor: '#E3F2FD',
        padding: spacing.md,
        borderRadius: borderRadius.lg,
        marginBottom: spacing.xxl,
    },
    rulesHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        marginBottom: spacing.sm,
    },
    rulesTitle: {
        ...typography.label,
        color: colors.secondaryDark,
    },
    ruleItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        marginBottom: 4,
    },
    ruleText: {
        ...typography.bodySmall,
        color: colors.textPrimary,
    },
    smallNote: {
        ...typography.caption,
        color: colors.textSecondary,
        fontStyle: 'italic',
        marginTop: 4,
        marginLeft: 24,
    },
    startButton: {
        width: '100%',
    },
});
