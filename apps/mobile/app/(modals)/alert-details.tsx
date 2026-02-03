// ============================================
// PawsGlobal - Modals: Alert Details
// ============================================

import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Image,
    TouchableOpacity,
    Alert as RNAlert,
    Share,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { formatDistanceToNow } from 'date-fns';

import { colors, spacing, borderRadius, typography } from '@/utils/theme';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { supabase } from '@/services/supabase';
import type { Alert } from '@pawsglobal/types';

export default function AlertDetailsModal() {
    const router = useRouter();
    const { id } = useLocalSearchParams();
    const [alert, setAlert] = useState<Alert | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function fetchAlert() {
            if (!id) return;
            try {
                const { data, error } = await supabase
                    .from('alerts')
                    .select('*, dogs(*)')
                    .eq('id', id)
                    .single();

                if (error) throw error;
                setAlert(data);
            } catch (err) {
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        }
        fetchAlert();
    }, [id]);

    const handleShare = async () => {
        if (!alert) return;
        try {
            await Share.share({
                message: `PawsGlobal Alert: ${alert.title}. ${alert.description}. Help us find this dog!`,
            });
        } catch (error) {
            console.error(error);
        }
    };

    if (isLoading) return <View style={styles.container}><Text>Loading...</Text></View>;
    if (!alert) return <View style={styles.container}><Text>Alert not found</Text></View>;

    const isLost = alert.alert_type === 'lost';

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
                    <Ionicons name="close" size={24} color={colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.title}>Alert Details</Text>
                <TouchableOpacity onPress={handleShare} style={styles.shareButton}>
                    <Ionicons name="share-outline" size={24} color={colors.primary} />
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                {alert.photos && alert.photos.length > 0 ? (
                    <Image source={{ uri: alert.photos[0] }} style={styles.image} />
                ) : (
                    <View style={styles.placeholderImage}>
                        <Ionicons name="image" size={60} color={colors.gray300} />
                    </View>
                )}

                <View style={styles.content}>
                    <View style={styles.statusRow}>
                        <View style={[styles.badge, { backgroundColor: isLost ? colors.error : colors.secondary }]}>
                            <Text style={styles.badgeText}>{alert.alert_type.toUpperCase()}</Text>
                        </View>
                        <Text style={styles.timeText}>
                            {formatDistanceToNow(new Date(alert.created_at), { addSuffix: true })}
                        </Text>
                    </View>

                    <Text style={styles.alertTitle}>{alert.title}</Text>
                    <Text style={styles.description}>{alert.description}</Text>

                    {alert.reward_amount > 0 && (
                        <Card style={styles.rewardCard}>
                            <Ionicons name="gift" size={24} color={colors.success} />
                            <View style={styles.rewardContent}>
                                <Text style={styles.rewardLabel}>Reward Offered</Text>
                                <Text style={styles.rewardValue}>€{alert.reward_amount}</Text>
                            </View>
                        </Card>
                    )}

                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Breed Info</Text>
                        <Text style={styles.sectionText}>{alert.breed_detected || 'Unknown'}</Text>
                    </View>

                    <View style={styles.actions}>
                        <Button
                            title="Report a Sighting"
                            onPress={() => router.push({ pathname: '/(modals)/report-sighting', params: { alertId: alert.id } })}
                            style={styles.actionButton}
                        />
                        <Button
                            variant="outline"
                            title="Contact Reporter"
                            onPress={() => RNAlert.alert('Contact', 'Contact feature coming soon')}
                            style={styles.actionButton}
                        />
                    </View>
                </View>
            </ScrollView>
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
        height: 300,
        backgroundColor: colors.gray100,
    },
    placeholderImage: {
        width: '100%',
        height: 300,
        backgroundColor: colors.gray100,
        alignItems: 'center',
        justifyContent: 'center',
    },
    content: {
        padding: spacing.lg,
    },
    statusRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.md,
    },
    badge: {
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: borderRadius.md,
    },
    badgeText: {
        color: colors.white,
        ...typography.caption,
        fontWeight: '800',
    },
    timeText: {
        ...typography.caption,
        color: colors.textTertiary,
    },
    alertTitle: {
        ...typography.h2,
        color: colors.textPrimary,
        marginBottom: spacing.sm,
    },
    description: {
        ...typography.body,
        color: colors.textSecondary,
        lineHeight: 24,
        marginBottom: spacing.xl,
    },
    rewardCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F1F8E9',
        borderColor: colors.success,
        borderWidth: 1,
        marginBottom: spacing.xl,
    },
    rewardContent: {
        marginLeft: spacing.md,
    },
    rewardLabel: {
        ...typography.caption,
        color: colors.success,
        fontWeight: '600',
    },
    rewardValue: {
        ...typography.h3,
        color: colors.success,
    },
    section: {
        marginBottom: spacing.xl,
    },
    sectionTitle: {
        ...typography.h4,
        color: colors.textPrimary,
        marginBottom: spacing.xs,
    },
    sectionText: {
        ...typography.body,
        color: colors.textSecondary,
    },
    actions: {
        gap: spacing.md,
        marginBottom: spacing.xxl,
    },
    actionButton: {
        width: '100%',
    },
});
