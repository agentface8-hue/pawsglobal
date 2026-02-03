// ============================================
// PawsGlobal API - Alert Service
// ============================================

import { supabase } from '../index';
import { Alert, Sighting } from '@pawsglobal/types';

export const alertService = {
    async getNearby(lat: number, lng: number, radiusM: number) {
        const { data, error } = await supabase.rpc('get_nearby_alerts', {
            lat,
            lng,
            radius_m: radiusM
        });

        if (error) throw error;
        return data;
    },

    async getById(id: string) {
        const { data, error } = await supabase
            .from('alerts')
            .select('*, dogs(*)')
            .eq('id', id)
            .single();

        if (error) throw error;
        return data;
    },

    async create(alert: Partial<Alert>) {
        const { data, error } = await supabase
            .from('alerts')
            .insert([alert])
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async createSighting(sighting: Partial<Sighting>) {
        const { data, error } = await supabase
            .from('sightings')
            .insert([sighting])
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async getSightingsForAlert(alertId: string) {
        const { data, error } = await supabase
            .from('sightings')
            .select('*')
            .eq('alert_id', alertId)
            .order('sighted_at', { ascending: false });

        if (error) throw error;
        return data;
    }
};
