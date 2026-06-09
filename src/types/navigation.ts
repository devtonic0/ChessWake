
import { Alarm } from './index';

export type RootStackParamList = {
  Home: { refresh?: boolean };
  AlarmSettings: { alarm?: Alarm };
  ChessGame: { alarmId: string };
  Subscription: undefined;
  Settings: undefined;
};