// ============================================
// PawsGlobal - Modals: Report Sighting
// ============================================

import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert as RNAlert,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

import { colors, spacing, borderRadius, typography } from '@/utils/theme';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { useLocation } from '@/contexts/LocationContext';
import { supabase } from '@/services/supabase';
import { useAuth } from '@/contexts/AuthContext';

export default function ReportSightingModal() {
    const router = useRouter();
    const { alertId } = useLocalSearchParams();
    const { geoPoint } = useLocation();
    const { user } = useAuth();

    const [description, setDescription] = useState('');
    const [photo, setPhoto] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            quality: 0.8,
        });

        if (!result.canceled && result.assets && result.assets[0]) {
            setPhoto(result.assets[0].uri);
        }
    };

    const handleReport = async () => {
        if (!alertId || !user) return;
        if (!geoPoint) {
            RNAlert.alert('Location Required', 'Please enable location services to report a sighting.');
            return;
        }

        setIsLoading(true);
        try {
            const { error } = await supabase
                .from('sightings')
                .insert([{
                    alert_id: alertId,
                    reporter_id: user.id,
                    location: geoPoint,
                    description,
                    photos: photo ? [photo] : [],
                    sighted_at: new Date().toISOString(),
                }]);

            if (error) throw error;

            RNAlert.alert(
                'Sighting Reported',
                'Thank you! The owner has been notified.',
                [{ text: 'OK', onPress: () => router.back() }]
            );
        } catch (error: any) {
            RNAlert.alert('Error', error.message || 'Failed to report sighting');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
                    <Ionicons name="close" size={24} color={colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.title}>Report Sighting</Text>
                <View style={{ width: 24 }} />
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    <Text style={styles.subtitle}>Help us bring them home!</Text>

                    <TouchableOpacity onPress={pickImage} style={styles.photoPicker}>
                        {photo ? (
                            <View style={styles.photoWrapper}>
                                <Ionicons name="camera" size={24} color={colors.white} style={styles.photoIcon} />
                            </View>
                        ) : (
                            <View style={styles.placeholderPhoto}>
                                <Ionicons name="camera" size={40} color={colors.gray400} />
                                <Text style={styles.photoText}>Add Photo (if possible)</Text>
                            </View>
                        )}
                    </TouchableOpacity>

                    <Input
                        label="Sighting Details"
                        placeholder="e.g. Walking towards the canal, appeared tired."
                        value={description}
                        onChangeText={setDescription}
                        style={{ minHeight: 120 }}
                        inputStyle={{ textAlignVertical: 'top' }}
                    />

                    <View style={styles.locationNote}>
                        <Ionicons name="location" size={16} color={colors.primary} />
                        <Text style={styles.locationNoteText}>
                            Sighting will be pinned to your current location.
                        </Text>
                    </View>

                    <Button
                        title="Submit Sighting"
                        onPress={handleReport}
                        isLoading={isLoading}
                        style={styles.submitButton}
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
    subtitle: {
        ...typography.body,
        color: colors.textSecondary,
        textAlign: 'center',
        marginBottom: spacing.xl,
    },
    photoPicker: {
        alignSelf: 'center',
        marginBottom: spacing.xl,
    },
    placeholderPhoto: {
        width: 200,
        height: 150,
        borderRadius: borderRadius.lg,
        backgroundColor: colors.gray100,
        borderWidth: 2,
        borderColor: colors.gray200,
        borderStyle: 'dashed',
        alignItems: 'center',
        justifyContent: 'center',
    },
    photoWrapper: {
        width: 200,
        height: 150,
        borderRadius: borderRadius.lg,
        backgroundColor: colors.gray200,
        overflow: 'hidden',
    },
    photoIcon: {
        position: 'absolute',
        bottom: 10,
        right: 10,
        backgroundColor: 'rgba(0,0,0,0.5)',
        borderRadius: 15,
        padding: 5,
    },
    photoText: {
        ...typography.caption,
        color: colors.textSecondary,
        marginTop: spacing.xs,
    },
    locationNote: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: spacing.xl,
    },
    locationNoteText: {
        ...typography.caption,
        color: colors.textSecondary,
        marginLeft: 6,
        fontStyle: 'italic',
    },
    submitButton: {
        marginTop: spacing.md,
    },
});
