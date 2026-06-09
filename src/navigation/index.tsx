
import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import * as Notifications from 'expo-notifications';

import HomeScreen from '../screens/HomeScreen';
import AlarmSettingsScreen from '../screens/AlarmSettingsScreen';
import ChessGameScreen from '../screens/ChessGameScreen';
import SettingsScreen from '../screens/SettingsScreen';
import { COLORS } from '../utils/theme';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import SubscriptionScreen from '../screens/SubscriptionScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

// Update notification handler with all required properties
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

const AppNavigation = () => {
  useEffect(() => {
    // Request notification permissions
    const requestPermissions = async () => {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== 'granted') {
        console.log('Notification permissions not granted');
      }
    };
    
    requestPermissions();
    
    // Set up notification listener
    const subscription = Notifications.addNotificationResponseReceivedListener(response => {
      const alarmId = response.notification.request.content.data?.alarmId;
      
      if (alarmId) {
        // Navigate to chess game screen when alarm notification is tapped
        // You'll need to implement navigation ref to make this work outside of components
      }
    });
    
    return () => subscription.remove();
  }, []);
  
  return (
    <NavigationContainer>
     // src/navigation/index.tsx

     <Stack.Navigator
  screenOptions={{
    headerStyle: {
      backgroundColor: COLORS.DEEP_CHARCOAL,
    },
    headerShadowVisible: false, 
    headerTintColor: COLORS.GOLD_YELLOW,
    headerTitleStyle: {
      fontWeight: 'bold',
    },
    contentStyle: { backgroundColor: COLORS.DEEP_CHARCOAL },
  }}
>
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="AlarmSettings"
          component={AlarmSettingsScreen}
          options={{ title: 'Alarm' }}
        />
        <Stack.Screen
          name="ChessGame"
          component={ChessGameScreen}
          options={{
            title: 'Chess Alarm',
            headerLeft: () => null, // Disable back button
          }}
        />
        <Stack.Screen
          name="Subscription"
          component={SubscriptionScreen}
          options={{ title: 'Premium' }}
        />
        <Stack.Screen
          name="Settings"
          component={SettingsScreen}
          options={{ title: 'Settings' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigation;