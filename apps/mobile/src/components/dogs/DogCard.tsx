// ============================================
// PawsGlobal - Dog Profile Management: Dog Card
// ============================================

import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { colors, spacing, typography } from '@/utils/theme';
import Card from '@/components/ui/Card';
import type { Dog } from '@pawsglobal/types';

interface DogCardProps {
    dog: Dog;
    onPress?: () => void;
    compact?: boolean;
}

export default function DogCard({ dog, onPress, compact = false }: DogCardProps) {
    const router = useRouter();

    const handlePress = () => {
        if (onPress) {
            onPress();
        } else {
            router.push(`/dog/${dog.id}`);
        }
    };

    if (compact) {
        return (
            <TouchableOpacity onPress={handlePress} activeOpacity={0.9} style={styles.compactContainer}>
                <Image
                    source={{ uri: dog.profile_photo_url || 'https://via.placeholder.com/150' }}
                    style={styles.compactImage}
                />
                <Text style={styles.compactName} numberOfLines={1}>{dog.name}</Text>
                {dog.is_lost && <View style={styles.compactLostBadge} />}
            </TouchableOpacity>
        );
    }

    return (
        <TouchableOpacity onPress={handlePress} activeOpacity={0.9}>
            <Card style={styles.card}>
                <Image
                    source={{ uri: dog.profile_photo_url || 'https://via.placeholder.com/150' }}
                    style={styles.image}
                />
                <View style={styles.content}>
                    <View style={styles.header}>
                        <Text style={styles.name}>{dog.name}</Text>
                        {dog.is_lost && (
                            <View style={styles.lostBadge}>
                                <Text style={styles.lostText}>LOST</Text>
                            </View>
                        )}
                    </View>
                    <Text style={styles.breed}>{dog.breed}</Text>
                    <View style={styles.footer}>
                        <View style={styles.infoItem}>
                            <Ionicons name="resize" size={14} color={colors.textTertiary} />
                            <Text style={styles.infoText}>{(dog.size || 'medium').toUpperCase()}</Text>
                        </View>
                        {dog.microchip_number && (
                            <View style={styles.infoItem}>
                                <Ionicons name="barcode-outline" size={14} color={colors.textTertiary} />
                                <Text style={styles.infoText}>Chipped</Text>
                            </View>
                        )}
                    </View>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.gray400} />
            </Card>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: spacing.md,
        padding: spacing.sm,
    },
    image: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: colors.gray200,
    },
    content: {
        flex: 1,
        marginLeft: spacing.md,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 2,
    },
    name: {
        ...typography.h3,
        color: colors.textPrimary,
    },
    lostBadge: {
        backgroundColor: colors.error,
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
        marginLeft: spacing.sm,
    },
    lostText: {
        color: colors.white,
        fontSize: 10,
        fontWeight: '800',
    },
    breed: {
        ...typography.caption,
        color: colors.textSecondary,
        marginBottom: 4,
    },
    footer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    infoItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: spacing.md,
    },
    infoText: {
        ...typography.caption,
        fontSize: 11,
        color: colors.textTertiary,
        marginLeft: 4,
    },
    compactContainer: {
        alignItems: 'center',
        width: 80,
        marginRight: spacing.md,
    },
    compactImage: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: colors.gray200,
        marginBottom: spacing.xs,
    },
    compactName: {
        ...typography.caption,
        fontWeight: '600',
        color: colors.textPrimary,
    },
    compactLostBadge: {
        position: 'absolute',
        top: 0,
        right: 10,
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: colors.error,
        borderWidth: 2,
        borderColor: colors.white,
    },
});
