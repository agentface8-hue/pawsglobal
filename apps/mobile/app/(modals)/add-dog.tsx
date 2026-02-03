// ============================================
// PawsGlobal - Modals: Add Dog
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
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

import { colors, spacing, borderRadius, typography } from '@/utils/theme';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { useDogs } from '@/hooks/useDogs';

export default function AddDogModal() {
    const router = useRouter();
    const { addDog } = useDogs();

    const [name, setName] = useState('');
    const [breed, setBreed] = useState('');
    const [size, setSize] = useState('medium');
    const [photo, setPhoto] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const sizes = ['xs', 'small', 'medium', 'large', 'xl'];

    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });

        if (!result.canceled && result.assets && result.assets[0]) {
            setPhoto(result.assets[0].uri);
        }
    };

    const handleSave = async () => {
        if (!name || !breed) {
            Alert.alert('Error', 'Please enter a name and breed');
            return;
        }

        setIsLoading(true);
        try {
            await addDog({
                name,
                breed,
                size: size as any,
                profile_photo_url: photo || undefined,
            });
            router.back();
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to add dog');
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
                <Text style={styles.title}>Add New Dog</Text>
                <View style={{ width: 24 }} />
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    <TouchableOpacity onPress={pickImage} style={styles.photoContainer}>
                        {photo ? (
                            <View style={styles.photoWrapper}>
                                <Ionicons name="camera" size={24} color={colors.white} style={styles.photoIcon} />
                            </View>
                        ) : (
                            <View style={styles.placeholderPhoto}>
                                <Ionicons name="camera" size={40} color={colors.gray400} />
                                <Text style={styles.photoText}>Add Photo</Text>
                            </View>
                        )}
                    </TouchableOpacity>

                    <Input
                        label="Name"
                        placeholder="e.g. Buddy"
                        value={name}
                        onChangeText={setName}
                    />

                    <Input
                        label="Breed"
                        placeholder="e.g. Golden Retriever"
                        value={breed}
                        onChangeText={setBreed}
                    />

                    <Text style={styles.label}>Size</Text>
                    <View style={styles.sizeContainer}>
                        {sizes.map((s) => (
                            <TouchableOpacity
                                key={s}
                                onPress={() => setSize(s)}
                                style={[
                                    styles.sizeButton,
                                    size === s && styles.sizeButtonActive,
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.sizeText,
                                        size === s && styles.sizeTextActive,
                                    ]}
                                >
                                    {s.toUpperCase()}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    <Button
                        title="Save Dog"
                        onPress={handleSave}
                        isLoading={isLoading}
                        style={styles.saveButton}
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
    photoContainer: {
        alignSelf: 'center',
        marginBottom: spacing.xl,
    },
    photoWrapper: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: colors.gray200,
        overflow: 'hidden',
        position: 'relative',
    },
    photoIcon: {
        position: 'absolute',
        bottom: 10,
        right: 10,
        backgroundColor: 'rgba(0,0,0,0.5)',
        borderRadius: 15,
        padding: 5,
    },
    placeholderPhoto: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: colors.gray100,
        borderWidth: 2,
        borderColor: colors.gray200,
        borderStyle: 'dashed',
        alignItems: 'center',
        justifyContent: 'center',
    },
    photoText: {
        ...typography.caption,
        color: colors.textSecondary,
        marginTop: spacing.xs,
    },
    label: {
        ...typography.label,
        marginBottom: spacing.sm,
        color: colors.textPrimary,
    },
    sizeContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: spacing.xl,
    },
    sizeButton: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.md,
        borderWidth: 1,
        borderColor: colors.border,
        marginRight: spacing.sm,
        marginBottom: spacing.sm,
    },
    sizeButtonActive: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    sizeText: {
        ...typography.caption,
        color: colors.textSecondary,
        fontWeight: '600',
    },
    sizeTextActive: {
        color: colors.white,
    },
    saveButton: {
        marginTop: spacing.lg,
    },
});
