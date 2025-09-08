package com.alertapp

import android.app.Application
import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import com.facebook.react.ReactNativeHost
import com.facebook.react.ReactPackage
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.load
import com.facebook.react.defaults.DefaultReactHost.getDefaultReactHost
import com.facebook.react.defaults.DefaultReactNativeHost
import com.facebook.react.soloader.OpenSourceMergedSoMapping
import com.facebook.soloader.SoLoader
import android.app.NotificationChannel
import android.app.NotificationManager
import android.media.AudioAttributes
import android.media.RingtoneManager
import android.os.Build
import android.content.Context

class MainApplication : Application(), ReactApplication {

  companion object {
    private var appContext: Context? = null
    
    @JvmStatic
    fun getAppContext(): Context? {
      return appContext
    }
  }

  override val reactNativeHost: ReactNativeHost =
      object : DefaultReactNativeHost(this) {
        override fun getPackages(): List<ReactPackage> =
            PackageList(this).packages.apply {
              // Packages that cannot be autolinked yet can be added manually here, for example:
              // add(MyReactNativePackage())
              add(EmergencyAudioPackage())
            }

        override fun getJSMainModuleName(): String = "index"

        override fun getUseDeveloperSupport(): Boolean = BuildConfig.DEBUG

        override val isNewArchEnabled: Boolean = BuildConfig.IS_NEW_ARCHITECTURE_ENABLED
        override val isHermesEnabled: Boolean = BuildConfig.IS_HERMES_ENABLED
      }

  override val reactHost: ReactHost
    get() = getDefaultReactHost(applicationContext, reactNativeHost)

  override fun onCreate() {
    super.onCreate()
    
    // Store application context for use in notification extender
    appContext = this
    
    SoLoader.init(this, OpenSourceMergedSoMapping)
    if (BuildConfig.IS_NEW_ARCHITECTURE_ENABLED) {
      // If you opted-in for the New Architecture, we load the native entry point for this app.
      load()
    }
    createNotificationChannel()
  }

  private fun createNotificationChannel() {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      // Default notification channel
      val channelId = "default"
      val channelName = "Default Channel"
      val channelDescription = "Channel for general notifications"
      val importance = NotificationManager.IMPORTANCE_DEFAULT
      val channel = NotificationChannel(channelId, channelName, importance)
      channel.description = channelDescription
      channel.enableVibration(true)
      val audioAttributes = AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_NOTIFICATION)
        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
        .build()
      channel.setSound(
        RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION),
        audioAttributes
      )
      
      // Emergency notification channel - bypasses silent mode
      val emergencyChannelId = "emergency_alerts"
      val emergencyChannelName = "Emergency Alerts"
      val emergencyChannelDescription = "Critical emergency notifications that bypass silent mode"
      val emergencyImportance = NotificationManager.IMPORTANCE_HIGH
      val emergencyChannel = NotificationChannel(emergencyChannelId, emergencyChannelName, emergencyImportance)
      emergencyChannel.description = emergencyChannelDescription
      emergencyChannel.enableVibration(true)
      emergencyChannel.setBypassDnd(true) // Bypass Do Not Disturb
      emergencyChannel.enableLights(true)
      emergencyChannel.lightColor = android.graphics.Color.RED
      emergencyChannel.vibrationPattern = longArrayOf(0, 1000, 500, 1000, 500, 1000)
      
      val emergencyAudioAttributes = AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_ALARM)
        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
        .setFlags(AudioAttributes.FLAG_AUDIBILITY_ENFORCED)
        .build()
      emergencyChannel.setSound(
        RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM),
        emergencyAudioAttributes
      )
      
      val notificationManager = getSystemService(NotificationManager::class.java)
      notificationManager.createNotificationChannel(channel)
      notificationManager.createNotificationChannel(emergencyChannel)
    }
  }
}
