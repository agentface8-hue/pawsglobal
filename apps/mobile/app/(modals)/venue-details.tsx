// ============================================
// PawsGlobal - Modals: Venue Details
// ============================================

import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Image,
    TouchableOpacity,
    Linking,
    Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { colors, spacing, borderRadius, typography } from '@/utils/theme';
import Button from '@/components/ui/Button';
import { supabase } from '@/services/supabase';
import type { Venue } from '@pawsglobal/types';

export default function VenueDetailsModal() {
    const router = useRouter();
    const { id } = useLocalSearchParams();
    const [venue, setVenue] = useState<Venue | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function fetchVenue() {
            if (!id) return;
            try {
                const { data, error } = await supabase
                    .from('venues')
                    .select('*')
                    .eq('id', id)
                    .single();

                if (error) throw error;
                setVenue(data);
            } catch (err) {
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        }
        fetchVenue();
    }, [id]);

    const handleCall = () => {
        if (venue?.phone) Linking.openURL(`tel:${venue.phone}`);
    };

    const handleDirections = () => {
        if (!venue) return;
        const { coordinates } = venue.location;
        const url = Platform.select({
            ios: `maps:0,0?q=${venue.name}@${coordinates[1]},${coordinates[0]}`,
            android: `geo:0,0?q=${coordinates[1]},${coordinates[0]}(${venue.name})`,
        });
        if (url) Linking.openURL(url);
    };

    if (isLoading) return <View style={styles.container}><Text>Loading...</Text></View>;
    if (!venue) return <View style={styles.container}><Text>Venue not found</Text></View>;

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
                    <Ionicons name="close" size={24} color={colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.title}>Venue Details</Text>
                <TouchableOpacity onPress={() => { }} style={styles.shareButton}>
                    <Ionicons name="share-outline" size={24} color={colors.primary} />
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                {venue.photos && venue.photos.length > 0 ? (
                    <Image source={{ uri: venue.photos[0] }} style={styles.image} />
                ) : (
                    <View style={styles.placeholderImage}>
                        <Ionicons name="restaurant" size={60} color={colors.gray300} />
                    </View>
                )}

                <View style={styles.content}>
                    <View style={styles.titleRow}>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.venueName}>{venue.name}</Text>
                            <Text style={styles.categoryText}>{venue.category.toUpperCase()}</Text>
                        </View>
                        <View style={styles.ratingBox}>
                            <Ionicons name="star" size={20} color="#FFD700" />
                            <Text style={styles.ratingText}>{venue.avg_rating || 'N/A'}</Text>
                        </View>
                    </View>

                    <View style={styles.quickActions}>
                        <TouchableOpacity style={styles.quickAction} onPress={handleDirections} disabled={!venue}>
                            <Ionicons name="location" size={24} color={colors.primary} />
                            <Text style={styles.quickActionText}>Directions</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.quickAction} onPress={handleCall} disabled={!venue.phone}>
                            <Ionicons name="call" size={24} color={venue.phone ? colors.primary : colors.textDisabled} />
                            <Text style={[styles.quickActionText, !venue.phone && { color: colors.textDisabled }]}>Call</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.quickAction} onPress={() => venue.website && Linking.openURL(venue.website)} disabled={!venue.website}>
                            <Ionicons name="globe" size={24} color={venue.website ? colors.primary : colors.textDisabled} />
                            <Text style={[styles.quickActionText, !venue.website && { color: colors.textDisabled }]}>Website</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Dog Policy</Text>
                        <View style={styles.policyGrid}>
                            <PolicyItem icon="home" label="Allowed Inside" active={venue.dogs_allowed_inside} />
                            <PolicyItem icon="cafe" label="Allowed Terrace" active={venue.dogs_allowed_terrace} />
                            <PolicyItem icon="water" label="Water Bowls" active={venue.water_bowls_available} />
                            <PolicyItem icon="fast-food" label="Dog Menu" active={venue.dog_menu_available} />
                        </View>
                    </View>

                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Description</Text>
                        <Text style={styles.description}>{venue.description || 'Welcome to this dog-friendly establishment!'}</Text>
                    </View>

                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Location</Text>
                        <Text style={styles.address}>{venue.address_street}, {venue.address_city}</Text>
                    </View>

                    <Button
                        title="Add a Review"
                        onPress={() => { }}
                        variant="outline"
                        style={styles.reviewButton}
                    />
                </View>
            </ScrollView>
        </View>
    );
}

function PolicyItem({ icon, label, active }: { icon: string; label: string; active: boolean | null }) {
    return (
        <View style={[styles.policyItem, !active && styles.policyItemInactive]}>
            <Ionicons name={icon as any} size={20} color={active ? colors.success : colors.textDisabled} />
            <Text style={[styles.policyLabel, !active && styles.policyLabelInactive]}>{label}</Text>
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
    shareButton: {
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
        alignItems: 'flex-start',
        marginBottom: spacing.lg,
    },
    venueName: {
        ...typography.h2,
        color: colors.textPrimary,
    },
    categoryText: {
        ...typography.caption,
        color: colors.textSecondary,
        fontWeight: '700',
        marginTop: 2,
    },
    ratingBox: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: colors.gray50,
        padding: spacing.sm,
        borderRadius: borderRadius.md,
    },
    ratingText: {
        ...typography.body,
        fontWeight: '700',
        color: colors.textPrimary,
    },
    quickActions: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginBottom: spacing.xl,
        paddingVertical: spacing.md,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: colors.border,
    },
    quickAction: {
        alignItems: 'center',
        gap: 4,
    },
    quickActionText: {
        ...typography.caption,
        color: colors.primary,
        fontWeight: '600',
    },
    section: {
        marginBottom: spacing.xl,
    },
    sectionTitle: {
        ...typography.h4,
        color: colors.textPrimary,
        marginBottom: spacing.md,
    },
    policyGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.md,
    },
    policyItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        width: '45%',
        backgroundColor: colors.gray50,
        padding: spacing.sm,
        borderRadius: borderRadius.md,
    },
    policyItemInactive: {
        opacity: 0.5,
    },
    policyLabel: {
        ...typography.bodySmall,
        color: colors.textPrimary,
    },
    policyLabelInactive: {
        color: colors.textDisabled,
    },
    description: {
        ...typography.body,
        color: colors.textSecondary,
        lineHeight: 22,
    },
    address: {
        ...typography.body,
        color: colors.textSecondary,
    },
    reviewButton: {
        marginTop: spacing.md,
        marginBottom: spacing.xxl,
    },
});
