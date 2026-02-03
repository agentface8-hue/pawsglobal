// ============================================
// PawsGlobal - Auth: Register Screen
// ============================================

import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '@/contexts/AuthContext';
import { colors, spacing, typography } from '@/utils/theme';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

export default function RegisterScreen() {
    const router = useRouter();
    const { signUp } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [displayName, setDisplayName] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleRegister = async () => {
        if (!email || !password || !displayName) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        if (password !== confirmPassword) {
            Alert.alert('Error', 'Passwords do not match');
            return;
        }

        setIsLoading(true);
        try {
            await signUp(email, password, {
                display_name: displayName,
                data_processing_consent: true,
                marketing_consent: false
            });
            Alert.alert(
                'Success',
                'Account created! Please check your email for verification.',
                [{ text: 'OK', onPress: () => router.push('/(auth)/login') }]
            );
        } catch (error: any) {
            Alert.alert('Registration Failed', error.message || 'An error occurred during registration');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
                    </TouchableOpacity>

                    <View style={styles.header}>
                        <Text style={styles.title}>Create Account</Text>
                        <Text style={styles.subtitle}>Join the PawsGlobal community</Text>
                    </View>

                    <View style={styles.form}>
                        <Input
                            label="Full Name"
                            placeholder="John Doe"
                            value={displayName}
                            onChangeText={setDisplayName}
                            leftIcon={<Ionicons name="person-outline" size={20} color={colors.textTertiary} />}
                        />

                        <Input
                            label="Email"
                            placeholder="your@email.com"
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            leftIcon={<Ionicons name="mail-outline" size={20} color={colors.textTertiary} />}
                        />

                        <Input
                            label="Password"
                            placeholder="••••••••"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                            leftIcon={<Ionicons name="lock-closed-outline" size={20} color={colors.textTertiary} />}
                        />

                        <Input
                            label="Confirm Password"
                            placeholder="••••••••"
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            secureTextEntry
                            leftIcon={<Ionicons name="lock-closed-outline" size={20} color={colors.textTertiary} />}
                        />

                        <View style={styles.privacyContainer}>
                            <Text style={styles.privacyText}>
                                By signing up, you agree to our{' '}
                                <Text style={styles.linkTextInline}>Terms of Service</Text> and{' '}
                                <Text style={styles.linkTextInline}>Privacy Policy</Text>.
                            </Text>
                        </View>

                        <Button
                            title="Sign Up"
                            onPress={handleRegister}
                            isLoading={isLoading}
                            style={styles.registerButton}
                        />

                        <View style={styles.footer}>
                            <Text style={styles.footerText}>Already have an account? </Text>
                            <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
                                <Text style={styles.linkText}>Log In</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.white,
    },
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        padding: spacing.xl,
    },
    backButton: {
        marginBottom: spacing.lg,
    },
    header: {
        marginBottom: spacing.xxl,
    },
    title: {
        ...typography.h1,
        color: colors.textPrimary,
        marginBottom: spacing.xs,
    },
    subtitle: {
        ...typography.body,
        color: colors.textSecondary,
    },
    form: {
        width: '100%',
    },
    privacyContainer: {
        marginBottom: spacing.lg,
    },
    privacyText: {
        ...typography.caption,
        color: colors.textSecondary,
        textAlign: 'center',
        lineHeight: 18,
    },
    linkTextInline: {
        color: colors.primary,
        fontWeight: '600',
    },
    registerButton: {
        marginTop: spacing.md,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: spacing.xxl,
        marginBottom: spacing.xl,
    },
    footerText: {
        ...typography.body,
        color: colors.textSecondary,
    },
    linkText: {
        ...typography.body,
        color: colors.primary,
        fontWeight: '700',
    },
});
