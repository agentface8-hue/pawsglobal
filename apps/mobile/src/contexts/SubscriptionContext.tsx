// ============================================
// PawsGlobal - Subscription Context (RevenueCat)
// ============================================

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import Purchases, {
  CustomerInfo,
  PurchasesOffering,
  PurchasesPackage,
  LOG_LEVEL,
} from 'react-native-purchases';
import { Platform } from 'react-native';
import { SUBSCRIPTION_FEATURES, SubscriptionTier } from '@pawsglobal/types';
import { useAuth } from './AuthContext';
import { supabase } from '@/services/supabase';

interface SubscriptionContextValue {
  tier: SubscriptionTier;
  customerInfo: CustomerInfo | null;
  offerings: PurchasesOffering | null;
  isLoading: boolean;
  isPremium: boolean;
  isProfessional: boolean;
  features: typeof SUBSCRIPTION_FEATURES[SubscriptionTier];
  purchasePackage: (pkg: PurchasesPackage) => Promise<void>;
  restorePurchases: () => Promise<void>;
  refreshSubscription: () => Promise<void>;
  checkFeature: (feature: keyof typeof SUBSCRIPTION_FEATURES['free']) => boolean;
}

const SubscriptionContext = createContext<SubscriptionContextValue | null>(null);

// RevenueCat API keys - these should be in env vars
const REVENUECAT_IOS_KEY = process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY || '';
const REVENUECAT_ANDROID_KEY = process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY || '';

export function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo | null>(null);
  const [offerings, setOfferings] = useState<PurchasesOffering | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize RevenueCat
  useEffect(() => {
    const initPurchases = async () => {
      try {
        if (Platform.OS === 'web') {
          return;
        }

        Purchases.setLogLevel(LOG_LEVEL.DEBUG);

        const apiKey = Platform.OS === 'ios' ? REVENUECAT_IOS_KEY : REVENUECAT_ANDROID_KEY;

        if (!apiKey) {
          console.warn('RevenueCat API key not configured');
          setIsLoading(false);
          return;
        }

        await Purchases.configure({
          apiKey,
          appUserID: user?.id,
        });

        // Fetch customer info
        const info = await Purchases.getCustomerInfo();
        setCustomerInfo(info);

        // Fetch offerings
        const offerings = await Purchases.getOfferings();
        if (offerings.current) {
          setOfferings(offerings.current);
        }
      } catch (error) {
        console.error('Error initializing RevenueCat:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (user) {
      initPurchases();
    } else {
      setIsLoading(false);
    }
  }, [user]);

  // Listen for customer info updates
  useEffect(() => {
    Purchases.addCustomerInfoUpdateListener((info) => {
      setCustomerInfo(info);
      // Sync with Supabase
      syncSubscriptionToSupabase(info);
    });

    return () => {
      // Cleanup for modern RevenueCat might be different or not needed for global listener
    };
  }, []);

  // Determine subscription tier from customer info
  const tier: SubscriptionTier = (() => {
    if (!customerInfo) return 'free';
    if (customerInfo.entitlements.active['professional']) return 'professional';
    if (customerInfo.entitlements.active['premium']) return 'premium';
    return 'free';
  })();

  const isPremium = tier === 'premium' || tier === 'professional';
  const isProfessional = tier === 'professional';
  const features = SUBSCRIPTION_FEATURES[tier];

  // Sync subscription status to Supabase
  const syncSubscriptionToSupabase = async (info: CustomerInfo) => {
    if (!user) return;

    try {
      const tier: SubscriptionTier = (() => {
        if (info.entitlements.active['professional']) return 'professional';
        if (info.entitlements.active['premium']) return 'premium';
        return 'free';
      })();

      const expiresAt =
        info.entitlements.active['professional']?.expirationDate ||
        info.entitlements.active['premium']?.expirationDate ||
        null;

      await supabase.from('users').update({
        subscription_tier: tier,
        subscription_expires_at: expiresAt,
        revenuecat_id: info.originalAppUserId,
      }).eq('id', user.id);
    } catch (error) {
      console.error('Error syncing subscription to Supabase:', error);
    }
  };

  const purchasePackage = useCallback(async (pkg: PurchasesPackage) => {
    try {
      setIsLoading(true);
      const { customerInfo } = await Purchases.purchasePackage(pkg);
      setCustomerInfo(customerInfo);
    } catch (error: any) {
      if (!error.userCancelled) {
        throw error;
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  const restorePurchases = useCallback(async () => {
    try {
      setIsLoading(true);
      const info = await Purchases.restorePurchases();
      setCustomerInfo(info);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const checkFeature = useCallback(
    (feature: keyof typeof SUBSCRIPTION_FEATURES['free']): boolean => {
      const value = features[feature];
      if (typeof value === 'boolean') return value;
      if (typeof value === 'number') return value > 0;
      return false;
    },
    [features]
  );

  const refreshSubscription = useCallback(async () => {
    try {
      setIsLoading(true);
      const info = await Purchases.getCustomerInfo();
      setCustomerInfo(info);
      if (info) await syncSubscriptionToSupabase(info);
    } catch (e) {
      console.error('Error refreshing subscription:', e);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  return (
    <SubscriptionContext.Provider
      value={{
        tier,
        customerInfo,
        offerings,
        isLoading,
        isPremium,
        isProfessional,
        features,
        purchasePackage,
        restorePurchases,
        refreshSubscription,
        checkFeature,
      }}
    >
      {children}
    </SubscriptionContext.Provider>
  );
}

export function useSubscription() {
  const context = useContext(SubscriptionContext);
  if (!context) {
    throw new Error('useSubscription must be used within a SubscriptionProvider');
  }
  return context;
}

// Premium feature gate component
interface PremiumGateProps {
  children: React.ReactNode;
  feature?: keyof typeof SUBSCRIPTION_FEATURES['free'];
  fallback?: React.ReactNode;
}

export function PremiumGate({ children, feature, fallback }: PremiumGateProps) {
  const { isPremium, checkFeature } = useSubscription();

  if (feature) {
    if (!checkFeature(feature)) {
      return <>{fallback}</>;
    }
  } else if (!isPremium) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

export default SubscriptionContext;
