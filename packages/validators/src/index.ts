// ============================================
// PawsGlobal - Validation Schemas (Zod)
// ============================================

import { z } from 'zod';

// ==================== COMMON SCHEMAS ====================

export const geoPointSchema = z.object({
  type: z.literal('Point'),
  coordinates: z.tuple([z.number(), z.number()]), // [lng, lat]
});

export const geoLineStringSchema = z.object({
  type: z.literal('LineString'),
  coordinates: z.array(z.tuple([z.number(), z.number()])),
});

export const geoBoundsSchema = z.object({
  minLat: z.number().min(-90).max(90),
  maxLat: z.number().min(-90).max(90),
  minLng: z.number().min(-180).max(180),
  maxLng: z.number().min(-180).max(180),
});

export const paginationSchema = z.object({
  page: z.number().int().min(1).default(1),
  perPage: z.number().int().min(1).max(100).default(20),
});

export const geoSearchSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  radiusKm: z.number().min(0.1).max(100).default(10),
});

// ==================== USER SCHEMAS ====================

export const registerUserSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Password must contain uppercase, lowercase, and number'
    ),
  displayName: z.string().min(2).max(50).optional(),
  dataProcessingConsent: z
    .boolean()
    .refine((val) => val === true, 'You must accept the data processing terms'),
  marketingConsent: z.boolean().default(false),
});

export const loginUserSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const updateUserSchema = z.object({
  displayName: z.string().min(2).max(50).optional(),
  phone: z.string().regex(/^\+?[1-9]\d{1,14}$/, 'Invalid phone number').optional().nullable(),
  avatarUrl: z.string().url().optional().nullable(),
  homeLocation: geoPointSchema.optional().nullable(),
  notificationRadiusKm: z.number().min(1).max(100).optional(),
  municipality: z.string().max(100).optional().nullable(),
});

// ==================== DOG SCHEMAS ====================

export const dogSizeSchema = z.enum(['xs', 'small', 'medium', 'large', 'xl']);

export const dogTemperamentSchema = z.enum([
  'friendly',
  'shy',
  'energetic',
  'calm',
  'playful',
  'protective',
  'anxious',
  'independent',
  'loyal',
  'curious',
]);

export const createDogSchema = z.object({
  name: z.string().min(1, 'Name is required').max(50),
  breed: z.string().max(100).optional().nullable(),
  breedSecondary: z.string().max(100).optional().nullable(),
  size: dogSizeSchema.optional().nullable(),
  weightKg: z.number().min(0.1).max(200).optional().nullable(),
  colorPrimary: z.string().max(50).optional().nullable(),
  colorSecondary: z.string().max(50).optional().nullable(),
  distinctiveFeatures: z.string().max(500).optional().nullable(),
  photos: z.array(z.string().url()).max(10).default([]),
  profilePhotoUrl: z.string().url().optional().nullable(),
  dateOfBirth: z.string().datetime().optional().nullable(),
  isNeutered: z.boolean().optional().nullable(),
  temperament: z.array(dogTemperamentSchema).max(5).default([]),
  compatibilityDogs: z.boolean().default(true),
  compatibilityChildren: z.boolean().default(true),
  compatibilityCats: z.boolean().default(false),
  microchipNumber: z
    .string()
    .regex(/^[0-9]{15}$/, 'Microchip must be 15 digits')
    .optional()
    .nullable(),
});

export const updateDogSchema = createDogSchema.partial();

// ==================== ALERT SCHEMAS ====================

export const alertTypeSchema = z.enum(['lost', 'found', 'sighting']);
export const alertStatusSchema = z.enum(['active', 'resolved', 'expired']);

export const createAlertSchema = z.object({
  dogId: z.string().uuid().optional().nullable(),
  alertType: alertTypeSchema,
  location: geoPointSchema,
  locationDescription: z.string().max(500).optional().nullable(),
  geofenceRadiusKm: z.number().min(1).max(50).default(5),
  title: z.string().min(5, 'Title must be at least 5 characters').max(200),
  description: z.string().max(2000).optional().nullable(),
  photos: z.array(z.string().url()).max(10).default([]),
  lastSeenAt: z.string().datetime().optional().nullable(),
  rewardAmount: z.number().min(0).max(100000).optional().nullable(),
  contactPhone: z.string().regex(/^\+?[1-9]\d{1,14}$/).optional().nullable(),
  contactEmail: z.string().email().optional().nullable(),
});

export const updateAlertSchema = createAlertSchema
  .partial()
  .extend({
    status: alertStatusSchema.optional(),
  });

export const searchAlertsSchema = geoSearchSchema.extend({
  alertType: alertTypeSchema.optional(),
  status: alertStatusSchema.default('active'),
});

// ==================== SIGHTING SCHEMAS ====================

export const createSightingSchema = z.object({
  alertId: z.string().uuid(),
  location: geoPointSchema,
  locationDescription: z.string().max(500).optional().nullable(),
  sightedAt: z.string().datetime(),
  description: z.string().max(1000).optional().nullable(),
  photos: z.array(z.string().url()).max(5).default([]),
  contactAllowed: z.boolean().default(true),
});

// ==================== PARK SCHEMAS ====================

export const losloopgebiedTypeSchema = z.enum(['full', 'timed', 'partial']);

export const searchParksSchema = geoSearchSchema.extend({
  losloopgebiedOnly: z.boolean().default(false),
  hasFence: z.boolean().optional(),
  hasWater: z.boolean().optional(),
});

export const parkCheckinSchema = z.object({
  parkId: z.string().uuid(),
  dogIds: z.array(z.string().uuid()).min(1, 'At least one dog required'),
});

// ==================== TRAIL SCHEMAS ====================

export const trailDifficultySchema = z.enum(['easy', 'moderate', 'challenging', 'difficult']);

export const trailHazardSchema = z.enum([
  'traffic_crossing',
  'livestock',
  'steep_cliff',
  'water_hazard',
  'toxic_plants',
  'tick_area',
  'hunting_area',
  'wildlife',
]);

export const searchTrailsSchema = geoSearchSchema.extend({
  difficulty: trailDifficultySchema.optional(),
  maxDistanceKm: z.number().min(0.5).max(100).optional(),
  offLeashOnly: z.boolean().default(false),
  isDogFriendly: z.boolean().default(true),
});

export const startTrailActivitySchema = z.object({
  trailId: z.string().uuid().optional().nullable(),
  dogIds: z.array(z.string().uuid()).min(1),
});

export const completeTrailActivitySchema = z.object({
  activityId: z.string().uuid(),
  routeRecorded: geoLineStringSchema.optional(),
  distanceKm: z.number().min(0),
  durationSeconds: z.number().int().min(0),
  elevationGainM: z.number().optional(),
});

// ==================== VENUE SCHEMAS ====================

export const venueCategorySchema = z.enum([
  'restaurant',
  'cafe',
  'bar',
  'hotel',
  'store',
  'groomer',
  'vet',
  'daycare',
  'training',
  'beach',
  'other',
]);

export const searchVenuesSchema = geoSearchSchema.extend({
  category: venueCategorySchema.optional(),
  dogsAllowedInside: z.boolean().optional(),
  dogMenuAvailable: z.boolean().optional(),
  maxDogSize: dogSizeSchema.optional(),
});

export const createVenueSchema = z.object({
  name: z.string().min(2).max(200),
  category: venueCategorySchema,
  description: z.string().max(2000).optional().nullable(),
  location: geoPointSchema,
  addressStreet: z.string().max(200).optional().nullable(),
  addressCity: z.string().max(100).optional().nullable(),
  addressPostalCode: z.string().max(20).optional().nullable(),
  addressCountry: z.string().length(2).default('NL'),
  phone: z.string().max(30).optional().nullable(),
  email: z.string().email().optional().nullable(),
  website: z.string().url().optional().nullable(),
  dogsAllowed: z.boolean().default(true),
  dogsAllowedInside: z.boolean().optional().nullable(),
  dogsAllowedTerrace: z.boolean().optional().nullable(),
  dogsAllowedGarden: z.boolean().optional().nullable(),
  maxDogSize: dogSizeSchema.optional().nullable(),
  maxDogsPerTable: z.number().int().min(1).max(10).optional().nullable(),
  dogMenuAvailable: z.boolean().default(false),
  waterBowlsAvailable: z.boolean().default(false),
  treatsAvailable: z.boolean().default(false),
  priceRange: z.number().int().min(1).max(4).optional().nullable(),
  photos: z.array(z.string().url()).max(20).default([]),
});

export const updateVenueSchema = createVenueSchema.partial();

// ==================== REVIEW SCHEMAS ====================

export const createReviewSchema = z.object({
  venueId: z.string().uuid().optional().nullable(),
  parkId: z.string().uuid().optional().nullable(),
  trailId: z.string().uuid().optional().nullable(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(2000).optional().nullable(),
  photos: z.array(z.string().url()).max(5).default([]),
  visitedAt: z.string().datetime().optional().nullable(),
}).refine(
  (data) => data.venueId || data.parkId || data.trailId,
  'Must specify venueId, parkId, or trailId'
);

// ==================== SUBSCRIPTION SCHEMAS ====================

export const subscriptionTierSchema = z.enum(['free', 'premium', 'professional']);

// ==================== TYPE EXPORTS ====================

export type RegisterUserInput = z.infer<typeof registerUserSchema>;
export type LoginUserInput = z.infer<typeof loginUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type CreateDogInput = z.infer<typeof createDogSchema>;
export type UpdateDogInput = z.infer<typeof updateDogSchema>;
export type CreateAlertInput = z.infer<typeof createAlertSchema>;
export type UpdateAlertInput = z.infer<typeof updateAlertSchema>;
export type SearchAlertsInput = z.infer<typeof searchAlertsSchema>;
export type CreateSightingInput = z.infer<typeof createSightingSchema>;
export type SearchParksInput = z.infer<typeof searchParksSchema>;
export type ParkCheckinInput = z.infer<typeof parkCheckinSchema>;
export type SearchTrailsInput = z.infer<typeof searchTrailsSchema>;
export type StartTrailActivityInput = z.infer<typeof startTrailActivitySchema>;
export type SearchVenuesInput = z.infer<typeof searchVenuesSchema>;
export type CreateVenueInput = z.infer<typeof createVenueSchema>;
export type UpdateVenueInput = z.infer<typeof updateVenueSchema>;
export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type PaginationInput = z.infer<typeof paginationSchema>;
export type GeoSearchInput = z.infer<typeof geoSearchSchema>;
