// src/screens/HomeScreen.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RouteProp, useFocusEffect, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import AlarmService from '../services/AlarmService';
import SubscriptionService from '../services/SubscriptionService';
import { Alarm, SubscriptionTier } from '../types';
import { COLORS, SPACING } from '../utils/theme';
import ChessClock from '../components/ChessClock';
import AlarmPreview from '../components/AlarmPreview';
import Button from '../components/Button';

// Navigation Types

type RootStackParamList = {
  Home: { refresh?: boolean }; 
  AlarmSettings: { alarm?: Alarm };
  Settings: undefined;
  Subscription: undefined;
};

type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Home'>;

interface HomeScreenProps {
  navigation: HomeScreenNavigationProp;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const [alarms, setAlarms] = useState<Alarm[]>([]);
  const [subscriptionTier, setSubscriptionTier] = useState<SubscriptionTier>(SubscriptionTier.FREE);
  const route = useRoute<RouteProp<RootStackParamList, 'Home'>>();

  useEffect(() => {
    if (route.params?.refresh) {
      loadAlarms();
      navigation.setParams({ refresh: false });
    }
  }, [route.params?.refresh]);

  
  useFocusEffect(
    React.useCallback(() => {
      loadAlarms();
      const checkSubscription = async () => {
        await SubscriptionService.initialize();
        setSubscriptionTier(SubscriptionService.getCurrentTier());
      };
      checkSubscription();
    }, [])
  );

  const loadAlarms = async () => {
    const loadedAlarms = await AlarmService.getAlarms();
    setAlarms(loadedAlarms);
  };


  
  const handleAddAlarm = () => {
    if (alarms.length >= SubscriptionService.getMaxAlarms() && SubscriptionService.getMaxAlarms() > 0) {
      navigation.navigate('Subscription');
    } else {
      navigation.navigate({ name: 'AlarmSettings', params: {} });
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.navigate('Settings')}>
          <Ionicons name="settings-outline" size={30} color={COLORS.GOLD_YELLOW} />
        </TouchableOpacity>
        <View style={styles.logoContainer}>
          <Image source={require('../../assets/images/logo.png')} style={styles.logo} resizeMode="contain" />
          <Text style={styles.title}>ChessWake</Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('Subscription')}>
          <Ionicons name="star" size={30} color={COLORS.GOLD_YELLOW} />
        </TouchableOpacity>
      </View>

      <View style={styles.clockContainer}>
        <ChessClock />
      </View>

      <Text style={styles.alarmPreviewLabel}>Your Alarms</Text>
      <AlarmPreview alarms={alarms} onPressAlarm={(alarm) => navigation.navigate('AlarmSettings', { alarm })} />

      <View style={styles.footer}>
        <Button title="Add Alarm" onPress={handleAddAlarm} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.DEEP_CHARCOAL,
    paddingTop: 60,
    paddingHorizontal: SPACING.L,
    paddingBottom: SPACING.XXL,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.L,
  },
  logoContainer: {
    alignItems: 'center',
    marginTop: 24
  },
  logo: {
    height: 48,
    width: 48,
  },
  title: {
    fontSize: 24,
    fontFamily: 'PlayfairDisplay_700Bold',
    color: COLORS.GOLD_YELLOW,
    marginTop: -10,
  },
  clockContainer: {
    alignItems: 'center',
    marginTop: -56,
    marginBottom: SPACING.L,
  },
  alarmPreviewLabel: {
    color: COLORS.BRIGHT_WHITE,
    fontSize: 18,
    marginBottom: SPACING.S,
  },
  alarmList: {
    paddingBottom: SPACING.L,
  },
  footer: {
    marginTop: 'auto',
    paddingBottom: SPACING.XL,
  },
});

export default HomeScreen;
