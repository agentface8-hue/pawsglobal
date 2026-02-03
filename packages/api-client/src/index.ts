// ============================================
// PawsGlobal - Type-Safe API Client
// ============================================

import { createClient, SupabaseClient, RealtimeChannel } from '@supabase/supabase-js';
import {
  User,
  Dog,
  Alert,
  AlertWithSightings,
  Sighting,
  Park,
  ParkWithDistance,
  Trail,
  TrailWithDistance,
  Venue,
  VenueWithDistance,
  Review,
  ReviewWithUser,
  ApiResponse,
} from '@pawsglobal/types';

export interface PawsGlobalClientConfig {
  supabaseUrl: string;
  supabaseAnonKey: string;
}

export class PawsGlobalClient {
  private supabase: SupabaseClient;
  private realtimeChannels: Map<string, RealtimeChannel> = new Map();

  constructor(config: PawsGlobalClientConfig) {
    this.supabase = createClient(config.supabaseUrl, config.supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
  }

  auth = {
    signUp: async (email: string, password: string, metadata?: any) => {
      const { data, error } = await this.supabase.auth.signUp({
        email,
        password,
        options: { data: metadata },
      });
      if (error) throw new ApiError(error.message, 'AUTH_ERROR');
      return data;
    },
    signIn: async (email: string, password: string) => {
      const { data, error } = await this.supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw new ApiError(error.message, 'AUTH_ERROR');
      return data;
    },
    signOut: async () => {
      const { error } = await this.supabase.auth.signOut();
      if (error) throw new ApiError(error.message, 'AUTH_ERROR');
    },
    getSession: async () => {
      const { data, error } = await this.supabase.auth.getSession();
      if (error) throw new ApiError(error.message, 'AUTH_ERROR');
      return data.session;
    },
    getUser: async () => {
      const { data, error } = await this.supabase.auth.getUser();
      if (error) throw new ApiError(error.message, 'AUTH_ERROR');
      return data.user;
    },
    onAuthStateChange: (callback: any) => {
      return this.supabase.auth.onAuthStateChange(callback);
    },
  };

  users = {
    getProfile: async (): Promise<User> => {
      const { data, error } = await this.supabase.from('users').select('*').single();
      if (error) throw new ApiError(error.message, 'FETCH_ERROR');
      return data as User;
    },
    updateProfile: async (updates: Partial<User>): Promise<User> => {
      const { data, error } = await this.supabase.from('users').update(updates).select().single();
      if (error) throw new ApiError(error.message, 'UPDATE_ERROR');
      return data as User;
    },
  };

  dogs = {
    list: async (): Promise<Dog[]> => {
      const { data, error } = await this.supabase.from('dogs').select('*').order('created_at', { ascending: false });
      if (error) throw new ApiError(error.message, 'FETCH_ERROR');
      return (data || []) as Dog[];
    },
    get: async (id: string): Promise<Dog> => {
      const { data, error } = await this.supabase.from('dogs').select('*').eq('id', id).single();
      if (error) throw new ApiError(error.message, 'FETCH_ERROR');
      return data as Dog;
    },
    create: async (dog: any): Promise<Dog> => {
      const { data, error } = await this.supabase.from('dogs').insert(dog).select().single();
      if (error) throw new ApiError(error.message, 'CREATE_ERROR');
      return data as Dog;
    },
    update: async (id: string, updates: Partial<Dog>): Promise<Dog> => {
      const { data, error } = await this.supabase.from('dogs').update(updates).eq('id', id).select().single();
      if (error) throw new ApiError(error.message, 'UPDATE_ERROR');
      return data as Dog;
    },
    delete: async (id: string): Promise<void> => {
      const { error } = await this.supabase.from('dogs').delete().eq('id', id);
      if (error) throw new ApiError(error.message, 'DELETE_ERROR');
    },
  };

  alerts = {
    list: async (params?: any): Promise<ApiResponse<Alert[]>> => {
      let query = this.supabase.from('alerts').select('*, dogs(*)', { count: 'exact' });
      if (params?.status) query = query.eq('status', params.status);
      if (params?.alert_type) query = query.eq('alert_type', params.alert_type);
      if (params?.lat && params?.lng) {
        const { data, error } = await this.supabase.rpc('find_nearby_alerts', {
          lat: params.lat,
          lng: params.lng,
          radius_km: params.radius_km || 10,
        });
        if (error) throw new ApiError(error.message, 'FETCH_ERROR');
        return { data: (data || []) as Alert[] };
      }
      const { data, error, count } = await query
        .order('created_at', { ascending: false })
        .range(((params?.page || 1) - 1) * 20, (params?.page || 1) * 20 - 1);
      if (error) throw new ApiError(error.message, 'FETCH_ERROR');
      return { data: (data || []) as Alert[], meta: { total: count || 0, page: params?.page || 1, per_page: 20 } };
    },
    get: async (id: string): Promise<AlertWithSightings> => {
      const { data: alert, error: alertError } = await this.supabase.from('alerts').select('*, dogs(*)').eq('id', id).single();
      if (alertError) throw new ApiError(alertError.message, 'FETCH_ERROR');
      const { data: sightings } = await this.supabase.from('sightings').select('*').eq('alert_id', id);
      return { ...(alert as any), sightings: (sightings || []) as Sighting[], sighting_count: sightings?.length || 0 } as AlertWithSightings;
    },
    create: async (alert: any): Promise<Alert> => {
      const { data, error } = await this.supabase.from('alerts').insert(alert).select().single();
      if (error) throw new ApiError(error.message, 'CREATE_ERROR');
      return data as Alert;
    },
  };

  parks = {
    search: async (params: { lat: number; lng: number; radius_km?: number }): Promise<ParkWithDistance[]> => {
      const { data, error } = await this.supabase.rpc('find_nearby_parks_with_density', {
        lat: params.lat,
        lng: params.lng,
        radius_km: params.radius_km || 5,
      });
      if (error) throw new ApiError(error.message, 'FETCH_ERROR');
      return (data || []) as ParkWithDistance[];
    },
    get: async (id: string): Promise<Park> => {
      const { data, error } = await this.supabase.from('parks').select('*').eq('id', id).single();
      if (error) throw new ApiError(error.message, 'FETCH_ERROR');
      return data as Park;
    },
  };

  trails = {
    search: async (): Promise<TrailWithDistance[]> => {
      const { data, error } = await this.supabase.from('trails').select('*');
      if (error) throw new ApiError(error.message, 'FETCH_ERROR');
      return (data || []).map((d: any) => ({ ...d, distance_km: 0 })) as TrailWithDistance[];
    },
    get: async (id: string): Promise<Trail> => {
      const { data, error } = await this.supabase.from('trails').select('*').eq('id', id).single();
      if (error) throw new ApiError(error.message, 'FETCH_ERROR');
      return data as Trail;
    },
  };

  venues = {
    search: async (): Promise<VenueWithDistance[]> => {
      const { data, error } = await this.supabase.from('venues').select('*');
      if (error) throw new ApiError(error.message, 'FETCH_ERROR');
      return (data || []).map((d: any) => ({ ...d, distance_km: 0 })) as VenueWithDistance[];
    },
    get: async (id: string): Promise<Venue> => {
      const { data, error } = await this.supabase.from('venues').select('*').eq('id', id).single();
      if (error) throw new ApiError(error.message, 'FETCH_ERROR');
      return data as Venue;
    },
    getReviews: async (id: string): Promise<ReviewWithUser[]> => {
      const { data, error } = await this.supabase.from('reviews').select('*, users(*)').eq('venue_id', id);
      if (error) throw new ApiError(error.message, 'FETCH_ERROR');
      return (data || []) as ReviewWithUser[];
    },
    addReview: async (review: any): Promise<Review> => {
      const { data, error } = await this.supabase.from('reviews').insert(review).select().single();
      if (error) throw new ApiError(error.message, 'CREATE_ERROR');
      return data as Review;
    },
  };

  realtime = {
    subscribeToNearbyAlerts: (callback: (alert: Alert) => void): RealtimeChannel => {
      const channel = this.supabase.channel('nearby-alerts').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'alerts' }, (payload) => callback(payload.new as Alert)).subscribe();
      this.realtimeChannels.set('nearby-alerts', channel);
      return channel;
    },
    unsubscribeAll: () => {
      this.realtimeChannels.forEach((c) => this.supabase.removeChannel(c));
      this.realtimeChannels.clear();
    },
  };

  storage = {
    uploadPhoto: async (bucket: string, path: string, file: any): Promise<string> => {
      const { error } = await this.supabase.storage.from(bucket).upload(path, file, { upsert: true });
      if (error) throw new ApiError(error.message, 'UPLOAD_ERROR');
      return this.supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
    },
  };

  getSupabaseClient(): SupabaseClient { return this.supabase; }
}

export class ApiError extends Error {
  code: string;
  constructor(message: string, code: string) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
  }
}

export function createPawsGlobalClient(config: PawsGlobalClientConfig): PawsGlobalClient {
  return new PawsGlobalClient(config);
}

export default PawsGlobalClient;
