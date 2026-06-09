import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Switch } from 'react-native';
import { Alarm } from '../types';
import { COLORS, FONT_SIZES, SPACING, BORDER_RADIUS } from '../utils/theme';
import { Ionicons } from '@expo/vector-icons';
import AlarmService from '../services/AlarmService';

interface AlarmPreviewProps {
  alarms: Alarm[];
  onPressAlarm: (alarm: Alarm) => void;
  onToggleChange?: () => void; // NEW
}

const AlarmPreview: React.FC<AlarmPreviewProps> = ({ alarms, onPressAlarm, onToggleChange }) => {
  const toggleAlarm = async (alarm: Alarm) => {
    const updated = { ...alarm, active: !alarm.active };
    await AlarmService.saveAlarm(updated);
    onToggleChange?.(); // Notify parent to refresh state
  };
  

  const renderAlarm = ({ item }: { item: Alarm }) => {
    const hour = item.hour % 12 || 12;
    const minute = String(item.minute).padStart(2, '0');
    const ampm = item.hour >= 12 ? 'PM' : 'AM';
    const time = `${hour}:${minute} ${ampm}`;
    const days = item.days.length > 0 ? item.days.map(d => d.slice(0, 3)).join(', ') : 'One-time';

    return (
      <View style={styles.card}>
        <TouchableOpacity style={styles.info} onPress={() => onPressAlarm(item)}>
          <Text style={styles.time}>{time}</Text>
          <Text style={styles.days}>{days}</Text>
        </TouchableOpacity>

        <Switch
          value={item.active}
          onValueChange={() => toggleAlarm(item)}
          trackColor={{ false: '#767577', true: COLORS.GOLD_YELLOW }}
          thumbColor={COLORS.BRIGHT_WHITE}
        />
      </View>
    );
  };

  if (!alarms.length) return <Text style={styles.emptyText}>No Alarms Set</Text>;

  return (
    <FlatList
      data={alarms}
      renderItem={renderAlarm}
      keyExtractor={item => item.id}
      contentContainerStyle={styles.list}
    />
  );
};

const styles = StyleSheet.create({
  list: {
    paddingBottom: SPACING.M,
  },
  card: {
    backgroundColor: '#2A2A2C',
    padding: SPACING.M,
    borderRadius: BORDER_RADIUS.M,
    marginBottom: SPACING.S,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  info: {
    flex: 1,
  },
  time: {
    fontSize: FONT_SIZES.ALARM_TIME / 2,
    fontWeight: 'bold',
    color: COLORS.BRIGHT_WHITE,
  },
  days: {
    fontSize: FONT_SIZES.LABEL,
    color: COLORS.SOFT_GRAY,
  },
  emptyText: {
    color: COLORS.SOFT_GRAY,
    fontSize: FONT_SIZES.BODY,
    textAlign: 'center',
    paddingVertical: SPACING.M,
  },
});

export default AlarmPreview;
