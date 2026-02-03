-- PawsGlobal Initial Database Schema
-- Focus: Users, Dogs, Alerts, Parks, Trails, Sightings

-- Enable PostGIS
CREATE EXTENSION IF NOT EXISTS postgis;

-- 1. USERS Table (Extends Supabase Auth)
CREATE TABLE public.users (
    id UUID REFERENCES auth.users NOT NULL PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    display_name TEXT,
    avatar_url TEXT,
    phone TEXT,
    home_location GEOGRAPHY(POINT, 4326),
    notification_radius_km DECIMAL DEFAULT 5.0,
    subscription_tier TEXT DEFAULT 'free',
    subscription_expires_at TIMESTAMPTZ,
    revenuecat_id TEXT,
    municipality TEXT,
    data_processing_consent BOOLEAN DEFAULT FALSE,
    marketing_consent BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. DOGS Table
CREATE TABLE public.dogs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    owner_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    breed TEXT NOT NULL,
    breed_secondary TEXT,
    size TEXT NOT NULL, -- xs, small, medium, large, xl
    color_primary TEXT,
    color_secondary TEXT,
    distinctive_features TEXT[],
    photos TEXT[],
    profile_photo_url TEXT,
    temperament TEXT[],
    compatibility_flags JSONB DEFAULT '{}'::jsonb,
    microchip_number TEXT,
    is_lost BOOLEAN DEFAULT FALSE,
    lost_since TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. ALERTS Table
CREATE TABLE public.alerts (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    dog_id UUID REFERENCES public.dogs(id) ON DELETE CASCADE NOT NULL,
    reporter_id UUID REFERENCES public.users(id) NOT NULL,
    alert_type TEXT NOT NULL, -- lost, found, sighting
    status TEXT DEFAULT 'active', -- active, resolved, expired
    location GEOGRAPHY(POINT, 4326) NOT NULL,
    geofence_radius_km DECIMAL DEFAULT 5.0,
    title TEXT NOT NULL,
    description TEXT,
    photos TEXT[],
    breed_detected TEXT,
    breed_confidence FLOAT,
    reward_amount DECIMAL DEFAULT 0.0,
    contact_info JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. PARKS Table
CREATE TABLE public.parks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    location GEOGRAPHY(POINT, 4326) NOT NULL,
    boundary GEOGRAPHY(POLYGON, 4326),
    municipality TEXT,
    is_losloopgebied BOOLEAN DEFAULT FALSE,
    losloopgebied_type TEXT, -- off-leash, fenced, etc.
    losloopgebied_hours TEXT,
    facilities TEXT[], -- water, lighting, fence, etc.
    avg_rating DECIMAL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. PARK_CHECKINS Table
CREATE TABLE public.park_checkins (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    park_id UUID REFERENCES public.parks(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    dog_ids UUID[] DEFAULT '{}',
    checked_in_at TIMESTAMPTZ DEFAULT NOW(),
    checked_out_at TIMESTAMPTZ,
    is_active BOOLEAN DEFAULT TRUE
);

-- 6. TRAILS Table
CREATE TABLE public.trails (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    route GEOGRAPHY(LINESTRING, 4326) NOT NULL,
    distance_km DECIMAL,
    elevation_gain_m DECIMAL,
    difficulty TEXT, -- easy, medium, hard
    off_leash_allowed BOOLEAN DEFAULT FALSE,
    off_leash_sections GEOGRAPHY(MULTILINESTRING, 4326),
    waypoints JSONB,
    seasonal_restrictions TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. SIGHTINGS Table
CREATE TABLE public.sightings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    alert_id UUID REFERENCES public.alerts(id) ON DELETE CASCADE NOT NULL,
    reporter_id UUID REFERENCES public.users(id) NOT NULL,
    location GEOGRAPHY(POINT, 4326) NOT NULL,
    sighted_at TIMESTAMPTZ DEFAULT NOW(),
    description TEXT,
    photos TEXT[],
    ai_match_score FLOAT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dogs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.park_checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trails ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sightings ENABLE ROW LEVEL SECURITY;

-- Basic RLS Policies (Draft)
CREATE POLICY "Users can view their own profile" ON public.users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON public.users FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Dogs are viewable by everyone" ON public.dogs FOR SELECT USING (TRUE);
CREATE POLICY "Owners can manage their dogs" ON public.dogs FOR ALL USING (auth.uid() = owner_id);

CREATE POLICY "Alerts are viewable by everyone" ON public.alerts FOR SELECT USING (TRUE);
CREATE POLICY "Reporters can manage their alerts" ON public.alerts FOR ALL USING (auth.uid() = reporter_id);

CREATE POLICY "Parks are viewable by everyone" ON public.parks FOR SELECT USING (TRUE);
CREATE POLICY "Trails are viewable by everyone" ON public.trails FOR SELECT USING (TRUE);

CREATE POLICY "Sightings are viewable by everyone" ON public.sightings FOR SELECT USING (TRUE);
CREATE POLICY "Reporters can manage their sightings" ON public.sightings FOR ALL USING (auth.uid() = reporter_id);
