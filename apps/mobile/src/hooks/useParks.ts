// ============================================
// PawsGlobal - Parks Hook
// ============================================

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/services/supabase';
import type { ParkWithDistance } from '@pawsglobal/types';

export function useNearbyParks(
    lat: number,
    lng: number,
    radius_km: number = 5,
    losloopgebiedOnly: boolean = false
) {
    const [parks, setParks] = useState<ParkWithDistance[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchParks = useCallback(async () => {
        setIsLoading(true);
        try {
            // In a real app, we'd use a PostGIS RPC function to find nearby parks
            // and calculate distances. For now, we'll fetch and filter.
            let query = supabase.from('parks').select('*');

            if (losloopgebiedOnly) {
                query = query.eq('is_losloopgebied', true);
            }

            const { data, error } = await query;

            if (error) throw error;

            // Simple client-side distance calculation for demonstration
            // In production, use ST_Distance Sphere in Supabase
            const parksWithDist = (data || []).map((park: any) => {
                const pLat = park.location.coordinates[1];
                const pLng = park.location.coordinates[0];

                // Haversine formula (simplified)
                const R = 6371; // Radius of earth in km
                const dLat = (pLat - lat) * (Math.PI / 180);
                const dLng = (pLng - lng) * (Math.PI / 180);
                const a =
                    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                    Math.cos(lat * (Math.PI / 180)) * Math.cos(pLat * (Math.PI / 180)) *
                    Math.sin(dLng / 2) * Math.sin(dLng / 2);
                const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
                const distance = R * c;

                return { ...park, distance_km: distance };
            })
                .filter((park: any) => park.distance_km <= radius_km)
                .sort((a: any, b: any) => a.distance_km - b.distance_km);

            setParks(parksWithDist);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    }, [lat, lng, radius_km, losloopgebiedOnly]);

    useEffect(() => {
        fetchParks();
    }, [fetchParks]);

    return { parks, isLoading, error, refresh: fetchParks };
}
