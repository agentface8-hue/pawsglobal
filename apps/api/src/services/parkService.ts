// ============================================
// PawsGlobal API - Park Service
// ============================================

import { supabase } from '../index';
import { ParkCheckin } from '@pawsglobal/types';

export const parkService = {
    async getNearby(lat: number, lng: number, radiusM: number, losloopgebied: boolean = false) {
        let query = supabase.rpc('get_nearby_parks', {
            lat,
            lng,
            radius_m: radiusM
        });

        const { data, error } = await query;
        if (error) throw error;

        if (losloopgebied) {
            return data.filter((p: any) => p.is_losloopgebied);
        }
        return data;
    },

    async getById(id: string) {
        const { data, error } = await supabase
            .from('parks')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return data;
    },

    async checkIn(checkin: Partial<ParkCheckin>) {
        // Ideally use a transaction or RPC for consistency
        const { data, error } = await supabase
            .from('park_checkins')
            .insert([checkin])
            .select()
            .single();

        if (error) throw error;

        // Update park density count
        await supabase.rpc('increment_park_density', {
            park_id: checkin.park_id,
            count: (checkin.dog_ids as string[]).length
        });

        return data;
    },

    async checkOut(checkinId: string) {
        const { data: checkin, error: findError } = await supabase
            .from('park_checkins')
            .select('*')
            .eq('id', checkinId)
            .single();

        if (findError) throw findError;

        const { error: updateError } = await supabase
            .from('park_checkins')
            .update({ is_active: false, checked_out_at: new Date().toISOString() })
            .eq('id', checkinId);

        if (updateError) throw updateError;

        // Update park density count
        await supabase.rpc('decrement_park_density', {
            park_id: checkin.park_id,
            count: (checkin.dog_ids as string[]).length
        });

        return true;
    }
};
