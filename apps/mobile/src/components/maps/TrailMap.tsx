// ============================================
// PawsGlobal - Maps: Trail Map
// ============================================

import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import MapLibreGL from './SafeMapLibre';
import { colors } from '@/utils/theme';
import type { TrailWithDistance } from '@pawsglobal/types';

interface TrailMapProps {
    trails: TrailWithDistance[];
    onTrailPress?: (trail: TrailWithDistance) => void;
}

export default function TrailMap({ trails, onTrailPress }: TrailMapProps) {
    const pointsFeatures = useMemo(() => {
        return {
            type: 'FeatureCollection',
            features: trails.map((trail) => ({
                type: 'Feature',
                id: trail.id,
                properties: {
                    id: trail.id,
                    name: trail.name,
                    difficulty: trail.difficulty,
                },
                geometry: {
                    type: 'Point',
                    coordinates: [trail.start_point.coordinates[0], trail.start_point.coordinates[1]],
                },
            })),
        };
    }, [trails]);

    const onSourceLayerPress = (e: any) => {
        const feature = e.features[0];
        if (feature && onTrailPress) {
            const trail = trails.find((t) => t.id === feature.properties.id);
            if (trail) onTrailPress(trail);
        }
    };

    return (
        <View style={styles.container}>
            <MapLibreGL.MapView
                {...({
                    style: styles.map,
                    styleURL: "https://tiles.stadiamaps.com/styles/alidade_smooth.json",
                    logoEnabled: false
                } as any)}
            >
                <MapLibreGL.Camera
                    {...({
                        followUserLocation: true,
                        zoomLevel: 11
                    } as any)}
                />

                <MapLibreGL.UserLocation visible={true} />

                <MapLibreGL.ShapeSource
                    id="trailsSource"
                    shape={pointsFeatures as any}
                    onPress={onSourceLayerPress}
                >
                    <MapLibreGL.CircleLayer
                        id="trailsCircle"
                        style={{
                            circleRadius: 10,
                            circleColor: colors.secondary,
                            circleStrokeWidth: 2,
                            circleStrokeColor: colors.white,
                        }}
                    />
                    <MapLibreGL.SymbolLayer
                        id="trailsText"
                        style={{
                            textField: ['get', 'name'],
                            textSize: 12,
                            textOffset: [0, 1.5],
                            textAnchor: 'top',
                            textColor: colors.secondaryDark,
                            textHaloColor: colors.white,
                            textHaloWidth: 1,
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
