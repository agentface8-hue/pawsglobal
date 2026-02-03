// ============================================
// PawsGlobal - Modals: Subscription & Premium
// ============================================

import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Purchases, { PurchasesPackage } from 'react-native-purchases';

import { colors, spacing, typography } from '@/utils/theme';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { useSubscription } from '@/contexts/SubscriptionContext';

export default function SubscriptionModal() {
    const router = useRouter();
    const { refreshSubscription } = useSubscription();
    const [offerings, setOfferings] = useState<PurchasesPackage[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function fetchOfferings() {
            try {
                const pkgs = await Purchases.getOfferings();
                if (pkgs.current && pkgs.current.availablePackages) {
                    setOfferings(pkgs.current.availablePackages);
                }
            } catch (e) {
                console.error('RevenueCat error:', e);
            } finally {
                setIsLoading(false);
            }
        }
        fetchOfferings();
    }, []);

    const handlePurchase = async (pkg: PurchasesPackage) => {
        try {
            const { customerInfo } = await Purchases.purchasePackage(pkg);
            if (typeof customerInfo.entitlements.active['Premium'] !== 'undefined') {
                Alert.alert('Success', 'Welcome to PawsGlobal Premium!');
                await refreshSubscription();
                router.back();
            }
        } catch (e: any) {
            if (!e.userCancelled) {
                Alert.alert('Error', e.message);
            }
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
                    <Ionicons name="close" size={24} color={colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.title}>PawsGlobal Premium</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.hero}>
                    <Ionicons name="star" size={60} color={colors.tierPremium} />
                    <Text style={styles.heroTitle}>Unlock Full Potential</Text>
                    <Text style={styles.heroSubtitle}>Join the premium community of responsible dog owners.</Text>
                </View>

                <View style={styles.features}>
                    <FeatureRow icon="map" title="Offline Trails" description="Download maps for off-grid adventures." />
                    <FeatureRow icon="notifications" title="Priority Alerts" description="Get notified faster for lost dogs in your area." />
                    <FeatureRow icon="people" title="Breed Distribution" description="See what breeds are in the park before you go." />
                    <FeatureRow icon="business" title="Exclusive Offers" description="Special discounts at partner dog-friendly venues." />
                </View>

                <View style={styles.pricing}>
                    {isLoading ? (
                        <Text>Loading plans...</Text>
                    ) : offerings.length > 0 ? (
                        offerings.map(pkg => (
                            <TouchableOpacity key={pkg.identifier} onPress={() => handlePurchase(pkg)}>
                                <Card style={styles.pkgCard}>
                                    <View>
                                        <Text style={styles.pkgTitle}>{pkg.packageType}</Text>
                                        <Text style={styles.pkgPrice}>{pkg.product.priceString}</Text>
                                    </View>
                                    <Ionicons name="chevron-forward" size={20} color={colors.primary} />
                                </Card>
                            </TouchableOpacity>
                        ))
                    ) : (
                        <View style={styles.placeholderPricing}>
                            <Text style={styles.placeholderText}>No active plans available right now.</Text>
                            <Button title="Continue for Free" variant="outline" onPress={() => router.back()} />
                        </View>
                    )}
                </View>

                <TouchableOpacity style={styles.restoreButton} onPress={() => Purchases.restorePurchases()}>
                    <Text style={styles.restoreText}>Restore Purchases</Text>
                </TouchableOpacity>
            </ScrollView>
        </View>
    );
}

function FeatureRow({ icon, title, description }: { icon: string; title: string; description: string }) {
    return (
        <View style={styles.featureRow}>
            <View style={styles.iconCircle}>
                <Ionicons name={icon as any} size={24} color={colors.primary} />
            </View>
            <View style={styles.featureContent}>
                <Text style={styles.featureTitle}>{title}</Text>
                <Text style={styles.featureDescription}>{description}</Text>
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
    },
    closeButton: {
        padding: spacing.xs,
    },
    title: {
        ...typography.h3,
        color: colors.textPrimary,
    },
    scrollContent: {
        padding: spacing.lg,
        paddingBottom: spacing.xxl,
    },
    hero: {
        alignItems: 'center',
        marginBottom: spacing.xxl,
    },
    heroTitle: {
        ...typography.h1,
        color: colors.textPrimary,
        marginTop: spacing.md,
        textAlign: 'center',
    },
    heroSubtitle: {
        ...typography.body,
        color: colors.textSecondary,
        textAlign: 'center',
        marginTop: spacing.sm,
    },
    features: {
        marginBottom: spacing.xxl,
        gap: spacing.lg,
    },
    featureRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },
    iconCircle: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: colors.gray100,
        alignItems: 'center',
        justifyContent: 'center',
    },
    featureContent: {
        flex: 1,
    },
    featureTitle: {
        ...typography.label,
        color: colors.textPrimary,
        fontSize: 16,
    },
    featureDescription: {
        ...typography.caption,
        color: colors.textSecondary,
    },
    pricing: {
        gap: spacing.md,
        marginBottom: spacing.xl,
    },
    pkgCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: spacing.lg,
        borderColor: colors.primary,
        borderWidth: 1,
    },
    pkgTitle: {
        ...typography.h4,
        color: colors.textPrimary,
    },
    pkgPrice: {
        ...typography.body,
        color: colors.primary,
        fontWeight: '700',
    },
    placeholderPricing: {
        alignItems: 'center',
        gap: spacing.md,
    },
    placeholderText: {
        ...typography.body,
        color: colors.textSecondary,
    },
    restoreButton: {
        alignSelf: 'center',
        marginTop: spacing.lg,
    },
    restoreText: {
        ...typography.caption,
        color: colors.textTertiary,
        textDecorationLine: 'underline',
    },
});
