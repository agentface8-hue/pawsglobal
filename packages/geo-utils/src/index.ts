// ============================================
// PawsGlobal - Geospatial Utilities
// ============================================

import type {
  GeoPoint,
  GeoLineString,
  GeoPolygon,
  GeoBounds,
  Location,
} from '@pawsglobal/types';

// Earth radius in kilometers
const EARTH_RADIUS_KM = 6371;

// ==================== DISTANCE CALCULATIONS ====================

/**
 * Calculate the distance between two points using the Haversine formula
 * @returns Distance in kilometers
 */
export function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
    Math.cos(toRadians(lat2)) *
    Math.sin(dLng / 2) *
    Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return EARTH_RADIUS_KM * c;
}

/**
 * Calculate distance from a location to a GeoPoint
 */
export function distanceToPoint(
  location: Location | { latitude: number; longitude: number },
  point: GeoPoint
): number {
  return calculateDistance(
    location.latitude,
    location.longitude,
    point.coordinates[1],
    point.coordinates[0]
  );
}

/**
 * Calculate distance between two GeoPoints
 */
export function distanceBetweenPoints(point1: GeoPoint, point2: GeoPoint): number {
  return calculateDistance(
    point1.coordinates[1],
    point1.coordinates[0],
    point2.coordinates[1],
    point2.coordinates[0]
  );
}

/**
 * Calculate total length of a LineString route
 */
export function calculateRouteLength(route: GeoLineString): number {
  let totalDistance = 0;

  for (let i = 0; i < route.coordinates.length - 1; i++) {
    const [lng1, lat1] = route.coordinates[i]!;
    const [lng2, lat2] = route.coordinates[i + 1]!;
    totalDistance += calculateDistance(lat1, lng1, lat2, lng2);
  }

  return totalDistance;
}

// ==================== POINT OPERATIONS ====================

/**
 * Create a GeoPoint from latitude and longitude
 */
export function createPoint(latitude: number, longitude: number): GeoPoint {
  return {
    type: 'Point',
    coordinates: [longitude, latitude],
  };
}

/**
 * Extract latitude and longitude from a GeoPoint
 */
export function getLatLng(point: GeoPoint): { latitude: number; longitude: number } {
  return {
    latitude: point.coordinates[1],
    longitude: point.coordinates[0],
  };
}

/**
 * Convert Location to GeoPoint
 */
export function locationToPoint(location: Location): GeoPoint {
  return createPoint(location.latitude, location.longitude);
}

// ==================== BOUNDS OPERATIONS ====================

/**
 * Calculate bounds from an array of coordinates
 */
export function calculateBounds(
  coordinates: Array<[number, number]>
): GeoBounds {
  if (coordinates.length === 0) {
    throw new Error('Cannot calculate bounds from empty coordinates');
  }

  let minLat = Infinity;
  let maxLat = -Infinity;
  let minLng = Infinity;
  let maxLng = -Infinity;

  for (const [lng, lat] of coordinates) {
    minLat = Math.min(minLat, lat);
    maxLat = Math.max(maxLat, lat);
    minLng = Math.min(minLng, lng);
    maxLng = Math.max(maxLng, lng);
  }

  return { min_lat: minLat, max_lat: maxLat, min_lng: minLng, max_lng: maxLng };
}

/**
 * Calculate bounds from a GeoLineString
 */
export function calculateRouteBounds(route: GeoLineString): GeoBounds {
  return calculateBounds(route.coordinates);
}

/**
 * Calculate bounds from a GeoPolygon
 */
export function calculatePolygonBounds(polygon: GeoPolygon): GeoBounds {
  // Flatten all rings to get all coordinates
  const allCoords = polygon.coordinates.flat();
  return calculateBounds(allCoords);
}

/**
 * Expand bounds by a margin (in km)
 */
export function expandBounds(bounds: GeoBounds, marginKm: number): GeoBounds {
  // Approximate degrees per km at the center latitude
  const centerLat = (bounds.min_lat + bounds.max_lat) / 2;
  const latDegPerKm = 1 / 111; // ~111 km per degree latitude
  const lngDegPerKm = 1 / (111 * Math.cos(toRadians(centerLat)));

  return {
    min_lat: bounds.min_lat - marginKm * latDegPerKm,
    max_lat: bounds.max_lat + marginKm * latDegPerKm,
    min_lng: bounds.min_lng - marginKm * lngDegPerKm,
    max_lng: bounds.max_lng + marginKm * lngDegPerKm,
  };
}

/**
 * Check if a point is within bounds
 */
export function isPointInBounds(point: GeoPoint, bounds: GeoBounds): boolean {
  const [lng, lat] = point.coordinates;
  return (
    lat >= bounds.min_lat &&
    lat <= bounds.max_lat &&
    lng >= bounds.min_lng &&
    lng <= bounds.max_lng
  );
}

/**
 * Get center of bounds
 */
export function getBoundsCenter(bounds: GeoBounds): GeoPoint {
  return createPoint(
    (bounds.min_lat + bounds.max_lat) / 2,
    (bounds.min_lng + bounds.max_lng) / 2
  );
}

// ==================== GEOFENCING ====================

/**
 * Check if a point is within a circular geofence
 */
export function isWithinRadius(
  point: GeoPoint,
  center: GeoPoint,
  radiusKm: number
): boolean {
  return distanceBetweenPoints(point, center) <= radiusKm;
}

/**
 * Check if a location is within a circular geofence
 */
export function isLocationWithinRadius(
  location: Location,
  center: GeoPoint,
  radiusKm: number
): boolean {
  return distanceToPoint(location, center) <= radiusKm;
}

/**
 * Check if a point is inside a polygon using ray casting algorithm
 */
export function isPointInPolygon(point: GeoPoint, polygon: GeoPolygon): boolean {
  const [x, y] = point.coordinates;

  // Only check the outer ring (first ring)
  const ring = polygon.coordinates[0];
  if (!ring || ring.length < 3) return false;

  let inside = false;

  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]!;
    const [xj, yj] = ring[j]!;

    if (
      yi > y !== yj > y &&
      x < ((xj - xi) * (y - yi)) / (yj - yi) + xi
    ) {
      inside = !inside;
    }
  }

  return inside;
}

// ==================== BEARING & HEADING ====================

/**
 * Calculate bearing from point A to point B
 * @returns Bearing in degrees (0-360)
 */
export function calculateBearing(
  from: GeoPoint,
  to: GeoPoint
): number {
  const [lng1, lat1] = from.coordinates;
  const [lng2, lat2] = to.coordinates;

  const dLng = toRadians(lng2 - lng1);
  const lat1Rad = toRadians(lat1);
  const lat2Rad = toRadians(lat2);

  const x = Math.sin(dLng) * Math.cos(lat2Rad);
  const y =
    Math.cos(lat1Rad) * Math.sin(lat2Rad) -
    Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(dLng);

  let bearing = toDegrees(Math.atan2(x, y));
  return (bearing + 360) % 360;
}

/**
 * Get cardinal direction from bearing
 */
export function bearingToDirection(bearing: number): string {
  const directions = [
    'N', 'NNE', 'NE', 'ENE',
    'E', 'ESE', 'SE', 'SSE',
    'S', 'SSW', 'SW', 'WSW',
    'W', 'WNW', 'NW', 'NNW',
  ];
  const index = Math.round(bearing / 22.5) % 16;
  return directions[index] ?? 'N';
}

/**
 * Calculate destination point given start, bearing and distance
 */
export function calculateDestination(
  start: GeoPoint,
  bearingDeg: number,
  distanceKm: number
): GeoPoint {
  const [lng1, lat1] = start.coordinates;
  const lat1Rad = toRadians(lat1);
  const lng1Rad = toRadians(lng1);
  const bearingRad = toRadians(bearingDeg);
  const angularDistance = distanceKm / EARTH_RADIUS_KM;

  const lat2Rad = Math.asin(
    Math.sin(lat1Rad) * Math.cos(angularDistance) +
    Math.cos(lat1Rad) * Math.sin(angularDistance) * Math.cos(bearingRad)
  );

  const lng2Rad =
    lng1Rad +
    Math.atan2(
      Math.sin(bearingRad) * Math.sin(angularDistance) * Math.cos(lat1Rad),
      Math.cos(angularDistance) - Math.sin(lat1Rad) * Math.sin(lat2Rad)
    );

  return createPoint(toDegrees(lat2Rad), toDegrees(lng2Rad));
}

// ==================== ROUTE OPERATIONS ====================

/**
 * Find the closest point on a route to a given point
 */
export function findClosestPointOnRoute(
  point: GeoPoint,
  route: GeoLineString
): { point: GeoPoint; distance: number; segmentIndex: number } {
  let closestPoint = route.coordinates[0]!;
  let closestDistance = Infinity;
  let closestSegment = 0;

  for (let i = 0; i < route.coordinates.length - 1; i++) {
    const segmentStart = route.coordinates[i]!;
    const segmentEnd = route.coordinates[i + 1]!;

    const closest = closestPointOnSegment(
      point.coordinates,
      segmentStart,
      segmentEnd
    );

    const distance = calculateDistance(
      point.coordinates[1],
      point.coordinates[0],
      closest[1],
      closest[0]
    );

    if (distance < closestDistance) {
      closestDistance = distance;
      closestPoint = closest;
      closestSegment = i;
    }
  }

  return {
    point: { type: 'Point', coordinates: closestPoint },
    distance: closestDistance,
    segmentIndex: closestSegment,
  };
}

/**
 * Calculate progress along a route (0-1)
 */
export function calculateRouteProgress(
  currentLocation: GeoPoint,
  route: GeoLineString
): number {
  const closest = findClosestPointOnRoute(currentLocation, route);

  // Calculate distance from start to closest point
  let distanceToClosest = 0;
  for (let i = 0; i < closest.segmentIndex; i++) {
    const [lng1, lat1] = route.coordinates[i]!;
    const [lng2, lat2] = route.coordinates[i + 1]!;
    distanceToClosest += calculateDistance(lat1, lng1, lat2, lng2);
  }

  // Add distance within the current segment
  const segmentStart = route.coordinates[closest.segmentIndex]!;
  distanceToClosest += calculateDistance(
    segmentStart[1],
    segmentStart[0],
    closest.point.coordinates[1],
    closest.point.coordinates[0]
  );

  const totalDistance = calculateRouteLength(route);
  return totalDistance > 0 ? distanceToClosest / totalDistance : 0;
}

// ==================== HELPER FUNCTIONS ====================

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

function toDegrees(radians: number): number {
  return (radians * 180) / Math.PI;
}

/**
 * Find closest point on a line segment to a given point
 */
function closestPointOnSegment(
  point: [number, number],
  segmentStart: [number, number],
  segmentEnd: [number, number]
): [number, number] {
  const [px, py] = point;
  const [ax, ay] = segmentStart;
  const [bx, by] = segmentEnd;

  const dx = bx - ax;
  const dy = by - ay;
  const lengthSquared = dx * dx + dy * dy;

  if (lengthSquared === 0) {
    return segmentStart;
  }

  let t = ((px - ax) * dx + (py - ay) * dy) / lengthSquared;
  t = Math.max(0, Math.min(1, t));

  return [ax + t * dx, ay + t * dy];
}

// ==================== FORMATTING ====================

/**
 * Format distance for display
 */
export function formatDistance(distanceKm: number): string {
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)}m`;
  }
  return `${distanceKm.toFixed(1)}km`;
}

/**
 * Format coordinates for display
 */
export function formatCoordinates(point: GeoPoint, precision: number = 6): string {
  const [lng, lat] = point.coordinates;
  return `${lat.toFixed(precision)}, ${lng.toFixed(precision)}`;
}

/**
 * Round coordinates for privacy (to ~100m precision)
 */
export function roundForPrivacy(point: GeoPoint): GeoPoint {
  return {
    type: 'Point',
    coordinates: [
      Math.round(point.coordinates[0] * 1000) / 1000,
      Math.round(point.coordinates[1] * 1000) / 1000,
    ],
  };
}
