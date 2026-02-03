// ============================================
// PawsGlobal - Dogs Hook
// ============================================

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/services/supabase';
import { useAuth } from '@/contexts/AuthContext';
import type { Dog } from '@pawsglobal/types';

export function useDogs() {
    const { user } = useAuth();
    const [dogs, setDogs] = useState<Dog[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchDogs = useCallback(async () => {
        if (!user) return;

        setIsLoading(true);
        try {
            const { data, error } = await supabase
                .from('dogs')
                .select('*')
                .eq('owner_id', user.id)
                .order('created_at', { ascending: false });

            if (error) throw error;
            setDogs(data || []);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    }, [user]);

    useEffect(() => {
        fetchDogs();
    }, [fetchDogs]);

    const addDog = async (dogData: Partial<Dog>) => {
        if (!user) return;
        const { data, error } = await supabase
            .from('dogs')
            .insert([{ ...dogData, owner_id: user.id }])
            .select()
            .single();

        if (error) throw error;
        setDogs([data, ...dogs]);
        return data;
    };

    return { dogs, isLoading, error, refresh: fetchDogs, addDog };
}
