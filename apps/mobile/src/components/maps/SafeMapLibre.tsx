import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import Constants, { ExecutionEnvironment } from 'expo-constants';

const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
const isWeb = Platform.OS === 'web';
const shouldMock = isExpoGo || isWeb;

let MapLibreOriginal: any = null;

if (!shouldMock) {
    try {
        MapLibreOriginal = require('@maplibre/maplibre-react-native');
    } catch (e) {
        console.warn('Failed to load maplibre-react-native:', e);
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f0f0f0',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        minHeight: 200,
    },
    text: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#666',
        textAlign: 'center',
    },
    subtext: {
        fontSize: 14,
        color: '#999',
        marginTop: 8,
        textAlign: 'center',
    },
});

// Mock Implementation for Expo Go & Web
const MockMapView = ({ style, ...props }: any) => (
    <View style={[styles.container, style]}>
        <Text style={styles.text}>Map not available in {isWeb ? 'Web' : 'Expo Go'}</Text>
        <Text style={styles.subtext}>Use "npx expo run:android" to see maps</Text>
    </View>
);

const MockComponent = (_: any) => null;
const MockSource = ({ children }: any) => null;

const MockMapLibre = {
    MapView: MockMapView,
    Camera: MockComponent,
    UserLocation: MockComponent,
    ShapeSource: MockSource,
    SymbolLayer: MockComponent,
    CircleLayer: MockComponent,
    LineLayer: MockComponent,
    FillLayer: MockComponent,
    RasterLayer: MockComponent,
    Callout: MockComponent,
    locationManager: { start: () => { }, stop: () => { }, dispose: () => { } },
    setAccessToken: () => { },
    setLogLevel: () => { },
};

// Export correct implementation based on environment
const MapLibreGL = (shouldMock || !MapLibreOriginal) ? MockMapLibre : MapLibreOriginal.default || MapLibreOriginal;

export default MapLibreGL;
