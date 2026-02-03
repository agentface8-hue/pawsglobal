// ============================================
// PawsGlobal - Location Context
// ============================================

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import * as Location from 'expo-location';
import { GeoPoint } from '@pawsglobal/types';
import { createPoint } from '@pawsglobal/geo-utils';

interface LocationContextValue {
  location: Location.LocationObject | null;
  geoPoint: GeoPoint | null;
  isLoading: boolean;
  error: string | null;
  permissionStatus: Location.PermissionStatus | null;
  requestPermission: () => Promise<boolean>;
  refreshLocation: () => Promise<void>;
  startWatching: () => Promise<void>;
  stopWatching: () => void;
  isWatching: boolean;
}

const LocationContext = createContext<LocationContextValue | null>(null);

export function LocationProvider({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [permissionStatus, setPermissionStatus] =
    useState<Location.PermissionStatus | null>(null);
  const [watchSubscription, setWatchSubscription] =
    useState<Location.LocationSubscription | null>(null);

  // Convert to GeoPoint for easy use
  const geoPoint: GeoPoint | null = location
    ? createPoint(location.coords.latitude, location.coords.longitude)
    : null;

  // Check and get initial location on mount
  useEffect(() => {
    const init = async () => {
      try {
        // Check current permission status
        const { status } = await Location.getForegroundPermissionsAsync();
        setPermissionStatus(status);

        if (status === Location.PermissionStatus.GRANTED) {
          // Get initial location
          const location = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });
          setLocation(location);
        }
      } catch (e: any) {
        setError(e.message || 'Failed to get location');
      } finally {
        setIsLoading(false);
      }
    };

    init();

    // Cleanup watch on unmount
    return () => {
      if (watchSubscription) {
        watchSubscription.remove();
      }
    };
  }, []);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    try {
      setError(null);

      // Request foreground permission first
      const { status } = await Location.requestForegroundPermissionsAsync();
      setPermissionStatus(status);

      if (status !== Location.PermissionStatus.GRANTED) {
        setError('Location permission denied');
        return false;
      }

      // Get initial location after permission granted
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setLocation(location);

      return true;
    } catch (e: any) {
      setError(e.message || 'Failed to request permission');
      return false;
    }
  }, []);

  const refreshLocation = useCallback(async () => {
    if (permissionStatus !== Location.PermissionStatus.GRANTED) {
      const granted = await requestPermission();
      if (!granted) return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      setLocation(location);
    } catch (e: any) {
      setError(e.message || 'Failed to refresh location');
    } finally {
      setIsLoading(false);
    }
  }, [permissionStatus, requestPermission]);

  const startWatching = useCallback(async () => {
    if (watchSubscription) {
      return; // Already watching
    }

    if (permissionStatus !== Location.PermissionStatus.GRANTED) {
      const granted = await requestPermission();
      if (!granted) return;
    }

    try {
      const subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 5000, // Update every 5 seconds
          distanceInterval: 10, // Or every 10 meters
        },
        (location) => {
          setLocation(location);
        }
      );
      setWatchSubscription(subscription);
    } catch (e: any) {
      setError(e.message || 'Failed to start location watching');
    }
  }, [permissionStatus, requestPermission, watchSubscription]);

  const stopWatching = useCallback(() => {
    if (watchSubscription) {
      watchSubscription.remove();
      setWatchSubscription(null);
    }
  }, [watchSubscription]);

  return (
    <LocationContext.Provider
      value={{
        location,
        geoPoint,
        isLoading,
        error,
        permissionStatus,
        requestPermission,
        refreshLocation,
        startWatching,
        stopWatching,
        isWatching: !!watchSubscription,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocation() {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
}

export default LocationContext;
