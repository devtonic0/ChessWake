// src/screens/SettingsScreen.tsx

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Image
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import Button from '../components/Button';
import SubscriptionService from '../services/SubscriptionService';
import EloService from '../services/EloService';
import AlarmService from '../services/AlarmService';
import { UserStats, SubscriptionTier } from '../types';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../utils/theme';
import { useFonts, PlayfairDisplay_700Bold } from '@expo-google-fonts/playfair-display';

type RootStackParamList = {
  Home: undefined;
  Settings: undefined;
  Subscription: undefined;
};

type SettingsScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Settings'>;

interface SettingsScreenProps {
  navigation: SettingsScreenNavigationProp;
}

const SettingsScreen: React.FC<SettingsScreenProps> = ({ navigation }) => {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [vibrationEnabled, setVibrationEnabled] = useState(true);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [subscriptionTier, setSubscriptionTier] = useState<SubscriptionTier>(SubscriptionTier.FREE);
  const [fontsLoaded] = useFonts({ PlayfairDisplay_700Bold });

  useEffect(() => {
    const loadSettings = async () => {
      const stats = await EloService.getUserStats();
      setUserStats(stats);
      await SubscriptionService.initialize();
      setSubscriptionTier(SubscriptionService.getCurrentTier());
    };
    loadSettings();
  }, []);

  const handleSoundToggle = (value: boolean) => {
    setSoundEnabled(value);
  };

  const handleVibrationToggle = (value: boolean) => {
    setVibrationEnabled(value);
  };

  const handleClearAlarms = () => {
    Alert.alert(
      'Clear All Alarms',
      'Are you sure you want to delete all alarms? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const alarms = await AlarmService.getAlarms();
              for (const alarm of alarms) {
                await AlarmService.deleteAlarm(alarm.id);
              }
              Alert.alert('Success', 'All alarms have been deleted.');
            } catch (error) {
              console.error('Failed to clear alarms:', error);
              Alert.alert('Error', 'Failed to delete alarms.');
            }
          },
        },
      ]
    );
  };

  const handleResetElo = () => {
    Alert.alert(
      'Reset Puzzle ELO',
      'Are you sure you want to reset your Puzzle ELO? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            try {
              await EloService.saveUserStats({
                elo: 1000,
                correctMoves: 0,
                incorrectMoves: 0,
                historyElo: [{ date: new Date().toISOString(), elo: 1000 }]
              });
              const stats = await EloService.getUserStats();
              setUserStats(stats);
              Alert.alert('Success', 'Puzzle ELO has been reset to 1000.');
            } catch (error) {
              console.error('Failed to reset Puzzle ELO:', error);
              Alert.alert('Error', 'Failed to reset Puzzle ELO.');
            }
          },
        },
      ]
    );
  };

  if (!fontsLoaded) return null;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.BRIGHT_WHITE} />
        </TouchableOpacity>
      </View>

      <View style={styles.logoContainer}>
        <Image source={require('../../assets/images/logo.png')} style={styles.logo} resizeMode="contain" />
        <Text style={styles.logoTitle}>Settings</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notifications</Text>
        <View style={styles.settingRow}>
          <Text style={styles.settingLabel}>Sound</Text>
          <Switch value={soundEnabled} onValueChange={handleSoundToggle} trackColor={{ false: '#767577', true: COLORS.GOLD_YELLOW }} thumbColor={COLORS.BRIGHT_WHITE} />
        </View>
        <View style={styles.settingRow}>
          <Text style={styles.settingLabel}>Vibration</Text>
          <Switch value={vibrationEnabled} onValueChange={handleVibrationToggle} trackColor={{ false: '#767577', true: COLORS.GOLD_YELLOW }} thumbColor={COLORS.BRIGHT_WHITE} />
        </View>
      </View>

      {userStats && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Puzzle Stats</Text>
          <View style={styles.statsContainer}>
            <View style={styles.statItem}><Text style={styles.statValue}>{userStats.elo}</Text><Text style={styles.statLabel}>Puzzle ELO</Text></View>
            <View style={styles.statItem}><Text style={styles.statValue}>{userStats.correctMoves}</Text><Text style={styles.statLabel}>Correct</Text></View>
            <View style={styles.statItem}><Text style={styles.statValue}>{userStats.incorrectMoves}</Text><Text style={styles.statLabel}>Incorrect</Text></View>
          </View>
          <Button title="Reset Puzzle ELO" onPress={handleResetElo} variant="outline" style={styles.dangerButton} />
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Subscription</Text>
        <View style={styles.subscriptionInfo}>
          <Text style={styles.subscriptionText}>Current Plan: {subscriptionTier === SubscriptionTier.FREE ? 'Free' : 'Premium'}</Text>
          {subscriptionTier === SubscriptionTier.FREE && (
            <Button title="Upgrade to Premium" onPress={() => navigation.navigate('Subscription')} style={styles.upgradeButton} />
          )}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Data</Text>
        <Button title="Clear All Alarms" onPress={handleClearAlarms} variant="outline" style={styles.dangerButton} />
      </View>

      <View style={styles.footer}><Text style={styles.versionText}>ChessWake v1.0.0</Text></View>
    </ScrollView>
  );
};


const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.DEEP_CHARCOAL, paddingTop: 48 },
  contentContainer: { padding: SPACING.L, paddingBottom: SPACING.XL },
  topBar: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.M },
  logoContainer: { alignItems: 'center', marginBottom: SPACING.L, marginTop: -24 },
  logo: { height: 80, width: 80 },
  logoTitle: { fontSize: FONT_SIZES.LARGE_HEADING, fontFamily: 'PlayfairDisplay_700Bold', color: COLORS.GOLD_YELLOW, marginTop: -12 },
  section: { backgroundColor: '#2A2A2C', marginBottom: SPACING.M, padding: SPACING.L, borderRadius: BORDER_RADIUS.M },
  sectionTitle: { fontSize: FONT_SIZES.SUBHEADING, fontWeight: 'bold', color: COLORS.BRIGHT_WHITE, marginBottom: SPACING.M },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: SPACING.S },
  settingLabel: { fontSize: FONT_SIZES.BODY, color: COLORS.BRIGHT_WHITE },
  statsContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: SPACING.L },
  statItem: { alignItems: 'center' },
  statValue: { fontSize: FONT_SIZES.HEADING, fontWeight: 'bold', color: COLORS.GOLD_YELLOW },
  statLabel: { fontSize: FONT_SIZES.LABEL, color: COLORS.SOFT_GRAY, marginTop: SPACING.XS },
  statsRow: { marginBottom: SPACING.M },
  statsText: { fontSize: FONT_SIZES.BODY, color: COLORS.BRIGHT_WHITE },
  subscriptionInfo: { alignItems: 'center' },
  subscriptionText: { fontSize: FONT_SIZES.BODY, color: COLORS.BRIGHT_WHITE, marginBottom: SPACING.M },
  upgradeButton: { width: '100%' },
  dangerButton: { borderColor: COLORS.ERROR_RED },
  footer: { alignItems: 'center', marginTop: SPACING.XL },
  versionText: { fontSize: FONT_SIZES.LABEL, color: COLORS.SOFT_GRAY },
});

export default SettingsScreen;
