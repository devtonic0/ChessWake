// AlarmSettingsScreen.tsx (Puzzle-Only Mode)
import { PlayfairDisplay_700Bold, useFonts } from '@expo-google-fonts/playfair-display';
import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import DateTimePicker from '@react-native-community/datetimepicker';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import Button from '../components/Button';
import AlarmService from '../services/AlarmService';
import SubscriptionService from '../services/SubscriptionService';
import { Alarm, SubscriptionTier } from '../types';
import { RootStackParamList } from '../types/navigation';
import { BORDER_RADIUS, COLORS, FONT_SIZES, SPACING } from '../utils/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'AlarmSettings'>;

const DAYS_OF_WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const CHESS_PUZZLE_DEPTHS = [1, 2, 3, 4, 5, 6, 7, 8];

const AlarmSettingsScreen: React.FC<Props> = ({ navigation, route }) => {
  const editingAlarm = route.params?.alarm;
  const [time, setTime] = useState(new Date());
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [minimumMoves, setMinimumMoves] = useState(1);
  const [isEnabled, setIsEnabled] = useState(true);
  const [subscriptionTier, setSubscriptionTier] = useState<SubscriptionTier>(SubscriptionTier.FREE);
  const [fontsLoaded] = useFonts({ PlayfairDisplay_700Bold });

  useEffect(() => {
    const initServices = async () => {
      await SubscriptionService.initialize();
      setSubscriptionTier(SubscriptionService.getCurrentTier());
    };
    initServices();

    if (editingAlarm) {
      const alarmTime = new Date();
      alarmTime.setHours(editingAlarm.hour);
      alarmTime.setMinutes(editingAlarm.minute);
      setTime(alarmTime);
      setSelectedDays(editingAlarm.days);
      setMinimumMoves(editingAlarm.chessSettings.minimumMoves || 1);
      setIsEnabled(editingAlarm.active);
    } else {
      setSelectedDays(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']);
    }
  }, [editingAlarm]);

  if (!fontsLoaded) return null;

  const handleTimeChange = (event: any, selectedTime?: Date) => {
    setShowTimePicker(Platform.OS === 'ios');
    if (selectedTime) setTime(selectedTime);
  };

  const toggleDay = (day: string) => {
    setSelectedDays(selectedDays.includes(day) ? selectedDays.filter(d => d !== day) : [...selectedDays, day]);
  };

  const handleSave = async () => {
    if (selectedDays.length > 0 && !SubscriptionService.isFeatureAvailable('recurringAlarms')) {
      Alert.alert('Premium Feature', 'Recurring alarms require Premium. Upgrade or make it one-time?', [
        { text: 'Create One-time', onPress: () => setSelectedDays([]) },
        { text: 'Upgrade', onPress: () => navigation.navigate('Subscription') },
        { text: 'Cancel', style: 'cancel' },
      ]);
      return;
    }

    if (minimumMoves > 2 && !SubscriptionService.isFeatureAvailable('puzzleMode')) {
      Alert.alert('Premium Feature', 'Hard puzzles require Premium. Upgrade or choose easier puzzles?', [
        { text: 'Mate in 1', onPress: () => setMinimumMoves(1) },
        { text: 'Upgrade', onPress: () => navigation.navigate('Subscription') },
        { text: 'Cancel', style: 'cancel' },
      ]);
      return;
    }

    const generateId = () => `alarm-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    const alarm: Alarm = {
      id: editingAlarm?.id || generateId(),
      hour: time.getHours(),
      minute: time.getMinutes(),
      days: selectedDays,
      active: isEnabled,
      chessSettings: { mode: 'puzzle', minimumMoves },
    };

    await AlarmService.saveAlarm(alarm);
    navigation.navigate('Home', { refresh: true });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
   
      <View style={styles.logoContainer}>
           <View style={{ paddingHorizontal: SPACING.M, position: 'absolute', left: 2 }}>
  <TouchableOpacity onPress={() => navigation.goBack()}>
    <Ionicons name="arrow-back" size={36} color={COLORS.BRIGHT_WHITE} />
  </TouchableOpacity>
</View>

        <Image source={require('../../assets/images/logo.png')} style={styles.logo} resizeMode="contain" />
        <Text style={styles.logoTitle}>Alarm Settings</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Time</Text>
        <TouchableOpacity onPress={() => setShowTimePicker(true)} style={styles.timePickerButton}>
          <Text style={styles.timeText}>{time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
        </TouchableOpacity>
        {showTimePicker && (
          <DateTimePicker value={time} mode="time" display="default" onChange={handleTimeChange} />
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Repeat</Text>
        <View style={styles.daysContainer}>
          {DAYS_OF_WEEK.map(day => (
            <TouchableOpacity key={day} style={[styles.dayButton, selectedDays.includes(day) && styles.selectedDay]} onPress={() => toggleDay(day)}>
              <Text style={[styles.dayText, selectedDays.includes(day) && styles.selectedDayText]}>{day.slice(0, 3)}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Puzzle Difficulty</Text>
        <ScrollView horizontal contentContainerStyle={{ gap: 8 }}>
          {CHESS_PUZZLE_DEPTHS.map(depth => {
            const disabled = subscriptionTier === SubscriptionTier.FREE && depth > 2;
            return (
              <TouchableOpacity
                key={depth}
                onPress={() => setMinimumMoves(depth)}
                style={[styles.dayButton, minimumMoves === depth && styles.selectedDay, disabled && { opacity: 0.5 }]}
                disabled={disabled}
              >
                <Text style={[styles.dayText, minimumMoves === depth && styles.selectedDayText]}>Mate in {depth}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.section}>
        <View style={styles.settingRow}>
          <Text style={styles.settingLabel}>Enabled</Text>
          <Switch value={isEnabled} onValueChange={setIsEnabled} trackColor={{ false: '#767577', true: COLORS.GOLD_YELLOW }} thumbColor={COLORS.BRIGHT_WHITE} />
        </View>
      </View>

      <View style={styles.buttonContainer}>
        <Button title={editingAlarm ? 'Update Alarm' : 'Add Alarm'} onPress={handleSave} />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.DEEP_CHARCOAL, paddingTop: SPACING.L },
  contentContainer: { padding: SPACING.M },
  logoContainer: { alignItems: 'center', marginTop: SPACING.M },
  logo: { height: 80, width: 80 },
  logoTitle: { fontSize: FONT_SIZES.LARGE_HEADING, fontFamily: 'PlayfairDisplay_700Bold', color: COLORS.GOLD_YELLOW },
  section: { marginVertical: SPACING.M, padding: SPACING.M, backgroundColor: '#2A2A2C', borderRadius: BORDER_RADIUS.M },
  sectionTitle: { fontSize: FONT_SIZES.SUBHEADING, fontWeight: 'bold', color: COLORS.BRIGHT_WHITE, marginBottom: SPACING.S },
  timePickerButton: { alignItems: 'center', padding: SPACING.M, backgroundColor: '#1C1C1E', borderRadius: BORDER_RADIUS.M },
  timeText: { fontSize: FONT_SIZES.ALARM_TIME / 2, fontWeight: 'bold', color: COLORS.GOLD_YELLOW },
  daysContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  dayButton: { width: '13%', aspectRatio: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#1C1C1E', borderRadius: BORDER_RADIUS.FULL, marginBottom: SPACING.S },
  selectedDay: { backgroundColor: COLORS.GOLD_YELLOW },
  dayText: { fontSize: FONT_SIZES.SMALL, color: COLORS.SOFT_GRAY },
  selectedDayText: { color: COLORS.DEEP_CHARCOAL, fontWeight: 'bold' },
  settingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: SPACING.S },
  settingLabel: { fontSize: FONT_SIZES.BODY, color: COLORS.BRIGHT_WHITE },
  buttonContainer: { padding: SPACING.L },
});

export default AlarmSettingsScreen;
