package com.alertapp;

import android.content.Context;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Vibrator;
import android.os.VibrationEffect;
import android.os.Build;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.Promise;

public class EmergencyAudioModule extends ReactContextBaseJavaModule {
    private static final String MODULE_NAME = "EmergencyAudio";
    private MediaPlayer mediaPlayer;
    private AudioManager audioManager;
    private int originalVolume;
    private static EmergencyAudioModule instance;

    public EmergencyAudioModule(ReactApplicationContext reactContext) {
        super(reactContext);
        audioManager = (AudioManager) reactContext.getSystemService(Context.AUDIO_SERVICE);
        instance = this;
    }

    @Override
    public String getName() {
        return MODULE_NAME;
    }

    // Static method that can be called from background without React Native context
    public static void playEmergencyBackgroundSound(Context context) {
        try {
            AudioManager audioManager = (AudioManager) context.getSystemService(Context.AUDIO_SERVICE);
            
            // Save original volume
            int originalVolume = audioManager.getStreamVolume(AudioManager.STREAM_ALARM);
            
            // Set alarm volume to maximum
            int maxVolume = audioManager.getStreamMaxVolume(AudioManager.STREAM_ALARM);
            audioManager.setStreamVolume(AudioManager.STREAM_ALARM, maxVolume, 0);
            
            // Get default alarm sound
            Uri alarmUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
            if (alarmUri == null) {
                alarmUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
            }
            
            // Create and configure MediaPlayer
            MediaPlayer mediaPlayer = new MediaPlayer();
            mediaPlayer.setDataSource(context, alarmUri);
            mediaPlayer.setAudioStreamType(AudioManager.STREAM_ALARM);
            mediaPlayer.setLooping(false);
            
            final int finalOriginalVolume = originalVolume;
            final AudioManager finalAudioManager = audioManager;
            
            mediaPlayer.setOnPreparedListener(new MediaPlayer.OnPreparedListener() {
                @Override
                public void onPrepared(MediaPlayer mp) {
                    mp.start();
                }
            });
            
            mediaPlayer.setOnCompletionListener(new MediaPlayer.OnCompletionListener() {
                @Override
                public void onCompletion(MediaPlayer mp) {
                    mp.release();
                    // Restore original volume
                    finalAudioManager.setStreamVolume(AudioManager.STREAM_ALARM, finalOriginalVolume, 0);
                }
            });
            
            mediaPlayer.prepareAsync();
            
            // Also vibrate
            vibrateBackground(context);
            
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    private static void vibrateBackground(Context context) {
        Vibrator vibrator = (Vibrator) context.getSystemService(Context.VIBRATOR_SERVICE);
        if (vibrator != null && vibrator.hasVibrator()) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                // For API 26 and above
                VibrationEffect effect = VibrationEffect.createWaveform(
                    new long[]{0, 1000, 500, 1000, 500, 1000}, -1);
                vibrator.vibrate(effect);
            } else {
                // For older versions
                vibrator.vibrate(new long[]{0, 1000, 500, 1000, 500, 1000}, -1);
            }
        }
    }

    @ReactMethod
    public void playEmergencySound(Promise promise) {
        try {
            // Save original volume
            originalVolume = audioManager.getStreamVolume(AudioManager.STREAM_ALARM);
            
            // Set alarm volume to maximum
            int maxVolume = audioManager.getStreamMaxVolume(AudioManager.STREAM_ALARM);
            audioManager.setStreamVolume(AudioManager.STREAM_ALARM, maxVolume, 0);
            
            // Get default alarm sound
            Uri alarmUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
            if (alarmUri == null) {
                alarmUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
            }
            
            // Create and configure MediaPlayer
            mediaPlayer = new MediaPlayer();
            mediaPlayer.setDataSource(getCurrentActivity(), alarmUri);
            mediaPlayer.setAudioStreamType(AudioManager.STREAM_ALARM);
            mediaPlayer.setLooping(false);
            
            mediaPlayer.setOnPreparedListener(new MediaPlayer.OnPreparedListener() {
                @Override
                public void onPrepared(MediaPlayer mp) {
                    mp.start();
                }
            });
            
            mediaPlayer.setOnCompletionListener(new MediaPlayer.OnCompletionListener() {
                @Override
                public void onCompletion(MediaPlayer mp) {
                    stopEmergencySound();
                }
            });
            
            mediaPlayer.prepareAsync();
            
            // Also vibrate
            vibrate();
            
            promise.resolve("Emergency sound started");
            
        } catch (Exception e) {
            promise.reject("AUDIO_ERROR", "Failed to play emergency sound: " + e.getMessage());
        }
    }

    @ReactMethod
    public void stopEmergencySound(Promise promise) {
        stopEmergencySound();
        promise.resolve("Emergency sound stopped");
    }
    
    private void stopEmergencySound() {
        if (mediaPlayer != null) {
            if (mediaPlayer.isPlaying()) {
                mediaPlayer.stop();
            }
            mediaPlayer.release();
            mediaPlayer = null;
        }
        
        // Restore original volume
        if (audioManager != null) {
            audioManager.setStreamVolume(AudioManager.STREAM_ALARM, originalVolume, 0);
        }
    }

    private void vibrate() {
        Vibrator vibrator = (Vibrator) getCurrentActivity().getSystemService(Context.VIBRATOR_SERVICE);
        if (vibrator != null && vibrator.hasVibrator()) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                // For API 26 and above
                VibrationEffect effect = VibrationEffect.createWaveform(
                    new long[]{0, 1000, 500, 1000, 500, 1000}, -1);
                vibrator.vibrate(effect);
            } else {
                // For older versions
                vibrator.vibrate(new long[]{0, 1000, 500, 1000, 500, 1000}, -1);
            }
        }
    }
} 