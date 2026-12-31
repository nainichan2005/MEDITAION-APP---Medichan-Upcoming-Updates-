import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

const supported = Platform.OS !== "web";

if (supported) {
  // the app shows its own message when it is open, so stay quiet then
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: false,
      shouldShowList: false,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
  // clear anything left over from a session that was running when the app was closed
  Notifications.cancelAllScheduledNotificationsAsync().catch(() => {});
}

/** Schedules the "session complete" notification and returns a function that cancels it. */
export function scheduleFinishNotification(seconds: number, minutes: number, vibrate: boolean) {
  if (!supported || seconds < 1) return () => {};
  const fireAt = Date.now() + seconds * 1000;
  let cancelled = false;

  const scheduled = (async () => {
    const channelId = vibrate ? "timer-vibrate" : "timer-silent";
    if (Platform.OS === "android") {
      // Android 13+ needs a channel before it will ask for permission
      await Notifications.setNotificationChannelAsync(channelId, {
        name: vibrate ? "Timer (vibrate)" : "Timer (silent)",
        importance: Notifications.AndroidImportance.HIGH,
        enableVibrate: vibrate,
        vibrationPattern: vibrate ? [0, 400, 200, 400] : null,
        sound: vibrate ? "default" : null,
      });
    }
    const { granted } = await Notifications.requestPermissionsAsync();
    const left = Math.ceil((fireAt - Date.now()) / 1000);
    if (!granted || cancelled || left < 1) return null;
    return Notifications.scheduleNotificationAsync({
      content: {
        title: "Session complete 🌿",
        body: `Nice work — you sat for ${minutes} minutes.`,
        sound: vibrate ? "default" : false,
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: left, channelId },
    });
  })().catch(() => null);

  return () => {
    // the timer also stops when it finishes: let that notification through
    if (Date.now() >= fireAt - 1000) return;
    cancelled = true;
    scheduled
      .then(async (id) => {
        if (id) await Notifications.cancelScheduledNotificationAsync(id);
      })
      .catch(() => {});
  };
}
