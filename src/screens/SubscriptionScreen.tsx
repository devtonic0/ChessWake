// src/screens/SubscriptionScreen.tsx
import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Animated,
  Image,
  SafeAreaView,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import Button from '../components/Button';
import SubscriptionService from '../services/SubscriptionService';
import { SubscriptionTier } from '../types';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../utils/theme';
import { useFonts, PlayfairDisplay_700Bold } from '@expo-google-fonts/playfair-display';
import AppLoading from 'expo-app-loading';

type RootStackParamList = {
  Home: undefined;
  Subscription: undefined;
};

type SubscriptionScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Subscription'>;

interface SubscriptionScreenProps {
  navigation: SubscriptionScreenNavigationProp;
}

const SubscriptionScreen: React.FC<SubscriptionScreenProps> = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [currentTier, setCurrentTier] = useState<SubscriptionTier>(SubscriptionTier.FREE);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [processing, setProcessing] = useState(false);

  const freeAnim = useRef(new Animated.Value(0)).current;
  const premiumAnim = useRef(new Animated.Value(0)).current;

  const [fontsLoaded] = useFonts({ PlayfairDisplay_700Bold });

  useEffect(() => {
    const checkSubscription = async () => {
      try {
        await SubscriptionService.initialize();
        setCurrentTier(SubscriptionService.getCurrentTier());
        setLoading(false);
        animateCards();
      } catch (error) {
        console.error('Failed to initialize subscription service:', error);
        setLoading(false);
      }
    };
    checkSubscription();
  }, []);

  const animateCards = () => {
    Animated.stagger(150, [
      Animated.spring(freeAnim, { toValue: 1, useNativeDriver: true }),
      Animated.spring(premiumAnim, { toValue: 1, useNativeDriver: true }),
    ]).start();
  };

  const handleSubscribe = async () => {
    if (currentTier === SubscriptionTier.PREMIUM) return;

    setProcessing(true);
    try {
      const success = await SubscriptionService.purchaseSubscription(billingCycle === 'yearly');
      if (success) {
        setCurrentTier(SubscriptionService.getCurrentTier());
        Alert.alert('Subscription Successful', 'You are now a ChessWake Premium member!', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        Alert.alert('Subscription Failed', 'Please try again later.');
      }
    } catch (error) {
      console.error('Purchase error:', error);
      Alert.alert('Subscription Error', 'Please try again later.');
    } finally {
      setProcessing(false);
    }
  };

  const handleRestorePurchases = async () => {
    setProcessing(true);
    try {
      const success = await SubscriptionService.restorePurchases();
      if (success) {
        setCurrentTier(SubscriptionService.getCurrentTier());
        Alert.alert('Restored', 'Your subscription has been restored.');
      } else {
        Alert.alert('Restore Failed', 'No previous purchases found.');
      }
    } catch (error) {
      console.error('Restore error:', error);
      Alert.alert('Restore Error', 'Please try again later.');
    } finally {
      setProcessing(false);
    }
  };

  const renderFeatureRow = (feature: string, isPremium: boolean) => (
    <View style={styles.featureRow} key={feature}>
      <Text style={styles.featureText}>{feature}</Text>
      <Ionicons
        name={isPremium ? 'checkmark-circle' : 'close-circle'}
        size={24}
        color={isPremium ? COLORS.GOLD_YELLOW : COLORS.SOFT_GRAY}
      />
    </View>
  );

  if (loading || !fontsLoaded) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.GOLD_YELLOW} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.contentContainer}>
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={COLORS.BRIGHT_WHITE} />
          </TouchableOpacity>
        </View>

        <View style={styles.logoContainer}>
          <Image source={require('../../assets/images/logo.png')} style={styles.logo} resizeMode="contain" />
          <Text style={styles.logoTitle}>ChessWake Premium</Text>
        </View>

        <View style={styles.billingToggle}>
          <TouchableOpacity
            style={[styles.billingOption, billingCycle === 'monthly' && styles.activeBillingOption]}
            onPress={() => setBillingCycle('monthly')}
          >
            <Text style={[styles.billingText, billingCycle === 'monthly' && styles.activeBillingText]}>Monthly</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.billingOption, billingCycle === 'yearly' && styles.activeBillingOption]}
            onPress={() => setBillingCycle('yearly')}
          >
            <Text style={[styles.billingText, billingCycle === 'yearly' && styles.activeBillingText]}>Yearly (20% Off)</Text>
          </TouchableOpacity>
        </View>

<View style={styles.pricingContainer}>
  <Animated.View style={[styles.planCard, { transform: [{ scale: freeAnim }] }]}>            
    <Text style={styles.planTitle}>Free</Text>
    <Text style={styles.planPrice}>$0</Text>
    <View style={styles.divider} />
    {renderFeatureRow('Mate in 1 & 2 Only', true)}
    {renderFeatureRow('No Snooze', true)}
    {renderFeatureRow('Ad Supported', true)}
    {renderFeatureRow('One-Time Alarms Only', true)}
    {renderFeatureRow('Recurring Alarms', false)}
    {renderFeatureRow('Multiple Alarms', false)}
    {renderFeatureRow('Mate in 3–8', false)}
    {renderFeatureRow('Custom Snooze Duration', false)}
    {renderFeatureRow('Puzzle Type Selection', false)}
    {renderFeatureRow('Puzzle Hints', false)}
    {renderFeatureRow('Ad-Free Experience', false)}
  </Animated.View>

  <Animated.View style={[styles.planCard, styles.premiumCard, { transform: [{ scale: premiumAnim }] }]}>
    <View style={styles.premiumBadge}>
      <Text style={styles.premiumBadgeText}>PREMIUM</Text>
    </View>
    <Text style={[styles.planTitle, styles.premiumTitle]}>Premium</Text>
    <Text style={styles.planPrice}>
      ${billingCycle === 'monthly' ? '4.99' : '49.99'}
      <Text style={styles.billingPeriod}>/{billingCycle === 'monthly' ? 'month' : 'year'}</Text>
    </Text>
    <View style={styles.divider} />
    {renderFeatureRow('Mate in 1 & 2 Only', true)}
    {renderFeatureRow('No Snooze', true)}
    {renderFeatureRow('Ad Supported', true)}
    {renderFeatureRow('One-Time Alarms Only', true)}
    {renderFeatureRow('Recurring Alarms', true)}
    {renderFeatureRow('Multiple Alarms', true)}
    {renderFeatureRow('Mate in 3–8', true)}
    {renderFeatureRow('Custom Snooze Duration', true)}
    {renderFeatureRow('Puzzle Type Selection', true)}
    {renderFeatureRow('Puzzle Hints', true)}
    {renderFeatureRow('Ad-Free Experience', true)}
  </Animated.View>
</View>

        <Button
          title={
            currentTier === SubscriptionTier.PREMIUM
              ? 'You are a Premium Member'
              : `Subscribe for $${billingCycle === 'monthly' ? '4.99/month' : '49.99/year'}`
          }
          onPress={handleSubscribe}
          disabled={currentTier === SubscriptionTier.PREMIUM || processing}
          loading={processing}
          style={styles.subscribeButton}
        />

        <TouchableOpacity style={styles.restoreButton} onPress={handleRestorePurchases} disabled={processing}>
          <Text style={styles.restoreText}>Restore Purchases</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.DEEP_CHARCOAL,
  },
  contentContainer: {
    padding: SPACING.L,
    paddingBottom: SPACING.XL,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.M,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginTop: -24,
  },
  logo: {
    height: 80,
    width: 80,
  },
  logoTitle: {
    fontSize: FONT_SIZES.HEADING,
    fontFamily: 'PlayfairDisplay_700Bold',
    color: COLORS.GOLD_YELLOW,
    marginTop: -10,
    paddingBottom: 24
  },
  billingToggle: {
    flexDirection: 'row',
    backgroundColor: '#2A2A2C',
    borderRadius: BORDER_RADIUS.M,
    marginBottom: SPACING.L,
    padding: SPACING.XS,
  },
  billingOption: {
    flex: 1,
    alignItems: 'center',
    padding: SPACING.M,
    borderRadius: BORDER_RADIUS.S,
  },
  activeBillingOption: {
    backgroundColor: COLORS.DEEP_CHARCOAL,
  },
  billingText: {
    color: COLORS.SOFT_GRAY,
    fontSize: FONT_SIZES.SMALL,
  },
  activeBillingText: {
    color: COLORS.BRIGHT_WHITE,
    fontWeight: 'bold',
  },
  pricingContainer: {
    marginBottom: SPACING.L,
  },
  planCard: {
    backgroundColor: '#2A2A2C',
    borderRadius: BORDER_RADIUS.M,
    padding: SPACING.L,
    marginBottom: SPACING.L,
  },
  premiumCard: {
    borderWidth: 2,
    borderColor: COLORS.GOLD_YELLOW,
    position: 'relative',
  },
  premiumBadge: {
    position: 'absolute',
    top: -12,
    right: SPACING.L,
    backgroundColor: COLORS.GOLD_YELLOW,
    paddingHorizontal: SPACING.M,
    paddingVertical: SPACING.XS,
    borderRadius: BORDER_RADIUS.M,
  },
  premiumBadgeText: {
    color: COLORS.DEEP_CHARCOAL,
    fontWeight: 'bold',
    fontSize: FONT_SIZES.SMALL,
  },
  planTitle: {
    fontSize: FONT_SIZES.SUBHEADING,
    fontWeight: 'bold',
    color: COLORS.BRIGHT_WHITE,
  },
  premiumTitle: {
    color: COLORS.GOLD_YELLOW,
  },
  planPrice: {
    fontSize: FONT_SIZES.LARGE_HEADING,
    fontWeight: 'bold',
    color: COLORS.BRIGHT_WHITE,
    marginTop: SPACING.S,
  },
  billingPeriod: {
    fontSize: FONT_SIZES.BODY,
    fontWeight: 'normal',
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.SOFT_GRAY,
    opacity: 0.3,
    marginVertical: SPACING.M,
  },
  featureRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.S,
  },
  featureText: {
    fontSize: FONT_SIZES.BODY,
    color: COLORS.BRIGHT_WHITE,
  },
  subscribeButton: {
    marginBottom: SPACING.M,
  },
  restoreButton: {
    alignItems: 'center',
    padding: SPACING.M,
  },
  restoreText: {
    color: COLORS.GOLD_YELLOW,
    fontSize: FONT_SIZES.BODY,
  },
});

export default SubscriptionScreen;
