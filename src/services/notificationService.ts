// ──────────────────────────────────────────
// Notification Service (Expo + Supabase)
// ──────────────────────────────────────────
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Notification } from '../types';
import { supabase } from './supabase';

// Push notifications (remote) are not supported in Expo Go on SDK 53+.
// They require a development build or production build.
const isRunningInExpoGo = Constants.executionEnvironment === 'storeClient';

// Set default notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export const notificationService = {
  /**
   * Request notification permissions and register push token.
   */
  async registerForPushNotifications(userId: string): Promise<string | null> {
    if (isRunningInExpoGo) {
      console.warn(
        'Push notifications (remote) are not supported in Expo Go on SDK 53+. ' +
        'Run a development build to enable them: https://docs.expo.dev/develop/development-builds/introduction/'
      );
      return null;
    }

    if (!Device.isDevice) {
      console.warn('Push notifications only work on physical devices.');
      return null;
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.warn('Notification permissions not granted.');
      return null;
    }

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('vaccine-reminders', {
        name: 'Vaccine Reminders',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#0EA5E9',
        sound: 'default',
      });
    }

    const projectId =
      process.env.EXPO_PUBLIC_EAS_PROJECT_ID ??
      Constants.expoConfig?.extra?.eas?.projectId;

    if (!projectId) {
      console.warn('EAS Project ID is not configured. Set EXPO_PUBLIC_EAS_PROJECT_ID or extra.eas.projectId in app.json.');
      return null;
    }

    const tokenData = await Notifications.getExpoPushTokenAsync({ projectId });

    const token = tokenData.data;

    // Store token in Supabase
    await supabase.from('push_tokens').upsert({
      user_id: userId,
      token,
      platform: Platform.OS as 'ios' | 'android',
    });

    return token;
  },

  /**
   * Schedule a local notification at a specific time.
   */
  async scheduleLocalNotification(
    title: string,
    body: string,
    triggerDate: Date
  ): Promise<string> {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: 'default',
        data: { type: 'vaccination_reminder' },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
      },
    });
    return id;
  },

  /**
   * Schedule vaccination reminders for a due date.
   * Sends at 7 days, 1 day, and on the day.
   */
  async scheduleVaccinationReminders(
    childName: string,
    vaccineName: string,
    dueDate: Date
  ): Promise<void> {
    const intervals = [
      { days: 7, label: '7 days' },
      { days: 1, label: 'tomorrow' },
      { days: 0, label: 'today' },
    ];

    for (const { days, label } of intervals) {
      const triggerDate = new Date(dueDate);
      triggerDate.setDate(triggerDate.getDate() - days);
      triggerDate.setHours(9, 0, 0, 0); // 9 AM

      if (triggerDate > new Date()) {
        await notificationService.scheduleLocalNotification(
          `💉 Vaccine Due ${days === 0 ? 'Today' : `in ${label}`}`,
          `${childName} is due for ${vaccineName} ${days === 0 ? 'today' : `in ${label}`}. Please visit your vaccination center.`,
          triggerDate
        );
      }
    }
  },

  /**
   * Cancel all scheduled local notifications.
   */
  async cancelAllNotifications(): Promise<void> {
    await Notifications.cancelAllScheduledNotificationsAsync();
  },

  /**
   * Get all scheduled notifications.
   */
  async getScheduledNotifications() {
    return Notifications.getAllScheduledNotificationsAsync();
  },

  /**
   * Fetch in-app notifications from Supabase.
   */
  async getUserNotifications(userId: string): Promise<Notification[]> {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('sent_at', { ascending: false })
      .limit(50);
    if (error) throw error;
    return data ?? [];
  },

  /**
   * Mark a notification as read.
   */
  async markAsRead(notificationId: string): Promise<void> {
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', notificationId);
  },

  /**
   * Mark all notifications as read for a user.
   */
  async markAllAsRead(userId: string): Promise<void> {
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', userId);
  },

  /**
   * Get unread count.
   */
  async getUnreadCount(userId: string): Promise<number> {
    const { count } = await supabase
      .from('notifications')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('is_read', false);
    return count ?? 0;
  },

  /**
   * Admin: send mass notification to all users or a role.
   */
  async sendMassNotification(
    title: string,
    message: string,
    role?: 'parent' | 'hospital' | 'admin'
  ): Promise<number> {
    const { data, error } = await supabase.functions.invoke('send-notification', {
      body: { title, body: message, role },   // edge fn expects 'body' not 'message'
    });
    if (data?.error) throw new Error(data.error);
    if (error) throw error;
    return (data as { sent: number })?.sent ?? 0;
  },
};
