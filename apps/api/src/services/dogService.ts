// ============================================
// PawsGlobal API - Dog Service
// ============================================

import { supabase } from '../index';
import { Dog } from '@pawsglobal/types';

export const dogService = {
    async getAllForUser(userId: string) {
        const { data, error } = await supabase
            .from('dogs')
            .select('*')
            .eq('owner_id', userId);

        if (error) throw error;
        return data;
    },

    async getById(id: string) {
        const { data, error } = await supabase
            .from('dogs')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return data;
    },

    async create(dog: Partial<Dog>) {
        const { data, error } = await supabase
            .from('dogs')
            .insert([dog])
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async update(id: string, dog: Partial<Dog>) {
        const { data, error } = await supabase
            .from('dogs')
            .update(dog)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async delete(id: string) {
        const { error } = await supabase
            .from('dogs')
            .delete()
            .eq('id', id);

        if (error) throw error;
        return true;
    }
};
