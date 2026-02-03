// ============================================
// PawsGlobal - Alerts Hook
// ============================================

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/services/supabase';
import type { Alert } from '@pawsglobal/types';

export function useNearbyAlerts(lat: number, lng: number, radius_km: number = 25) {
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchAlerts = useCallback(async () => {
        if (!lat || !lng) return;

        setIsLoading(true);
        try {
            // Use PostGIS to find alerts within radius
            const { data, error } = await supabase.rpc('get_nearby_alerts', {
                lat: lat,
                lng: lng,
                radius_m: radius_km * 1000
            });

            if (error) throw error;
            setAlerts(data || []);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    }, [lat, lng, radius_km]);

    useEffect(() => {
        fetchAlerts();
    }, [fetchAlerts]);

    return { alerts, isLoading, error, refresh: fetchAlerts };
}
