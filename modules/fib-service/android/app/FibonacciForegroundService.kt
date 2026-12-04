package com.example.fibonaccypython

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.IBinder
import android.util.Log
import com.chaquo.python.Python
import com.chaquo.python.android.AndroidPlatform
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicBoolean

class FibonacciForegroundService : Service() {
  private val executor = Executors.newSingleThreadExecutor()
  private val taskStarted = AtomicBoolean(false)

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    createNotificationChannel()
    startAsForeground()

    if (taskStarted.compareAndSet(false, true)) {
      Log.i(TAG, "Starting HashForge Fibonacci simulation.")
      executor.execute {
        runPythonTask(startId)
      }
    }

    return START_NOT_STICKY
  }

  private fun runPythonTask(startId: Int) {
    try {
      if (!Python.isStarted()) {
        Python.start(AndroidPlatform(this))
      }

      val result = Python.getInstance()
        .getModule("fibonacci")
        .callAttr("run")
        .toString()

      Log.i(TAG, "HashForge simulation completed: $result")
      updateNotification("Mining demo complete - $result", ongoing = false)
    } catch (error: Exception) {
      Log.e(TAG, "HashForge Python simulation failed.", error)
      updateNotification(
        "Mining demo failed: ${error.message ?: "check the app log"}",
        ongoing = false,
      )
    } finally {
      stopForeground(STOP_FOREGROUND_DETACH)
      stopSelf(startId)
    }
  }

  private fun startAsForeground() {
    val notification = buildNotification(
      "Mining started - Fibonacci simulation running",
      ongoing = true,
    )
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
      startForeground(
        NOTIFICATION_ID,
        notification,
        ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE,
      )
    } else {
      startForeground(NOTIFICATION_ID, notification)
    }
  }

  private fun updateNotification(message: String, ongoing: Boolean) {
    val manager = getSystemService(NotificationManager::class.java)
    manager.notify(NOTIFICATION_ID, buildNotification(message, ongoing))
  }

  private fun buildNotification(message: String, ongoing: Boolean): Notification {
    val builder = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      Notification.Builder(this, CHANNEL_ID)
    } else {
      Notification.Builder(this)
    }

    return builder
      .setSmallIcon(android.R.drawable.stat_notify_sync)
      .setContentTitle("HashForge Mining Demo")
      .setContentText(message)
      .setCategory(Notification.CATEGORY_SERVICE)
      .setOnlyAlertOnce(true)
      .setOngoing(ongoing)
      .build()
  }

  private fun createNotificationChannel() {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      val channel = NotificationChannel(
        CHANNEL_ID,
        "HashForge mining",
        NotificationManager.IMPORTANCE_LOW,
      )
      getSystemService(NotificationManager::class.java).createNotificationChannel(channel)
    }
  }

  override fun onDestroy() {
    executor.shutdownNow()
    super.onDestroy()
  }

  override fun onBind(intent: Intent?): IBinder? = null

  private companion object {
    const val CHANNEL_ID = "hashforge-mining"
    const val NOTIFICATION_ID = 1001
    const val TAG = "HashForgeService"
  }
}
