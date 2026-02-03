// ============================================
// PawsGlobal API - Venue Service
// ============================================

import { supabase } from '../index';
import { VenueReview } from '@pawsglobal/types';

export const venueService = {
    async getNearby(lat: number, lng: number, radiusM: number, category?: string, dogsInside?: boolean) {
        let query = supabase.rpc('get_nearby_venues', {
            lat,
            lng,
            radius_m: radiusM
        });

        const { data, error } = await query;
        if (error) throw error;

        let filtered = data;
        if (category) {
            filtered = filtered.filter((v: any) => v.category === category);
        }
        if (dogsInside) {
            filtered = filtered.filter((v: any) => v.dogs_allowed_inside);
        }

        return filtered;
    },

    async getById(id: string) {
        const { data, error } = await supabase
            .from('venues')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return data;
    },

    async addReview(review: Partial<VenueReview>) {
        const { data, error } = await supabase
            .from('venue_reviews')
            .insert([review])
            .select()
            .single();

        if (error) throw error;

        // Trigger rating recalculation (ideally in DB)
        return data;
    }
};
