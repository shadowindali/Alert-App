import Sound from "react-native-sound";
import { Platform, PermissionsAndroid } from "react-native";
import EmergencyAudio from "./EmergencyAudio";

class SoundService {
  private alertSound: Sound | null = null;
  private originalVolume: number = 0;

  constructor() {
    // Enable playback in silence mode
    Sound.setCategory("Alarm");

    // Load the alert sound
    this.loadAlertSound();
  }

  private loadAlertSound() {
    // You can add your custom alert sound file to android/app/src/main/res/raw/
    // For now, we'll use a system sound
    this.alertSound = new Sound(
      "notification.mp3",
      Sound.MAIN_BUNDLE,
      (error) => {
        if (error) {
          console.log("Failed to load the sound", error);
          // Fallback to system notification sound
          this.alertSound = new Sound(
            "content://settings/system/notification_sound",
            "",
            (error) => {
              if (error) {
                console.log("Failed to load system sound", error);
              }
            }
          );
        }
      }
    );
  }

  async requestAudioPermissions() {
    if (Platform.OS === "android") {
      try {
        const granted = await PermissionsAndroid.requestMultiple([
          "android.permission.MODIFY_AUDIO_SETTINGS" as any,
          "android.permission.ACCESS_NOTIFICATION_POLICY" as any,
        ]);

        return (
          (granted as any)["android.permission.MODIFY_AUDIO_SETTINGS"] ===
            "granted" &&
          (granted as any)["android.permission.ACCESS_NOTIFICATION_POLICY"] ===
            "granted"
        );
      } catch (err) {
        console.warn("Audio permissions error:", err);
        return false;
      }
    }
    return true;
  }

  async playAlertSound(forceVolume: boolean = true) {
    try {
      // Use native module for Android (more reliable for bypassing silent mode)
      if (Platform.OS === "android" && EmergencyAudio) {
        try {
          const result = await EmergencyAudio.playEmergencySound();
          console.log("Native emergency sound result:", result);
          return;
        } catch (error) {
          console.error(
            "Native emergency sound failed, falling back to react-native-sound:",
            error
          );
        }
      }

      // Fallback to react-native-sound
      if (!this.alertSound) {
        this.loadAlertSound();
        return;
      }

      // Set volume to maximum if forcing sound
      if (forceVolume) {
        this.alertSound.setVolume(1.0);
      }

      // Play the sound
      this.alertSound.play((success) => {
        if (!success) {
          console.log("Sound playback failed");
        }
      });

      // Also trigger vibration as backup
      if (Platform.OS === "android") {
        const Vibration = require("react-native").Vibration;
        // Vibrate for 2 seconds
        Vibration.vibrate([0, 1000, 500, 1000]);
      }
    } catch (error) {
      console.error("Error playing alert sound:", error);
    }
  }

  async stopAlertSound() {
    try {
      // Stop native module sound
      if (Platform.OS === "android" && EmergencyAudio) {
        await EmergencyAudio.stopEmergencySound();
      }

      // Stop react-native-sound
      if (this.alertSound) {
        this.alertSound.stop();
      }
    } catch (error) {
      console.error("Error stopping alert sound:", error);
    }
  }

  release() {
    if (this.alertSound) {
      this.alertSound.release();
      this.alertSound = null;
    }
  }
}

export default new SoundService();
