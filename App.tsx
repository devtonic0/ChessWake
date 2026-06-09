import React, { useEffect } from 'react';
import { Alert } from 'react-native';
import * as Notifications from 'expo-notifications';
import { NavigationContainer, NavigationContainerRefWithCurrent } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import HomeScreen from './src/screens/HomeScreen';
import SubscriptionScreen from './src/screens/SubscriptionScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import AlarmSettingsScreen from './src/screens/AlarmSettingsScreen';
import ChessGameScreen from './src/screens/ChessGameScreen';
import { RootStackParamList } from './src/types/navigation';

const Stack = createStackNavigator<RootStackParamList>();
const navigationRef = React.createRef<NavigationContainerRefWithCurrent<RootStackParamList>>();

export default function App() {
  useEffect(() => {
    const requestPermissions = async () => {
      const { granted } = await Notifications.getPermissionsAsync();
      if (!granted) {
        const res = await Notifications.requestPermissionsAsync();
        if (!res.granted) {
          Alert.alert('Notifications Required', 'Please enable notifications to use alarms.');
        }
      }

      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldPlaySound: true,
          shouldSetBadge: false,
          shouldShowBanner: true,
          shouldShowList: true,
        }),
      });
    };

    requestPermissions();
  }, []);

  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener(response => {
      const alarmId = response.notification.request.content.data?.alarmId;
      if (typeof alarmId === 'string' && navigationRef.current?.navigate) {
        navigationRef.current.navigate('ChessGame', { alarmId });
      }
      
    });

    return () => sub.remove();
  }, []);
useEffect(() => {
  console.log('🚨 Logging is working');
}, []);

  return (
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator initialRouteName="Home" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="AlarmSettings" component={AlarmSettingsScreen} />
        <Stack.Screen name="ChessGame" component={ChessGameScreen} />
        <Stack.Screen name="Subscription" component={SubscriptionScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
