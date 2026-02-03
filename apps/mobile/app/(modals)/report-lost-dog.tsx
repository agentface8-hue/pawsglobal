// ============================================
// PawsGlobal - Modals: Report Lost Dog
// ============================================

import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { colors, spacing, borderRadius, typography } from '@/utils/theme';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { useDogs } from '@/hooks/useDogs';
import { useLocation } from '@/contexts/LocationContext';
import { supabase } from '@/services/supabase';

export default function ReportLostDogModal() {
    const router = useRouter();
    const { dogId } = useLocalSearchParams();
    const { dogs } = useDogs();
    const { geoPoint } = useLocation();

    const dog = dogs.find(d => d.id === dogId);

    const [description, setDescription] = useState('');
    const [lastSeen] = useState(new Date().toISOString());
    const [reward, setReward] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleReport = async () => {
        if (!dog) return;
        if (!geoPoint) {
            Alert.alert('Location Required', 'Please enable location services to report a lost dog.');
            return;
        }

        setIsLoading(true);
        try {
            // 1. Update dog status to lost
            const { error: dogError } = await supabase
                .from('dogs')
                .update({ is_lost: true, lost_since: lastSeen })
                .eq('id', dog.id);

            if (dogError) throw dogError;

            // 2. Create alert in alerts table
            const { error: alertError } = await supabase
                .from('alerts')
                .insert([{
                    dog_id: dog.id,
                    reporter_id: dog.owner_id,
                    type: 'lost',
                    location: geoPoint,
                    title: `LOST DOG: ${dog.name}`,
                    description,
                    reward_amount: reward ? parseFloat(reward) : 0,
                }]);

            if (alertError) throw alertError;

            Alert.alert(
                'Alert Broadcasted',
                'Help is on the way! We have notified users in your area.',
                [{ text: 'OK', onPress: () => router.push('/(tabs)/alerts') }]
            );
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to report lost dog');
        } finally {
            setIsLoading(false);
        }
    };

    if (!dog) {
        return (
            <View style={styles.container}>
                <Text>Dog not found</Text>
                <Button title="Close" onPress={() => router.back()} />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
                    <Ionicons name="close" size={24} color={colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.title}>Report Lost Dog</Text>
                <View style={{ width: 24 }} />
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    <View style={styles.dogInfo}>
                        <Text style={styles.dogName}>{dog.name}</Text>
                        <Text style={styles.dogBreed}>{dog.breed}</Text>
                    </View>

                    <View style={styles.warningCard}>
                        <Ionicons name="warning" size={24} color={colors.warning} />
                        <Text style={styles.warningText}>
                            This will broadcast an alert to all PawsGlobal users within 25km of your current location.
                        </Text>
                    </View>

                    <Input
                        label="Last Seen Description"
                        placeholder="e.g. Near the park entrance, wearing a blue collar"
                        value={description}
                        onChangeText={setDescription}
                        style={{ minHeight: 100 }}
                        inputStyle={{ textAlignVertical: 'top' }}
                    />

                    <Input
                        label="Reward Amount (Optional)"
                        placeholder="e.g. 100"
                        value={reward}
                        onChangeText={setReward}
                        keyboardType="numeric"
                        leftIcon={<Text style={{ color: colors.textTertiary }}>€</Text>}
                    />

                    <Text style={styles.locationNote}>
                        Alert will be pinned to your current location.
                    </Text>

                    <Button
                        variant="danger"
                        title="Broadcast Alert"
                        onPress={handleReport}
                        isLoading={isLoading}
                        style={styles.broadcastButton}
                    />
                </ScrollView>
            </KeyboardAvoidingView>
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
    dogInfo: {
        alignItems: 'center',
        marginBottom: spacing.xl,
    },
    dogName: {
        ...typography.h1,
        color: colors.textPrimary,
    },
    dogBreed: {
        ...typography.body,
        color: colors.textSecondary,
    },
    warningCard: {
        flexDirection: 'row',
        backgroundColor: '#FFF8E1',
        padding: spacing.md,
        borderRadius: borderRadius.md,
        marginBottom: spacing.xl,
        alignItems: 'center',
    },
    warningText: {
        ...typography.caption,
        color: '#FF8F00',
        flex: 1,
        marginLeft: spacing.sm,
        fontWeight: '600',
    },
    locationNote: {
        ...typography.caption,
        color: colors.textTertiary,
        textAlign: 'center',
        marginBottom: spacing.lg,
        fontStyle: 'italic',
    },
    broadcastButton: {
        marginTop: spacing.md,
    },
});
