// ============================================
// PawsGlobal - Trails Hook
// ============================================

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/services/supabase';
import type { TrailWithDistance, TrailDifficulty } from '@pawsglobal/types';

export function useNearbyTrails(
    lat: number,
    lng: number,
    radius_km: number = 25,
    difficulty?: TrailDifficulty,
    offLeashOnly: boolean = false
) {
    const [trails, setTrails] = useState<TrailWithDistance[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchTrails = useCallback(async () => {
        setIsLoading(true);
        try {
            let query = supabase.from('trails').select('*');

            if (difficulty) {
                query = query.eq('difficulty', difficulty);
            }
            if (offLeashOnly) {
                query = query.eq('off_leash_allowed', true);
            }

            const { data, error } = await query;

            if (error) throw error;

            // Distance calculation (simplified)
            const trailsWithDist = (data || []).map((trail: any) => {
                const tLat = trail.start_point.coordinates[1];
                const tLng = trail.start_point.coordinates[0];

                const R = 6371;
                const dLat = (tLat - lat) * (Math.PI / 180);
                const dLng = (tLng - lng) * (Math.PI / 180);
                const a =
                    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                    Math.cos(lat * (Math.PI / 180)) * Math.cos(tLat * (Math.PI / 180)) *
                    Math.sin(dLng / 2) * Math.sin(dLng / 2);
                const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
                const distance = R * c;

                return { ...trail, distance_km: distance };
            })
                .filter((trail: any) => trail.distance_km <= radius_km)
                .sort((a: any, b: any) => a.distance_km - b.distance_km);

            setTrails(trailsWithDist);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    }, [lat, lng, radius_km, difficulty, offLeashOnly]);

    useEffect(() => {
        fetchTrails();
    }, [fetchTrails]);

    return { trails, isLoading, error, refresh: fetchTrails };
}
