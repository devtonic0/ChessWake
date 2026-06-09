
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
const InAppPurchases = {
  connectAsync: async () => {},
  getProductsAsync: async (p0: string[]) => ({ responseCode: 0, results: [] }),
  setPurchaseListener: (p0: ({ responseCode, results, errorCode }: { responseCode: any; results: any; errorCode: any; }) => void) => {},
  purchaseItemAsync: async (sku: string) => ({ responseCode: 0 }),
  finishTransactionAsync: async (purchase: any, _p0: any) => {},
  getPendingItemsAsync: async () => ({ responseCode: 0, results: [] }),
  IAPResponseCode: { OK: 0 }
};

import { SubscriptionTier, SubscriptionPlan, SubscriptionFeatures } from '../types';
import { COLORS } from '../utils/theme';

// Define theme arrays
const FREE_THEMES = ['classic'];
const PREMIUM_THEMES = ['classic', 'wood', 'marble', 'neon', 'minimalist'];

// Define the subscription plans
const SUBSCRIPTION_PLANS: Record<SubscriptionTier, SubscriptionPlan> = {
  [SubscriptionTier.FREE]: {
    tier: SubscriptionTier.FREE,
    name: 'Free',
    price: {
      monthly: 0,
      yearly: 0
    },
    features: {
      maxAlarms: 1,
      recurringAlarms: false,
      adFree: false,
      customSounds: false,
      chessThemes: FREE_THEMES,
      maxChessDifficulty: 10,
      statsTracking: false,
      puzzleMode: false,
      adjustableSettings: false
    },
    color: COLORS.SOFT_GRAY
  },
  [SubscriptionTier.PREMIUM]: {
    tier: SubscriptionTier.PREMIUM,
    name: 'Premium',
    price: {
      monthly: 4.99,
      yearly: 49.99
    },
    features: {
      maxAlarms: -1, // Unlimited
      recurringAlarms: true,
      adFree: true,
      customSounds: true,
      chessThemes: PREMIUM_THEMES,
      maxChessDifficulty: 20,
      statsTracking: true,
      puzzleMode: true,
      adjustableSettings: true
    },
    color: COLORS.GOLD_YELLOW
  }
};

// Product IDs for in-app purchases
const SUBSCRIPTION_SKUS = {
  PREMIUM_MONTHLY: 'chess_wake_premium_monthly',
  PREMIUM_YEARLY: 'chess_wake_premium_yearly'
};

class SubscriptionService {
  private currentTier: SubscriptionTier = SubscriptionTier.FREE;
  private isInitialized: boolean = false;

  async initialize(): Promise<void> {
    try {
      // Load saved subscription data
      const subscriptionData = await AsyncStorage.getItem('user_subscription');
      if (subscriptionData) {
        const parsedData = JSON.parse(subscriptionData);
        this.currentTier = parsedData.tier || SubscriptionTier.FREE;
      }

      // Initialize IAP if on a mobile device
      if (Platform.OS !== 'web') {
        await InAppPurchases.connectAsync();
        
        // Set up subscription products
        await InAppPurchases.getProductsAsync([
          SUBSCRIPTION_SKUS.PREMIUM_MONTHLY,
          SUBSCRIPTION_SKUS.PREMIUM_YEARLY
        ]);
        
        // Set up purchase listener
        InAppPurchases.setPurchaseListener(({ responseCode, results, errorCode }) => {
          if (responseCode === InAppPurchases.IAPResponseCode.OK) {
            results?.forEach((purchase: any) => {
              if (!purchase.acknowledged) {
                this.handlePurchase(purchase);
                
                // Acknowledge the purchase
                InAppPurchases.finishTransactionAsync(purchase, true);
              }
            });
          }
        });
      }
      
      this.isInitialized = true;
    } catch (error) {
      console.error('Failed to initialize subscription service:', error);
    }
  }

  private async handlePurchase(purchase: any): Promise<void> {
    try {
      let tier = SubscriptionTier.FREE;
      
      // Determine the purchased tier
      if (purchase.productId === SUBSCRIPTION_SKUS.PREMIUM_MONTHLY || 
          purchase.productId === SUBSCRIPTION_SKUS.PREMIUM_YEARLY) {
        tier = SubscriptionTier.PREMIUM;
      }
      
      // Save the subscription data
      const subscriptionData = {
        tier,
        purchaseDate: new Date().toISOString(),
        expiryDate: '', // Calculate based on purchase receipt
        productId: purchase.productId,
        isActive: true
      };
      
      await AsyncStorage.setItem('user_subscription', JSON.stringify(subscriptionData));
      this.currentTier = tier;
    } catch (error) {
      console.error('Failed to handle purchase:', error);
    }
  }

  getCurrentTier(): SubscriptionTier {
    return this.currentTier;
  }

  getSubscriptionPlan(tier: SubscriptionTier = this.currentTier): SubscriptionPlan {
    return SUBSCRIPTION_PLANS[tier];
  }

  isFeatureAvailable(feature: keyof SubscriptionFeatures): boolean {
    const currentPlan = this.getSubscriptionPlan();
    
    if (feature === 'maxAlarms') {
      return currentPlan.features.maxAlarms > 0;
    }
    
    return !!currentPlan.features[feature];
  }

  getMaxAlarms(): number {
    const currentPlan = this.getSubscriptionPlan();
    return currentPlan.features.maxAlarms;
  }

  async purchaseSubscription(isYearly: boolean = false): Promise<boolean> {
    if (!this.isInitialized || Platform.OS === 'web') {
      console.error('Subscription service not initialized or running on web');
      return false;
    }
    
    try {
      const sku = isYearly ? SUBSCRIPTION_SKUS.PREMIUM_YEARLY : SUBSCRIPTION_SKUS.PREMIUM_MONTHLY;
      
      // Initiate the purchase
      await InAppPurchases.purchaseItemAsync(sku);
      return true; // success assumed; real result handled by listener      
    } catch (error) {
      console.error('Failed to purchase subscription:', error);
      return false;
    }
  }

  async restorePurchases(): Promise<boolean> {
    if (!this.isInitialized || Platform.OS === 'web') {
      console.error('Subscription service not initialized or running on web');
      return false;
    }
    
    try {
      //@ts-ignore
      const { responseCode, results } = await InAppPurchases.getPurchaseHistoryAsync();

      
      if (responseCode === InAppPurchases.IAPResponseCode.OK && results) {
        for (const purchase of results) {
          if (!purchase.acknowledged) {
            this.handlePurchase(purchase);
            await InAppPurchases.finishTransactionAsync(purchase, true);
          }
        }
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Failed to restore purchases:', error);
      return false;
    }
  }

  shouldShowAds(): boolean {
    return this.currentTier === SubscriptionTier.FREE;
  }

  async dispose(): Promise<void> {
    if (this.isInitialized && Platform.OS !== 'web') {
      //@ts-ignore
      await InAppPurchases.disconnectAsync();
    }
  }
}

export default new SubscriptionService();