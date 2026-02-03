// ============================================
// PawsGlobal - Modals: Park Details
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
import Card from '@/components/ui/Card';
import { supabase } from '@/services/supabase';
import type { Park } from '@pawsglobal/types';

export default function ParkDetailsModal() {
    const router = useRouter();
    const { id } = useLocalSearchParams();
    const [park, setPark] = useState<Park | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function fetchPark() {
            if (!id) return;
            try {
                const { data, error } = await supabase
                    .from('parks')
                    .select('*')
                    .eq('id', id)
                    .single();

                if (error) throw error;
                setPark(data);
            } catch (err) {
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        }
        fetchPark();
    }, [id]);

    if (isLoading) return <View style={styles.container}><Text>Loading...</Text></View>;
    if (!park) return <View style={styles.container}><Text>Park not found</Text></View>;

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
                    <Ionicons name="close" size={24} color={colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.title}>Park Details</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                {park.photos && park.photos.length > 0 ? (
                    <Image source={{ uri: park.photos[0] }} style={styles.image} />
                ) : (
                    <View style={styles.placeholderImage}>
                        <Ionicons name="leaf" size={60} color={colors.gray300} />
                    </View>
                )}

                <View style={styles.content}>
                    <View style={styles.titleRow}>
                        <Text style={styles.parkName}>{park.name}</Text>
                        {park.is_losloopgebied && (
                            <View style={styles.badge}>
                                <Text style={styles.badgeText}>OFF-LEASH</Text>
                            </View>
                        )}
                    </View>

                    <Text style={styles.description}>{park.description || 'No description available for this park.'}</Text>

                    <Card style={styles.densityCard}>
                        <View style={styles.densityHeader}>
                            <Ionicons name="people" size={20} color={colors.primary} />
                            <Text style={styles.densityTitle}>Real-time Density</Text>
                        </View>
                        <View style={styles.densityBody}>
                            <Text style={styles.densityCount}>{park.current_dog_count || 0}</Text>
                            <Text style={styles.densityLabel}>dogs currently here</Text>
                        </View>
                    </Card>

                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Facilities</Text>
                        <View style={styles.facilitiesGrid}>
                            <FacilityItem icon="shield-checkmark" label="Fenced" active={park.has_fence} />
                            <FacilityItem icon="water" label="Water" active={park.has_water} />
                            <FacilityItem icon="sunny" label="Lighting" active={park.has_lighting} />
                            <FacilityItem icon="trash" label="Waste Bins" active={park.has_waste_bins} />
                        </View>
                    </View>

                    <Button
                        title="Check In with your Dog"
                        onPress={() => router.push({ pathname: '/(modals)/park-checkin', params: { parkId: park.id } })}
                        style={styles.checkInButton}
                    />
                </View>
            </ScrollView>
        </View>
    );
}

function FacilityItem({ icon, label, active }: { icon: string; label: string; active: boolean }) {
    return (
        <View style={[styles.facilityItem, !active && styles.facilityItemInactive]}>
            <Ionicons name={icon as any} size={20} color={active ? colors.primary : colors.textDisabled} />
            <Text style={[styles.facilityLabel, !active && styles.facilityLabelInactive]}>{label}</Text>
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
    titleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.sm,
    },
    parkName: {
        ...typography.h2,
        color: colors.textPrimary,
        flex: 1,
        marginRight: spacing.sm,
    },
    badge: {
        backgroundColor: colors.offLeashZone,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: borderRadius.sm,
    },
    badgeText: {
        color: colors.white,
        fontSize: 10,
        fontWeight: '800',
    },
    description: {
        ...typography.body,
        color: colors.textSecondary,
        marginBottom: spacing.xl,
        lineHeight: 22,
    },
    densityCard: {
        backgroundColor: '#E8F5E9',
        borderColor: colors.primary,
        borderWidth: 1,
        marginBottom: spacing.xl,
        padding: spacing.md,
    },
    densityHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        marginBottom: spacing.sm,
    },
    densityTitle: {
        ...typography.label,
        color: colors.primaryDark,
    },
    densityBody: {
        flexDirection: 'row',
        alignItems: 'baseline',
        gap: spacing.xs,
    },
    densityCount: {
        ...typography.h1,
        color: colors.primary,
    },
    densityLabel: {
        ...typography.body,
        color: colors.textSecondary,
    },
    section: {
        marginBottom: spacing.xl,
    },
    sectionTitle: {
        ...typography.h4,
        color: colors.textPrimary,
        marginBottom: spacing.md,
    },
    facilitiesGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.md,
    },
    facilityItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        width: '45%',
        backgroundColor: colors.gray50,
        padding: spacing.sm,
        borderRadius: borderRadius.md,
    },
    facilityItemInactive: {
        opacity: 0.5,
    },
    facilityLabel: {
        ...typography.bodySmall,
        color: colors.textPrimary,
    },
    facilityLabelInactive: {
        color: colors.textDisabled,
        textDecorationLine: 'line-through',
    },
    checkInButton: {
        marginTop: spacing.md,
        marginBottom: spacing.xxl,
    },
});
