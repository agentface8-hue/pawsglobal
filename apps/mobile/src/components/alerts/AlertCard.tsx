// ============================================
// PawsGlobal - Alerts Component: Alert Card
// ============================================

import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatDistanceToNow } from 'date-fns';

import { colors, spacing, borderRadius, typography } from '@/utils/theme';
import Card from '@/components/ui/Card';
import type { Alert } from '@pawsglobal/types';

interface AlertCardProps {
    alert: Alert;
    onPress?: () => void;
}

export default function AlertCard({ alert, onPress }: AlertCardProps) {
    const isLost = alert.alert_type === 'lost';

    return (
        <TouchableOpacity onPress={onPress} activeOpacity={0.9}>
            <Card style={styles.card}>
                <View style={styles.header}>
                    <View style={[styles.badge, { backgroundColor: isLost ? colors.error : colors.secondary }]}>
                        <Text style={styles.badgeText}>{alert.alert_type.toUpperCase()}</Text>
                    </View>
                    <Text style={styles.timeText}>
                        {formatDistanceToNow(new Date(alert.created_at), { addSuffix: true })}
                    </Text>
                </View>

                <View style={styles.body}>
                    <View style={styles.textContent}>
                        <Text style={styles.title} numberOfLines={1}>{alert.title}</Text>
                        <Text style={styles.description} numberOfLines={2}>{alert.description}</Text>
                    </View>
                    {alert.photos && alert.photos.length > 0 && (
                        <Image source={{ uri: alert.photos[0] }} style={styles.image} />
                    )}
                </View>

                <View style={styles.footer}>
                    <View style={styles.infoItem}>
                        <Ionicons name="location" size={14} color={colors.textTertiary} />
                        <Text style={styles.infoText}>Nearby</Text>
                    </View>
                    {alert.reward_amount > 0 && (
                        <View style={styles.infoItem}>
                            <Ionicons name="gift" size={14} color={colors.success} />
                            <Text style={[styles.infoText, { color: colors.success, fontWeight: '700' }]}>
                                Reward: €{alert.reward_amount}
                            </Text>
                        </View>
                    )}
                </View>
            </Card>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        padding: spacing.md,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.sm,
    },
    badge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 4,
    },
    badgeText: {
        color: colors.white,
        fontSize: 10,
        fontWeight: '800',
    },
    timeText: {
        ...typography.caption,
        color: colors.textTertiary,
    },
    body: {
        flexDirection: 'row',
        marginBottom: spacing.md,
    },
    textContent: {
        flex: 1,
        marginRight: spacing.md,
    },
    title: {
        ...typography.h3,
        color: colors.textPrimary,
        marginBottom: 2,
    },
    description: {
        ...typography.caption,
        color: colors.textSecondary,
        lineHeight: 16,
    },
    image: {
        width: 60,
        height: 60,
        borderRadius: borderRadius.md,
        backgroundColor: colors.gray200,
    },
    footer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: colors.border,
        paddingTop: spacing.sm,
    },
    infoItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: spacing.lg,
    },
    infoText: {
        ...typography.caption,
        color: colors.textSecondary,
        marginLeft: 4,
    },
});
