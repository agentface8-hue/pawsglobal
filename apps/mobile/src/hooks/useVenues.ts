// ============================================
// PawsGlobal - Venues Hook
// ============================================

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/services/supabase';
import type { VenueWithDistance, VenueCategory } from '@pawsglobal/types';

export function useNearbyVenues(
    lat: number,
    lng: number,
    radius_km: number = 5,
    category?: VenueCategory,
    dogsAllowedInside: boolean = false
) {
    const [venues, setVenues] = useState<VenueWithDistance[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchVenues = useCallback(async () => {
        setIsLoading(true);
        try {
            let query = supabase.from('venues').select('*');

            if (category) {
                query = query.eq('category', category);
            }
            if (dogsAllowedInside) {
                query = query.eq('dogs_allowed_inside', true);
            }

            const { data, error } = await query;

            if (error) throw error;

            // Distance calculation (simplified)
            const venuesWithDist = (data || []).map((venue: any) => {
                const vLat = venue.location.coordinates[1];
                const vLng = venue.location.coordinates[0];

                const R = 6371;
                const dLat = (vLat - lat) * (Math.PI / 180);
                const dLng = (vLng - lng) * (Math.PI / 180);
                const a =
                    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                    Math.cos(lat * (Math.PI / 180)) * Math.cos(vLat * (Math.PI / 180)) *
                    Math.sin(dLng / 2) * Math.sin(dLng / 2);
                const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
                const distance = R * c;

                return { ...venue, distance_km: distance };
            })
                .filter((venue: any) => venue.distance_km <= radius_km)
                .sort((a: any, b: any) => a.distance_km - b.distance_km);

            setVenues(venuesWithDist);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    }, [lat, lng, radius_km, category, dogsAllowedInside]);

    useEffect(() => {
        fetchVenues();
    }, [fetchVenues]);

    return { venues, isLoading, error, refresh: fetchVenues };
}
