package com.alertapp;

import android.content.Context;
import android.util.Log;
import com.onesignal.notifications.INotificationReceivedEvent;
import com.onesignal.notifications.INotificationServiceExtension;

public class EmergencyNotificationExtender implements INotificationServiceExtension {
    private static final String TAG = "EmergencyNotificationExtender";

    @Override
    public void onNotificationReceived(INotificationReceivedEvent event) {
        Log.d(TAG, "Notification received in background");
        
        try {
            // Get application context from MainApplication
            Context context = MainApplication.getAppContext();
            
            // If we have context, play emergency sound
            if (context != null) {
                Log.d(TAG, "Playing emergency sound from background");
                EmergencyAudioModule.playEmergencyBackgroundSound(context);
            } else {
                Log.w(TAG, "No context available for emergency sound");
            }
            
        } catch (Exception e) {
            Log.e(TAG, "Error in notification extender", e);
        }
        
        // Always continue with normal notification processing
        try {
            event.getNotification().display();
        } catch (Exception e) {
            Log.e(TAG, "Error displaying notification", e);
        }
    }
} 