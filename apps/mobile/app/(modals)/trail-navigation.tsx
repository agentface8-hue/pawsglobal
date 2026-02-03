// ============================================
// PawsGlobal - Modals: Trail Navigation
// ============================================

import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Alert as RNAlert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import MapLibreGL from '@/components/maps/SafeMapLibre';

import { colors, spacing, borderRadius, typography, shadows } from '@/utils/theme';
import { useLocation } from '@/contexts/LocationContext';
import { supabase } from '@/services/supabase';
import { useAuth } from '@/contexts/AuthContext';

export default function TrailNavigationModal() {
    const router = useRouter();
    const { trailId } = useLocalSearchParams();
    const { user } = useAuth();
    const { location, geoPoint } = useLocation();

    const [isActive, setIsActive] = useState(false);
    const [distance, setDistance] = useState(0);
    const [duration, setDuration] = useState(0);
    const [path, setPath] = useState<number[][]>([]);

    const timerRef = useRef<any>(null);
    const lastLocationRef = useRef<any>(null);

    useEffect(() => {
        if (isActive) {
            timerRef.current = setInterval(() => {
                setDuration(prev => prev + 1);
            }, 1000);
        } else {
            if (timerRef.current) clearInterval(timerRef.current);
        }
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [isActive]);

    useEffect(() => {
        if (isActive && geoPoint) {
            const coords = geoPoint.coordinates;
            setPath(prev => {
                // Only add if significantly different
                if (prev.length > 0) {
                    const last = prev[prev.length - 1];
                    if (last && last[0] !== undefined && last[1] !== undefined && coords[0] !== undefined && coords[1] !== undefined) {
                        const d = Math.sqrt(Math.pow(last[0] - coords[0], 2) + Math.pow(last[1] - coords[1], 2));
                        if (d < 0.0001) return prev;
                    }
                }
                return [...prev, coords];
            });

            // Update distance if we have a previous location
            if (lastLocationRef.current && location) {
                // simplified distance
                const d = 0.1; // simulated increment
                setDistance(prev => prev + d);
            }
            lastLocationRef.current = location;
        }
    }, [isActive, geoPoint, location]);

    const handleStartStop = () => {
        if (isActive) {
            RNAlert.alert(
                'Finish Walk',
                'Do you want to end your walk and save the activity?',
                [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Discard', style: 'destructive', onPress: () => router.back() },
                    { text: 'Finish & Save', onPress: handleSaveActivity }
                ]
            );
        } else {
            setIsActive(true);
        }
    };

    const handleSaveActivity = async () => {
        if (!user) return;

        try {
            const { error } = await supabase
                .from('trail_activities')
                .insert([{
                    user_id: user.id,
                    trail_id: trailId,
                    started_at: new Date(Date.now() - duration * 1000).toISOString(),
                    ended_at: new Date().toISOString(),
                    distance_km: parseFloat(distance.toFixed(2)),
                    duration_seconds: duration,
                    route_recorded: {
                        type: 'LineString',
                        coordinates: path
                    }
                }]);

            if (error) throw error;

            router.back();
        } catch (error: any) {
            RNAlert.alert('Error Saving', error.message);
        }
    };

    const formatTime = (seconds: number) => {
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        return `${hrs > 0 ? hrs + ':' : ''}${mins < 10 && hrs > 0 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    return (
        <View style={styles.container}>
            <MapLibreGL.MapView
                {...({
                    style: styles.map,
                    styleURL: "https://tiles.stadiamaps.com/styles/alidade_smooth.json"
                } as any)}
            >
                <MapLibreGL.Camera
                    {...({
                        followUserLocation: true,
                        zoomLevel: 15
                    } as any)}
                />
                <MapLibreGL.UserLocation visible={true} />

                {path.length > 1 && (
                    <MapLibreGL.ShapeSource
                        id="routeSource"
                        shape={{
                            type: 'Feature',
                            geometry: {
                                type: 'LineString',
                                coordinates: path
                            }
                        } as any}
                    >
                        <MapLibreGL.LineLayer
                            id="routeLine"
                            style={{
                                lineColor: colors.primary,
                                lineWidth: 5,
                                lineJoin: 'round',
                                lineCap: 'round',
                            }}
                        />
                    </MapLibreGL.ShapeSource>
                )}
            </MapLibreGL.MapView>

            <View style={styles.overlay}>
                <View style={styles.statsContainer}>
                    <View style={styles.statBox}>
                        <Text style={styles.statLabel}>TIME</Text>
                        <Text style={styles.statValue}>{formatTime(duration)}</Text>
                    </View>
                    <View style={styles.statDivider} />
                    <View style={styles.statBox}>
                        <Text style={styles.statLabel}>DISTANCE</Text>
                        <Text style={styles.statValue}>{distance.toFixed(2)} km</Text>
                    </View>
                </View>

                <TouchableOpacity
                    style={[styles.actionButton, isActive ? styles.stopButton : styles.startButton]}
                    onPress={handleStartStop}
                >
                    <Ionicons name={isActive ? "stop" : "play"} size={32} color={colors.white} />
                </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.closeButton} onPress={() => router.back()}>
                <Ionicons name="chevron-down" size={30} color={colors.textPrimary} />
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    map: {
        flex: 1,
    },
    overlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: spacing.lg,
        paddingBottom: spacing.xxl,
        backgroundColor: 'transparent',
        alignItems: 'center',
    },
    statsContainer: {
        flexDirection: 'row',
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderRadius: borderRadius.xl,
        padding: spacing.lg,
        marginBottom: spacing.lg,
        width: '100%',
        ...shadows.lg,
    },
    statBox: {
        flex: 1,
        alignItems: 'center',
    },
    statDivider: {
        width: 1,
        backgroundColor: colors.border,
        marginHorizontal: spacing.md,
    },
    statLabel: {
        ...typography.caption,
        color: colors.textTertiary,
        fontWeight: '700',
        marginBottom: 4,
    },
    statValue: {
        ...typography.h2,
        color: colors.textPrimary,
    },
    actionButton: {
        width: 80,
        height: 80,
        borderRadius: 40,
        alignItems: 'center',
        justifyContent: 'center',
        ...shadows.lg,
    },
    startButton: {
        backgroundColor: colors.primary,
    },
    stopButton: {
        backgroundColor: colors.error,
    },
    closeButton: {
        position: 'absolute',
        top: spacing.xl,
        left: spacing.md,
        backgroundColor: colors.white,
        borderRadius: 20,
        padding: 5,
        ...shadows.md,
    },
});
