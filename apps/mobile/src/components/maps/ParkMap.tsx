// ============================================
// PawsGlobal - Maps: Park Map
// ============================================

import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import MapLibreGL from './SafeMapLibre';
import { colors } from '@/utils/theme';
import type { ParkWithDistance } from '@pawsglobal/types';

interface ParkMapProps {
    parks: ParkWithDistance[];
    onParkPress?: (park: ParkWithDistance) => void;
}

export default function ParkMap({ parks, onParkPress }: ParkMapProps) {
    const features = useMemo(() => {
        return {
            type: 'FeatureCollection',
            features: parks.map((park) => ({
                type: 'Feature',
                id: park.id,
                properties: {
                    id: park.id,
                    name: park.name,
                    is_losloopgebied: park.is_losloopgebied,
                },
                geometry: {
                    type: 'Point',
                    coordinates: [park.location.coordinates[0], park.location.coordinates[1]],
                },
            })),
        };
    }, [parks]);

    const onSourceLayerPress = (e: any) => {
        const feature = e.features[0];
        if (feature && onParkPress) {
            const park = parks.find((p) => p.id === feature.properties.id);
            if (park) onParkPress(park);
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
                        zoomLevel: 13
                    } as any)}
                />

                <MapLibreGL.UserLocation visible={true} />

                <MapLibreGL.ShapeSource
                    id="parksSource"
                    shape={features as any}
                    onPress={onSourceLayerPress}
                >
                    <MapLibreGL.SymbolLayer
                        id="parksIcon"
                        style={{
                            iconImage: 'park-15', // You'd typically load your own icons
                            textField: ['get', 'name'],
                            textSize: 12,
                            textOffset: [0, 1.5],
                            textAnchor: 'top',
                            textColor: colors.primaryDark,
                            textHaloColor: colors.white,
                            textHaloWidth: 1 as any,
                        }}
                    />
                    <MapLibreGL.CircleLayer
                        id="parksCircle"
                        style={{
                            circleRadius: 8 as any,
                            circleColor: colors.primary,
                            circleStrokeWidth: 2 as any,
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
