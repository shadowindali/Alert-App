import { OneSignal } from "react-native-onesignal";
import SoundService from "./SoundService";

class NotificationService {
  private readonly appId = "0d8f06b3-1301-4539-808a-86c961bec3b1";
  // TODO: Replace with your actual OneSignal REST API Key
  // You can find this in your OneSignal dashboard: Settings > Keys & IDs > REST API Key
  private readonly restApiKey =
    "os_v2_app_bwhqnmytafcttaekq3ewdpwdwhuhrlrvqvue7tndfsjlgantnxxal3b27rtdns6lirrw64dnmquzj3aljfzzclkdqgonibw2vvl5dma"; // You'll need to add your OneSignal REST API key here

  initialize() {
    // Set up OneSignal notification handlers
    this.setupNotificationHandlers();

    // Request audio permissions
    SoundService.requestAudioPermissions();
  }

  private setupNotificationHandlers() {
    // Handle notification received (when app is in foreground)
    OneSignal.Notifications.addEventListener(
      "foregroundWillDisplay",
      (event) => {
        console.log("Notification received in foreground:", event);

        // Play emergency sound even in silent mode
        SoundService.playAlertSound(true);

        // Display the notification
        event.getNotification().display();
      }
    );

    // Handle notification click (when user taps the notification)
    OneSignal.Notifications.addEventListener("click", (event: any) => {
      console.log("Notification clicked:", event);

      // Play emergency sound when notification is tapped
      SoundService.playAlertSound(true);

      // Handle navigation or action based on notification data
      const notificationData = event?.result?.notification?.additionalData;
      if (notificationData) {
        this.handleNotificationAction(notificationData);
      }
    });
  }

  private handleNotificationAction(data: any) {
    // Handle different types of alert notifications
    switch (data.type) {
      case "emergency":
        // Handle emergency alert
        console.log("Emergency alert received");
        break;
      case "warning":
        // Handle warning alert
        console.log("Warning alert received");
        break;
      default:
        console.log("General alert received");
    }
  }

  // Method to send test notification (for testing purposes)
  async sendTestNotification() {
    try {
      // This would typically be called from your backend
      console.log("Test notification triggered");
      SoundService.playAlertSound(true);
    } catch (error) {
      console.error("Error sending test notification:", error);
    }
  }

  // Method to send notification to all users
  async sendNotificationToAllUsers(
    title: string,
    message: string,
    alertType: string = "emergency"
  ) {
    try {
      const notification = {
        app_id: this.appId,
        headings: { en: title },
        contents: { en: message },
        included_segments: ["All"], // Send to all users
        data: {
          type: alertType,
          timestamp: new Date().toISOString(),
        },
        priority: 10, // High priority for emergency alerts
        ios_sound: "default",
        android_sound: "default",
        android_visibility: 1, // Show on lock screen
        ios_badgeType: "Increase",
        ios_badgeCount: 1,
      };

      const response = await fetch(
        "https://onesignal.com/api/v1/notifications",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Basic ${this.restApiKey}`,
          },
          body: JSON.stringify(notification),
        }
      );

      const result = await response.json();

      if (response.ok) {
        console.log("Notification sent successfully:", result);
        return { success: true, result };
      } else {
        console.error("Failed to send notification:", result);
        return { success: false, error: result };
      }
    } catch (error) {
      console.error("Error sending notification to all users:", error);
      return { success: false, error: (error as Error).message };
    }
  }

  // Method to send notification to specific users by external user IDs
  async sendNotificationToSpecificUsers(
    userIds: string[],
    title: string,
    message: string,
    alertType: string = "emergency"
  ) {
    try {
      const notification = {
        app_id: this.appId,
        headings: { en: title },
        contents: { en: message },
        include_external_user_ids: userIds, // Send to specific users
        data: {
          type: alertType,
          timestamp: new Date().toISOString(),
        },
        priority: 10,
        ios_sound: "default",
        android_sound: "default",
        android_visibility: 1,
        ios_badgeType: "Increase",
        ios_badgeCount: 1,
      };

      const response = await fetch(
        "https://onesignal.com/api/v1/notifications",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Basic ${this.restApiKey}`,
          },
          body: JSON.stringify(notification),
        }
      );

      const result = await response.json();

      if (response.ok) {
        console.log(
          "Notification sent successfully to specific users:",
          result
        );
        return { success: true, result };
      } else {
        console.error("Failed to send notification:", result);
        return { success: false, error: result };
      }
    } catch (error) {
      console.error("Error sending notification to specific users:", error);
      return { success: false, error: (error as Error).message };
    }
  }

  // Stop any playing alert sounds
  stopAlertSounds() {
    SoundService.stopAlertSound();
  }
}

export default new NotificationService();
