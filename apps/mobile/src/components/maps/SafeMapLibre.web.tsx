import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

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

// Mock Implementation for Web
const MockMapView = ({ style, ...props }: any) => (
    <View style={[styles.container, style]}>
        <Text style={styles.text}>Map not available on Web</Text>
        <Text style={styles.subtext}>Use a mobile device to see maps</Text>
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

export default MockMapLibre;
