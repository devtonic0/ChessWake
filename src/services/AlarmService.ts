
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Alarm } from '../types';

class AlarmService {
  private readonly STORAGE_KEY = 'chess_wake_alarms';

  async getAlarms(): Promise<Alarm[]> {
    try {
      const data = await AsyncStorage.getItem(this.STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Failed to get alarms:', error);
      return [];
    }
  }

  async saveAlarm(alarm: Alarm): Promise<void> {
    try {
      const alarms = await this.getAlarms();
      
      // Check if alarm exists (update) or is new (add)
      const index = alarms.findIndex(a => a.id === alarm.id);
      if (index >= 0) {
        alarms[index] = alarm;
      } else {
        alarms.push(alarm);
      }
      
      await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(alarms));
      
      // Schedule notification if alarm is active
      if (alarm.active) {
        await this.scheduleAlarmNotification(alarm);
      } else {
        await this.cancelAlarmNotification(alarm.id);
      }
    } catch (error) {
      console.error('Failed to save alarm:', error);
    }
  }

  async deleteAlarm(id: string): Promise<void> {
    try {
      const alarms = await this.getAlarms();
      const updatedAlarms = alarms.filter(alarm => alarm.id !== id);
      
      await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(updatedAlarms));
      await this.cancelAlarmNotification(id);
    } catch (error) {
      console.error('Failed to delete alarm:', error);
    }
  }

  async toggleAlarm(id: string, active: boolean): Promise<void> {
    try {
      const alarms = await this.getAlarms();
      const alarm = alarms.find(a => a.id === id);
      
      if (alarm) {
        alarm.active = active;
        await this.saveAlarm(alarm);
      }
    } catch (error) {
      console.error('Failed to toggle alarm:', error);
    }
  }

  private async scheduleAlarmNotification(alarm: Alarm): Promise<void> {
    // Cancel any existing notifications for this alarm
    await this.cancelAlarmNotification(alarm.id);
    
    const { hour, minute, days, id } = alarm;
    
    // If it's a one-time alarm (no days selected)
    if (days.length === 0) {
      const now = new Date();
      const scheduledDate = new Date();
      scheduledDate.setHours(hour);
      scheduledDate.setMinutes(minute);
      scheduledDate.setSeconds(0);
      
      // If the time has already passed today, schedule for tomorrow
      if (scheduledDate <= now) {
        scheduledDate.setDate(scheduledDate.getDate() + 1);
      }
      
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'ChessWake',
          body: 'Time to wake up! Solve a chess puzzle to dismiss.',
          data: { alarmId: id },
        },
        trigger: scheduledDate as unknown as Notifications.NotificationTriggerInput,      
        identifier: id,
      });
    } else {
      // For recurring alarms, schedule for each day
      for (const day of days) {
        const weekdayIndex = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].indexOf(day);
        
        if (weekdayIndex !== -1) {
          await Notifications.scheduleNotificationAsync({
            content: {
              title: 'ChessWake',
              body: 'Time to wake up! Solve a chess puzzle to dismiss.',
              data: { alarmId: id },
            },
            trigger: {
              type: 'calendar',
              repeats: true,
              dateComponents: {
                hour,
                minute,
                weekday: weekdayIndex + 1,
              }
            } as unknown as Notifications.NotificationTriggerInput,
            
            identifier: `${id}-${weekdayIndex}`,
          });
        }
      }
    }
  }

  private async cancelAlarmNotification(id: string): Promise<void> {
    // Cancel the one-time alarm
    await Notifications.cancelScheduledNotificationAsync(id);
    
    // Cancel any recurring alarms (for each day)
    for (let i = 0; i < 7; i++) {
      await Notifications.cancelScheduledNotificationAsync(`${id}-${i}`);
    }
  }
}

export default new AlarmService();