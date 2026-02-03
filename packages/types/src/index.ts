// ============================================
// PawsGlobal - Shared TypeScript Types
// ============================================

// ==================== USER ====================
export interface User {
  id: string;
  email: string;
  display_name: string | null;
  avatar_url: string | null;
  phone: string | null;
  home_location: GeoPoint | null;
  notification_radius_km: number;
  subscription_tier: SubscriptionTier;
  subscription_expires_at: string | null;
  revenuecat_id: string | null;
  municipality: string | null;
  hondenbelasting_registered: boolean;
  data_processing_consent: boolean;
  marketing_consent: boolean;
  consent_date: string | null;
  created_at: string;
  updated_at: string;
  last_active_at: string | null;
}

export type SubscriptionTier = 'free' | 'premium' | 'professional';

export interface UserProfile extends Pick<User,
  'id' | 'display_name' | 'avatar_url' | 'phone' | 'municipality'
> { }

// ==================== DOG ====================
export interface Dog {
  id: string;
  owner_id: string;
  name: string;
  breed: string | null;
  breed_secondary: string | null;
  size: DogSize | null;
  color_primary: string | null;
  color_secondary: string | null;
  distinctive_features: string[] | null;
  photos: string[];
  profile_photo_url: string | null;
  temperament: DogTemperament[];
  microchip_number: string | null;
  is_lost: boolean;
  lost_since: string | null;
  created_at: string;
  updated_at: string;
}

export type DogSize = 'xs' | 'small' | 'medium' | 'large' | 'xl';

export type DogTemperament =
  | 'friendly'
  | 'shy'
  | 'energetic'
  | 'calm'
  | 'playful'
  | 'protective'
  | 'anxious'
  | 'independent'
  | 'loyal'
  | 'curious';

export interface DogBreedRecognitionResult {
  primary_breed: string;
  confidence: number;
  secondary_breeds: Array<{
    breed: string;
    confidence: number;
  }>;
}

// ==================== ALERTS ====================
export interface Alert {
  id: string;
  dog_id: string | null;
  reporter_id: string;
  alert_type: AlertType;
  status: AlertStatus;
  location: GeoPoint;
  geofence_radius_km: number;
  title: string;
  description: string | null;
  photos: string[];
  breed_detected: string | null;
  breed_confidence: number | null;
  reward_amount: number;
  contact_info: any;
  created_at: string;
  updated_at: string;
}

export type AlertType = 'lost' | 'found' | 'sighting';
export type AlertStatus = 'active' | 'resolved' | 'expired';
export type ModerationStatus = 'pending' | 'approved' | 'rejected';

export interface AlertWithDog extends Alert {
  dog: Dog | null;
}

export interface AlertWithSightings extends Alert {
  sightings: Sighting[];
  sighting_count: number;
}

// ==================== SIGHTINGS ====================
export interface Sighting {
  id: string;
  alert_id: string;
  reporter_id: string;
  location: GeoPoint;
  location_description: string | null;
  sighted_at: string;
  description: string | null;
  photos: string[];
  ai_match_score: number | null;
  breed_detected: string | null;
  color_detected: string | null;
  is_verified: boolean;
  verified_by_owner: boolean;
  contact_allowed: boolean;
  created_at: string;
}

export interface SightingWithReporter extends Sighting {
  reporter: UserProfile;
}

// ==================== PARKS ====================
export interface Park {
  id: string;
  name: string;
  name_nl: string | null;
  description: string | null;
  location: GeoPoint;
  boundary: GeoPolygon | null;
  area_sqm: number | null;
  municipality: string | null;
  is_losloopgebied: boolean;
  losloopgebied_type: LosloopgebiedType | null;
  losloopgebied_hours: LosloopgebiedHours | null;
  has_fence: boolean;
  has_water: boolean;
  has_lighting: boolean;
  has_waste_bins: boolean;
  has_parking: boolean;
  surface_types: string[];
  current_dog_count: number;
  last_count_update: string | null;
  avg_daily_visitors: number | null;
  peak_hours: PeakHours | null;
  photos: string[];
  avg_rating: number | null;
  review_count: number;
  data_source: DataSource;
  source_url: string | null;
  is_verified: boolean;
  verified_at: string | null;
  created_at: string;
  updated_at: string;
}

export type LosloopgebiedType = 'full' | 'timed' | 'partial';

export interface LosloopgebiedHours {
  weekday?: string;
  weekend?: string;
  notes?: string;
}

export interface PeakHours {
  morning?: string;
  afternoon?: string;
  evening?: string;
}

export type DataSource = 'official' | 'community' | 'imported';

export interface ParkWithDistance extends Park {
  distance_km: number;
}

export interface ParkDensity {
  park_id: string;
  current_dog_count: number;
  breed_distribution?: BreedCount[];
  last_updated: string;
}

export interface BreedCount {
  breed: string;
  count: number;
}

// ==================== PARK CHECK-INS ====================
export interface ParkCheckin {
  id: string;
  park_id: string;
  user_id: string;
  dog_ids: string[];
  checked_in_at: string;
  checked_out_at: string | null;
  is_active: boolean;
}

// ==================== TRAILS ====================
export interface Trail {
  id: string;
  name: string;
  name_nl: string | null;
  description: string | null;
  route: GeoLineString;
  start_point: GeoPoint;
  end_point: GeoPoint;
  distance_km: number;
  elevation_gain_m: number | null;
  elevation_loss_m: number | null;
  estimated_duration_min: number | null;
  difficulty: TrailDifficulty;
  is_dog_friendly: boolean;
  off_leash_allowed: boolean;
  off_leash_sections: GeoMultiLineString | null;
  water_access_points: GeoMultiPoint | null;
  hazards: TrailHazard[];
  natuurgebied_rules: string | null;
  seasonal_restrictions: SeasonalRestriction[] | null;
  leash_required_sections: GeoMultiLineString | null;
  waypoints: TrailWaypoint[];
  turn_by_turn_available: boolean;
  tile_bounds: GeoBounds | null;
  offline_size_mb: number | null;
  popularity_score: number | null;
  avg_rating: number | null;
  review_count: number;
  completion_count: number;
  photos: string[];
  cover_photo_url: string | null;
  data_source: DataSource;
  gpx_url: string | null;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export type TrailDifficulty = 'easy' | 'moderate' | 'challenging' | 'difficult';

export type TrailHazard =
  | 'traffic_crossing'
  | 'livestock'
  | 'steep_cliff'
  | 'water_hazard'
  | 'toxic_plants'
  | 'tick_area'
  | 'hunting_area'
  | 'wildlife';

export interface SeasonalRestriction {
  name: string;
  start_date: string; // MM-DD
  end_date: string;   // MM-DD
  reason: string;
}

export interface TrailWaypoint {
  lat: number;
  lng: number;
  instruction: string;
  distance_from_start_km: number;
  elevation_m?: number;
}

export interface TrailWithDistance extends Trail {
  distance_km: number;
}

// ==================== TRAIL ACTIVITIES ====================
export interface TrailActivity {
  id: string;
  user_id: string;
  trail_id: string | null;
  dog_ids: string[];
  started_at: string;
  ended_at: string | null;
  route_recorded: GeoLineString | null;
  distance_km: number;
  duration_seconds: number;
  elevation_gain_m: number | null;
  avg_speed_kmh: number | null;
  paused_duration_seconds: number;
  status: ActivityStatus;
  is_synced: boolean;
  created_at: string;
}

export type ActivityStatus = 'in_progress' | 'paused' | 'completed' | 'abandoned';

// ==================== VENUES ====================
export interface Venue {
  id: string;
  name: string;
  category: VenueCategory;
  description: string | null;
  location: GeoPoint;
  address_street: string | null;
  address_city: string | null;
  address_postal_code: string | null;
  address_country: string;
  phone: string | null;
  email: string | null;
  website: string | null;
  dogs_allowed: boolean;
  dogs_allowed_inside: boolean | null;
  dogs_allowed_terrace: boolean | null;
  dogs_allowed_garden: boolean | null;
  max_dog_size: DogSize | null;
  max_dogs_per_table: number | null;
  dog_menu_available: boolean;
  water_bowls_available: boolean;
  treats_available: boolean;
  opening_hours: OpeningHours | null;
  price_range: 1 | 2 | 3 | 4 | null;
  owner_user_id: string | null;
  is_claimed: boolean;
  claimed_at: string | null;
  avg_rating: number | null;
  review_count: number;
  visit_count: number;
  photos: string[];
  is_verified: boolean;
  verification_method: string | null;
  created_at: string;
  updated_at: string;
}

export type VenueCategory =
  | 'restaurant'
  | 'cafe'
  | 'bar'
  | 'hotel'
  | 'store'
  | 'groomer'
  | 'vet'
  | 'daycare'
  | 'training'
  | 'beach'
  | 'other';

export interface OpeningHours {
  monday?: DayHours;
  tuesday?: DayHours;
  wednesday?: DayHours;
  thursday?: DayHours;
  friday?: DayHours;
  saturday?: DayHours;
  sunday?: DayHours;
}

export interface DayHours {
  open: string;  // HH:mm
  close: string; // HH:mm
  closed?: boolean;
}

export interface VenueWithDistance extends Venue {
  distance_km: number;
}

// ==================== REVIEWS ====================
export interface Review {
  id: string;
  venue_id: string | null;
  park_id: string | null;
  trail_id: string | null;
  user_id: string;
  rating: number; // 1-5
  comment: string | null;
  photos: string[];
  visited_at: string | null;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface ReviewWithUser extends Review {
  user: UserProfile;
}

// ==================== VENUE REVIEWS (for compatibility) ====================
export interface VenueReview extends Review {
  venue_id: string;
}

// ==================== SUBSCRIPTIONS ====================
export interface Subscription {
  tier: SubscriptionTier;
  expires_at: string | null;
  is_active: boolean;
  will_renew: boolean;
}

export interface SubscriptionOffering {
  id: string;
  tier: SubscriptionTier;
  price: number;
  currency: string;
  period: 'monthly' | 'yearly';
  trial_days: number | null;
}

export const SUBSCRIPTION_FEATURES = {
  free: {
    max_dogs: 2,
    alert_radius_km: 5,
    offline_trails: 0,
    park_density: true,
    breed_distribution: false,
    turn_by_turn: false,
    business_dashboard: false,
    priority_support: false,
  },
  premium: {
    max_dogs: 5,
    alert_radius_km: 25,
    offline_trails: 10,
    park_density: true,
    breed_distribution: true,
    turn_by_turn: true,
    business_dashboard: false,
    priority_support: false,
  },
  professional: {
    max_dogs: Infinity,
    alert_radius_km: 50,
    offline_trails: Infinity,
    park_density: true,
    breed_distribution: true,
    turn_by_turn: true,
    business_dashboard: true,
    priority_support: true,
  },
} as const;

// ==================== GEOSPATIAL ====================
export interface GeoPoint {
  type: 'Point';
  coordinates: [number, number]; // [longitude, latitude]
}

export interface GeoLineString {
  type: 'LineString';
  coordinates: Array<[number, number]>;
}

export interface GeoMultiLineString {
  type: 'MultiLineString';
  coordinates: Array<Array<[number, number]>>;
}

export interface GeoMultiPoint {
  type: 'MultiPoint';
  coordinates: Array<[number, number]>;
}

export interface GeoPolygon {
  type: 'Polygon';
  coordinates: Array<Array<[number, number]>>;
}

export interface GeoBounds {
  min_lat: number;
  max_lat: number;
  min_lng: number;
  max_lng: number;
}

export interface Location {
  latitude: number;
  longitude: number;
  accuracy?: number;
  altitude?: number;
  heading?: number;
  speed?: number;
  timestamp: number;
}

// ==================== API TYPES ====================
export interface ApiResponse<T> {
  data: T;
  meta?: {
    total?: number;
    page?: number;
    per_page?: number;
    has_more?: boolean;
  };
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

export interface PaginationParams {
  page?: number;
  per_page?: number;
}

export interface GeoSearchParams {
  lat: number;
  lng: number;
  radius_km?: number;
}

// ==================== NOTIFICATIONS ====================
export interface PushNotification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  data: Record<string, unknown>;
  sent_at: string;
  read_at: string | null;
}

export type NotificationType =
  | 'alert_nearby'
  | 'sighting_reported'
  | 'alert_resolved'
  | 'park_density_high'
  | 'subscription_expiring'
  | 'system';

// ==================== COMPATIBILITY ====================
export interface CompatibilityScore {
  score: number; // 0-100
  breakdown: {
    breed_temperament: number;
    size_differential: number;
    energy_level: number;
    owner_preferences: number;
  };
  recommendation: 'excellent' | 'good' | 'fair' | 'poor';
}
