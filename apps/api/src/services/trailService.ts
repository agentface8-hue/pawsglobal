// ============================================
// PawsGlobal API - Trail Service
// ============================================

import { supabase } from '../index';
import { TrailActivity } from '@pawsglobal/types';

export const trailService = {
    async getNearby(lat: number, lng: number, radiusM: number, difficulty?: string, offLeash?: boolean) {
        let query = supabase.rpc('get_nearby_trails', {
            lat,
            lng,
            radius_m: radiusM
        });

        const { data, error } = await query;
        if (error) throw error;

        let filtered = data;
        if (difficulty) {
            filtered = filtered.filter((t: any) => t.difficulty === difficulty);
        }
        if (offLeash) {
            filtered = filtered.filter((t: any) => t.off_leash_allowed);
        }

        return filtered;
    },

    async getById(id: string) {
        const { data, error } = await supabase
            .from('trails')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return data;
    },

    async recordActivity(activity: Partial<TrailActivity>) {
        const { data, error } = await supabase
            .from('trail_activities')
            .insert([activity])
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async getUserActivities(userId: string) {
        const { data, error } = await supabase
            .from('trail_activities')
            .select('*, trails(name)')
            .eq('user_id', userId)
            .order('started_at', { ascending: false });

        if (error) throw error;
        return data;
    }
};
