# KioskMode 原生模块

这个项目为 React Native 应用提供了完整的 Android Kiosk 模式支持。

## 功能特性

- ✅ 进入/退出 Kiosk 模式
- ✅ 设备管理员权限管理
- ✅ 设备所有者模式支持
- ✅ TypeScript 类型定义
- ✅ 完整的状态监控
- ✅ 用户友好的 UI 控制面板

## 文件结构

```
android/app/src/main/java/com/kioskmode/
├── KioskDeviceAdminReceiver.kt    # 设备管理员接收器
├── KioskModeModule.kt             # 主要的原生模块
└── KioskModePackage.kt            # React Native 包装器

android/app/src/main/res/xml/
└── device_admin.xml               # 设备管理员策略配置

src/
├── types/KioskMode.ts             # TypeScript 类型定义
├── services/KioskModeService.ts   # 服务层封装
└── components/KioskModeController.tsx  # UI 控制组件
```

## 快速开始

### 1. 基本使用

```typescript
import KioskModeService from './src/services/KioskModeService';

// 检查平台支持
if (KioskModeService.isSupported()) {
  // 进入 Kiosk 模式
  await KioskModeService.enterKioskMode();
  
  // 退出 Kiosk 模式
  await KioskModeService.exitKioskMode();
  
  // 获取状态
  const status = await KioskModeService.getKioskModeStatus();
}
```

### 2. 权限设置

#### 管理员权限（基本功能）
```typescript
// 请求设备管理员权限
await KioskModeService.requestAdminPermission();
```

#### 设备所有者权限（完整功能）
使用 ADB 命令设置设备所有者：

```bash
# 首先确保设备上没有其他用户账号
adb shell pm list users

# 如果有其他用户，需要删除
adb shell pm remove-user [USER_ID]

# 设置设备所有者
adb shell dpm set-device-owner com.kioskmode/.KioskDeviceAdminReceiver
```

### 3. 运行项目

```bash
# 安装依赖
npm install

# Android
npm run android
```

## API 参考

### KioskModeService

#### 方法

- `isSupported(): boolean` - 检查平台是否支持
- `isDeviceOwner(): Promise<boolean>` - 检查是否为设备所有者
- `isAdminActive(): Promise<boolean>` - 检查管理员是否激活
- `requestAdminPermission(): Promise<string>` - 请求管理员权限
- `enterKioskMode(): Promise<string>` - 进入 Kiosk 模式
- `exitKioskMode(): Promise<string>` - 退出 Kiosk 模式
- `getKioskModeStatus(): Promise<KioskModeStatus>` - 获取状态
- `canEnterFullKioskMode(): Promise<boolean>` - 检查是否可以进入完整模式

#### 类型定义

```typescript
interface KioskModeStatus {
  isDeviceOwner: boolean;      // 是否为设备所有者
  isAdminActive: boolean;      // 管理员是否激活
  isInKioskMode: boolean;      // 是否在 Kiosk 模式
  lockTaskModeState?: number;  // 锁定任务状态
}
```

## 权限级别说明

### 1. 普通应用模式
- ❌ 无法阻止用户退出应用
- ✅ 可以进入基本的锁定任务模式
- ❌ 用户可以通过系统按键退出

### 2. 设备管理员模式
- ✅ 可以锁定设备
- ✅ 可以设置密码策略
- ✅ 基本的 Kiosk 功能
- ⚠️ 用户仍可能通过某些方式退出

### 3. 设备所有者模式（推荐）
- ✅ 完整的 Kiosk 模式控制
- ✅ 无法通过系统按键退出
- ✅ 可以隐藏系统 UI
- ✅ 完全锁定设备到单一应用

## 开发注意事项

### 设备所有者设置要求
1. 设备必须是出厂状态或完全重置
2. 不能有其他用户账号
3. 必须通过 ADB 命令设置
4. 一旦设置，只能通过恢复出厂设置移除

### 测试建议
1. 在专用测试设备上进行开发
2. 先测试管理员模式功能
3. 确认功能正常后再设置设备所有者
4. 准备恢复出厂设置的方法

### 常见问题

#### Q: 无法设置设备所有者
A: 确保设备是全新状态，没有添加任何 Google 账号或其他用户账号

#### Q: Kiosk 模式无法退出
A: 这是正常的！设备所有者模式下的 Kiosk 模式就是为了防止退出

#### Q: 如何在开发时退出 Kiosk 模式
A: 可以在应用内添加隐藏的退出按钮，或通过 ADB 命令

```bash
# 通过 ADB 强制退出
adb shell am force-stop com.kioskmode
```

## 生产环境部署

1. 确保目标设备支持设备管理功能
2. 准备设备预配置脚本
3. 测试所有 Kiosk 功能
4. 提供设备重置恢复方案
5. 考虑设备远程管理需求

## 许可证

MIT License