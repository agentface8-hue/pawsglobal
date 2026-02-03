// ============================================
// PawsGlobal - Modals: Park Check-in
// ============================================

import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert as RNAlert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { colors, spacing, borderRadius, typography } from '@/utils/theme';
import Button from '@/components/ui/Button';
import { useDogs } from '@/hooks/useDogs';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/services/supabase';
import DogCard from '@/components/dogs/DogCard';

export default function ParkCheckinModal() {
    const router = useRouter();
    const { parkId } = useLocalSearchParams();
    const { user } = useAuth();
    const { dogs, isLoading: dogsLoading } = useDogs();

    const [selectedDogIds, setSelectedDogIds] = useState<string[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const toggleDog = (dogId: string) => {
        setSelectedDogIds(prev =>
            prev.includes(dogId)
                ? prev.filter(id => id !== dogId)
                : [...prev, dogId]
        );
    };

    const handleCheckIn = async () => {
        if (!parkId || !user || selectedDogIds.length === 0) {
            RNAlert.alert('Selection Required', 'Please select at least one dog to check in.');
            return;
        }

        setIsSubmitting(true);
        try {
            // Create check-in record
            const { error: checkinError } = await supabase
                .from('park_checkins')
                .insert([{
                    park_id: parkId,
                    user_id: user.id,
                    dog_ids: selectedDogIds,
                    is_active: true,
                    checked_in_at: new Date().toISOString(),
                }]);

            if (checkinError) throw checkinError;

            // Update park dog count (ideally handled by a DB trigger, but for now we do it here)
            const { data: parkData } = await supabase
                .from('parks')
                .select('current_dog_count')
                .eq('id', parkId)
                .single();

            await supabase
                .from('parks')
                .update({ current_dog_count: (parkData?.current_dog_count || 0) + selectedDogIds.length })
                .eq('id', parkId);

            RNAlert.alert(
                'Checked In!',
                `You and your ${selectedDogIds.length === 1 ? 'dog are' : 'dogs are'} now checked in.`,
                [{ text: 'Great!', onPress: () => router.back() }]
            );
        } catch (error: any) {
            RNAlert.alert('Error', error.message || 'Failed to check in');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
                    <Ionicons name="close" size={24} color={colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.title}>Park Check-in</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                <Text style={styles.subtitle}>Who are you visiting with today?</Text>

                {dogsLoading ? (
                    <Text>Loading your dogs...</Text>
                ) : dogs.length === 0 ? (
                    <View style={styles.emptyDogs}>
                        <Text style={styles.emptyText}>No dogs found in your profile.</Text>
                        <Button
                            variant="outline"
                            title="Add a Dog"
                            onPress={() => router.push('/(modals)/add-dog')}
                        />
                    </View>
                ) : (
                    <View style={styles.dogList}>
                        {dogs.map(dog => {
                            const isSelected = selectedDogIds.includes(dog.id);
                            return (
                                <TouchableOpacity
                                    key={dog.id}
                                    onPress={() => toggleDog(dog.id)}
                                    activeOpacity={0.8}
                                    style={[
                                        styles.dogItem,
                                        isSelected && styles.dogItemSelected
                                    ]}
                                >
                                    <DogCard dog={dog} />
                                    <View style={[
                                        styles.checkbox,
                                        isSelected && styles.checkboxSelected
                                    ]}>
                                        {isSelected && <Ionicons name="checkmark" size={16} color={colors.white} />}
                                    </View>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                )}

                <View style={styles.footer}>
                    <Text style={styles.footerNote}>
                        Checking in helps other owners see how busy the park is and which breeds are present.
                    </Text>
                    <Button
                        title={`Check In (${selectedDogIds.length})`}
                        onPress={handleCheckIn}
                        isLoading={isSubmitting}
                        disabled={selectedDogIds.length === 0}
                        style={styles.submitButton}
                    />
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
    title: {
        ...typography.h3,
        color: colors.textPrimary,
    },
    scrollContent: {
        padding: spacing.lg,
    },
    subtitle: {
        ...typography.body,
        color: colors.textSecondary,
        textAlign: 'center',
        marginBottom: spacing.xl,
    },
    dogList: {
        gap: spacing.md,
    },
    dogItem: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: borderRadius.lg,
        borderWidth: 2,
        borderColor: 'transparent',
        paddingRight: spacing.md,
    },
    dogItemSelected: {
        borderColor: colors.primary,
        backgroundColor: colors.gray50,
    },
    checkbox: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: colors.gray300,
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: 'auto',
    },
    checkboxSelected: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    emptyDogs: {
        alignItems: 'center',
        padding: spacing.xl,
    },
    emptyText: {
        ...typography.body,
        color: colors.textSecondary,
        marginBottom: spacing.md,
    },
    footer: {
        marginTop: spacing.xxl,
    },
    footerNote: {
        ...typography.caption,
        color: colors.textTertiary,
        textAlign: 'center',
        marginBottom: spacing.lg,
        paddingHorizontal: spacing.xl,
    },
    submitButton: {
        width: '100%',
    },
});
