// ============================================
// PawsGlobal - Maps: Alert Map
// ============================================

import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import MapLibreGL from './SafeMapLibre';
import { colors } from '@/utils/theme';
import type { Alert } from '@pawsglobal/types';

// Set access token if needed (not strictly required for MapLibre with some tile providers)
// MapLibreGL.setAccessToken(null);

interface AlertMapProps {
    alerts: Alert[];
    onAlertPress?: (alert: Alert) => void;
    initialRegion?: {
        latitude: number;
        longitude: number;
        latitudeDelta: number;
        longitudeDelta: number;
    };
}

export default function AlertMap({ alerts, onAlertPress }: AlertMapProps) {

    const features = useMemo(() => {
        return {
            type: 'FeatureCollection',
            features: alerts.map((alert) => ({
                type: 'Feature',
                id: alert.id,
                properties: {
                    id: alert.id,
                    alert_type: alert.alert_type,
                    title: alert.title,
                },
                geometry: {
                    type: 'Point',
                    coordinates: [alert.location.coordinates[0], alert.location.coordinates[1]],
                },
            })),
        };
    }, [alerts]);

    const onSourceLayerPress = (e: any) => {
        const feature = e.features[0];
        if (feature && onAlertPress) {
            const alert = alerts.find((a) => a.id === feature.properties.id);
            if (alert) onAlertPress(alert);
        }
    };

    return (
        <View style={styles.container}>
            <MapLibreGL.MapView
                {...({
                    style: styles.map,
                    styleURL: "https://tiles.stadiamaps.com/styles/alidade_smooth.json",
                    logoEnabled: false,
                    attributionEnabled: true
                } as any)}
            >
                <MapLibreGL.Camera
                    {...({
                        followUserLocation: true,
                        followUserMode: "normal",
                        zoomLevel: 12
                    } as any)}
                />

                <MapLibreGL.UserLocation visible={true} />

                <MapLibreGL.ShapeSource
                    id="alertsSource"
                    shape={features as any}
                    onPress={onSourceLayerPress}
                >
                    <MapLibreGL.CircleLayer
                        id="alertsCircle"
                        style={{
                            circleRadius: 10,
                            circleColor: [
                                'match',
                                ['get', 'alert_type'],
                                'lost', colors.error,
                                'found', colors.success,
                                'sighting', colors.warning,
                                colors.primary
                            ],
                            circleStrokeWidth: 2,
                            circleStrokeColor: colors.white,
                        }}
                    />
                </MapLibreGL.ShapeSource>
            </MapLibreGL.MapView>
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
});
