// ============================================
// PawsGlobal - Dog Profile Screen
// ============================================

import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Image,
    TouchableOpacity,
    Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { colors, spacing, borderRadius, typography } from '@/utils/theme';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { useDogs } from '@/hooks/useDogs';

export default function DogProfileScreen() {
    const router = useRouter();
    const { id } = useLocalSearchParams();
    const { dogs, isLoading } = useDogs();

    const dog = dogs.find(d => d.id === id);

    if (isLoading) {
        return <View style={styles.container}><Text>Loading...</Text></View>;
    }

    if (!dog) {
        return (
            <View style={styles.container}>
                <Text>Dog not found</Text>
                <Button title="Go Back" onPress={() => router.back()} />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={24} color={colors.white} />
                    </TouchableOpacity>
                    <Image source={{ uri: dog.profile_photo_url || 'https://via.placeholder.com/400' }} style={styles.coverImage} />
                    <View style={styles.overlay} />
                    <View style={styles.headerContent}>
                        <Text style={styles.name}>{dog.name}</Text>
                        <Text style={styles.breed}>{dog.breed}</Text>
                    </View>
                </View>

                <View style={styles.content}>
                    <View style={styles.statusSection}>
                        {dog.is_lost && (
                            <View style={[styles.badge, { backgroundColor: colors.error }]}>
                                <Text style={styles.badgeText}>LOST</Text>
                            </View>
                        )}
                        <View style={styles.badge}>
                            <Text style={styles.badgeText}>{(dog.size || 'medium').toUpperCase()}</Text>
                        </View>
                    </View>

                    <Card style={styles.infoCard}>
                        <Text style={styles.sectionTitle}>About {dog.name}</Text>
                        <Text style={styles.description}>
                            {dog.distinctive_features?.join(', ') || 'No distinctive features listed.'}
                        </Text>

                        <View style={styles.detailsGrid}>
                            <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>Temperament</Text>
                                <Text style={styles.detailValue}>{dog.temperament?.join(', ') || 'Unknown'}</Text>
                            </View>
                            <View style={styles.detailItem}>
                                <Text style={styles.detailLabel}>Microchip</Text>
                                <Text style={styles.detailValue}>{dog.microchip_number || 'Not provided'}</Text>
                            </View>
                        </View>
                    </Card>

                    <View style={styles.actions}>
                        {!dog.is_lost ? (
                            <Button
                                variant="danger"
                                title="Report as Lost"
                                onPress={() => router.push({ pathname: '/(modals)/report-lost-dog', params: { dogId: dog.id } })}
                                icon={<Ionicons name="alert-circle" size={20} color={colors.white} style={{ marginRight: 8 }} />}
                            />
                        ) : (
                            <Button
                                variant="primary"
                                title="I Found My Dog"
                                onPress={() => Alert.alert('Nice!', 'Welcome back home!')}
                            />
                        )}

                        <Button
                            variant="outline"
                            title="Edit Profile"
                            onPress={() => Alert.alert('Coming Soon', 'Profile editing will be available soon.')}
                            style={{ marginTop: spacing.md }}
                        />
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.gray50,
    },
    header: {
        height: 300,
        position: 'relative',
    },
    coverImage: {
        width: '100%',
        height: '100%',
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.3)',
    },
    backButton: {
        position: 'absolute',
        top: spacing.md,
        left: spacing.md,
        zIndex: 10,
        padding: spacing.xs,
    },
    headerContent: {
        position: 'absolute',
        bottom: spacing.lg,
        left: spacing.lg,
    },
    name: {
        ...typography.h1,
        color: colors.white,
        textShadowColor: 'rgba(0, 0, 0, 0.75)',
        textShadowOffset: { width: -1, height: 1 },
        textShadowRadius: 10,
    },
    breed: {
        ...typography.h3,
        color: colors.white,
        opacity: 0.9,
    },
    content: {
        padding: spacing.lg,
        marginTop: -spacing.xl,
        borderTopLeftRadius: borderRadius.xxl,
        borderTopRightRadius: borderRadius.xxl,
        backgroundColor: colors.gray50,
    },
    statusSection: {
        flexDirection: 'row',
        marginBottom: spacing.md,
    },
    badge: {
        backgroundColor: colors.primary,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.pill,
        marginRight: spacing.sm,
    },
    badgeText: {
        ...typography.caption,
        color: colors.white,
        fontWeight: '700',
    },
    infoCard: {
        marginBottom: spacing.lg,
    },
    sectionTitle: {
        ...typography.h3,
        marginBottom: spacing.sm,
    },
    description: {
        ...typography.body,
        color: colors.textSecondary,
        marginBottom: spacing.md,
    },
    detailsGrid: {
        borderTopWidth: 1,
        borderTopColor: colors.border,
        paddingTop: spacing.md,
    },
    detailItem: {
        marginBottom: spacing.sm,
    },
    detailLabel: {
        ...typography.caption,
        color: colors.textTertiary,
        textTransform: 'uppercase',
    },
    detailValue: {
        ...typography.body,
        fontWeight: '600',
    },
    actions: {
        marginBottom: spacing.xxl,
    }
});
