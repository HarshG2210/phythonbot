package expo.modules.fibservice

import android.content.Intent
import android.os.Build
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class FibonacciServiceModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("FibonacciService")

    Function("start") {
      val context = appContext.reactContext?.applicationContext
        ?: throw IllegalStateException("Android application context is unavailable.")
      val intent = Intent().setClassName(
        context,
        "${context.packageName}.FibonacciForegroundService",
      )

      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
        context.startForegroundService(intent)
      } else {
        context.startService(intent)
      }

      true
    }
  }
}
