jest.mock('react-native', () => ({ Platform: { OS: 'ios' } }));
jest.mock('../../modules', () => ({
  L10N: { REMINDER_BACKUP: 'Backup', REMINDER_BACKUP_CAPTION: 'Create a backup' },
}));
jest.mock('expo-notifications', () => ({
  SchedulableTriggerInputTypes: { WEEKLY: 'weekly' },
  addNotificationResponseReceivedListener: jest.fn(),
  cancelAllScheduledNotificationsAsync: jest.fn(),
  clearLastNotificationResponse: jest.fn(),
  dismissNotificationAsync: jest.fn(),
  getLastNotificationResponse: jest.fn(),
  getPermissionsAsync: jest.fn(async () => ({ status: 'granted' })),
  scheduleNotificationAsync: jest.fn(),
  setNotificationHandler: jest.fn(),
}));

import * as Notifications from 'expo-notifications';

import { NotificationsService } from '../NotificationsService';

describe('NotificationsService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows foreground reminders in banners and the notification list', async () => {
    await NotificationsService.permission();
    const [{ handleNotification }] = Notifications.setNotificationHandler.mock.calls[0];

    expect(await handleNotification()).toEqual({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    });
  });

  it('clears the opened response and schedules the Saturday reminder even if the notification is gone', async () => {
    Notifications.getLastNotificationResponse.mockReturnValueOnce({ notification: { request: { identifier: 'opened' } } });
    Notifications.dismissNotificationAsync.mockRejectedValueOnce(new Error('Already dismissed'));

    await NotificationsService.init([1]);

    expect(Notifications.dismissNotificationAsync).toHaveBeenCalledWith('opened');
    expect(Notifications.clearLastNotificationResponse).toHaveBeenCalledTimes(1);
    expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledWith({
      content: { title: 'Backup', body: 'Create a backup', sound: true },
      trigger: { channelId: 'default', hour: 8, minute: 0, weekday: 7, type: 'weekly' },
    });
  });
});
