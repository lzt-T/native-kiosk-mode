package com.kioskmode

import android.app.Activity
import android.app.admin.DevicePolicyManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.os.Build
import com.facebook.react.bridge.ActivityEventListener
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.WritableMap
import com.facebook.react.bridge.Arguments

class KioskModeModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext), ActivityEventListener {

    private val devicePolicyManager: DevicePolicyManager = reactContext.getSystemService(Context.DEVICE_POLICY_SERVICE) as DevicePolicyManager
    private val componentName: ComponentName = ComponentName(reactContext, KioskDeviceAdminReceiver::class.java)
    private val REQUEST_CODE_ENABLE_ADMIN = 1

    init {
        reactContext.addActivityEventListener(this)
    }

    override fun getName(): String {
        return "KioskModeModule"
    }

    @ReactMethod
    fun isDeviceOwner(promise: Promise) {
        try {
            val isOwner = devicePolicyManager.isDeviceOwnerApp(reactApplicationContext.packageName)
            promise.resolve(isOwner)
        } catch (e: Exception) {
            promise.reject("ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun isAdminActive(promise: Promise) {
        try {
            val isActive = devicePolicyManager.isAdminActive(componentName)
            promise.resolve(isActive)
        } catch (e: Exception) {
            promise.reject("ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun requestAdminPermission(promise: Promise) {
        try {
            val activity = currentActivity
            if (activity == null) {
                promise.reject("NO_ACTIVITY", "Activity不存在")
                return
            }

            if (devicePolicyManager.isAdminActive(componentName)) {
                promise.resolve("管理员权限已激活")
                return
            }

            val intent = Intent(DevicePolicyManager.ACTION_ADD_DEVICE_ADMIN).apply {
                putExtra(DevicePolicyManager.EXTRA_DEVICE_ADMIN, componentName)
                putExtra(DevicePolicyManager.EXTRA_ADD_EXPLANATION, "需要管理员权限以启用Kiosk模式")
            }
            
            activity.startActivityForResult(intent, REQUEST_CODE_ENABLE_ADMIN)
            promise.resolve("正在请求管理员权限")
        } catch (e: Exception) {
            promise.reject("ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun enterKioskMode(promise: Promise) {
        try {
            val activity = currentActivity
            if (activity == null) {
                promise.reject("NO_ACTIVITY", "Activity不存在")
                return
            }

            // 检查是否为设备所有者或者有管理员权限
            if (devicePolicyManager.isDeviceOwnerApp(reactApplicationContext.packageName)) {
                // 设备所有者模式
                val packages = arrayOf(reactApplicationContext.packageName)
                devicePolicyManager.setLockTaskPackages(componentName, packages)
                activity.startLockTask()
                promise.resolve("已进入Kiosk模式（设备所有者）")
            } else if (devicePolicyManager.isAdminActive(componentName)) {
                // 管理员模式（有限功能）
                activity.startLockTask()
                promise.resolve("已进入Kiosk模式（管理员）")
            } else {
                // 普通模式（需要用户确认）
                activity.startLockTask()
                promise.resolve("已进入Kiosk模式（普通）")
            }
        } catch (e: Exception) {
            promise.reject("ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun exitKioskMode(promise: Promise) {
        try {
            val activity = currentActivity
            if (activity == null) {
                promise.reject("NO_ACTIVITY", "Activity不存在")
                return
            }

            activity.stopLockTask()
            promise.resolve("已退出Kiosk模式")
        } catch (e: Exception) {
            promise.reject("ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun getKioskModeStatus(promise: Promise) {
        try {
            val activity = currentActivity
            if (activity == null) {
                promise.reject("NO_ACTIVITY", "Activity不存在")
                return
            }

            val result: WritableMap = Arguments.createMap()
            result.putBoolean("isDeviceOwner", devicePolicyManager.isDeviceOwnerApp(reactApplicationContext.packageName))
            result.putBoolean("isAdminActive", devicePolicyManager.isAdminActive(componentName))
            
            // 检查是否在锁定任务模式
            val activityManager = reactApplicationContext.getSystemService(Context.ACTIVITY_SERVICE) as android.app.ActivityManager
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                result.putInt("lockTaskModeState", activityManager.lockTaskModeState)
                result.putBoolean("isInKioskMode", activityManager.lockTaskModeState != android.app.ActivityManager.LOCK_TASK_MODE_NONE)
            } else {
                result.putBoolean("isInKioskMode", activityManager.isInLockTaskMode)
            }

            promise.resolve(result)
        } catch (e: Exception) {
            promise.reject("ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun setDeviceOwner(promise: Promise) {
        try {
            // 注意：此方法只能通过 adb 命令在开发时使用
            // adb shell dpm set-device-owner com.kioskmode/.KioskDeviceAdminReceiver
            val isOwner = devicePolicyManager.isDeviceOwnerApp(reactApplicationContext.packageName)
            if (isOwner) {
                promise.resolve("已经是设备所有者")
            } else {
                promise.reject("NOT_DEVICE_OWNER", "不是设备所有者，请使用 adb 命令设置：\nadb shell dpm set-device-owner com.kioskmode/.KioskDeviceAdminReceiver")
            }
        } catch (e: Exception) {
            promise.reject("ERROR", e.message, e)
        }
    }

    // ActivityEventListener 实现
    override fun onActivityResult(activity: Activity, requestCode: Int, resultCode: Int, data: Intent?) {
        if (requestCode == REQUEST_CODE_ENABLE_ADMIN) {
            if (resultCode == Activity.RESULT_OK) {
                // 管理员权限已授予
            } else {
                // 用户拒绝了管理员权限
            }
        }
    }

    override fun onNewIntent(intent: Intent) {
        // 处理新的 Intent
    }
}