import { NativeModules, Platform } from 'react-native';
import type { KioskModeModule, KioskModeStatus } from '../types/KioskMode';

const { KioskModeModule } = NativeModules as { KioskModeModule: KioskModeModule };

class KioskModeService {
  /**
   * 检查平台是否支持 Kiosk 模式
   */
  isSupported(): boolean {
    return Platform.OS === 'android' && !!KioskModeModule;
  }

  /**
   * 检查是否为设备所有者
   */
  async isDeviceOwner(): Promise<boolean> {
    if (!this.isSupported()) {
      throw new Error('Kiosk 模式仅在 Android 平台支持');
    }
    return await KioskModeModule.isDeviceOwner();
  }

  /**
   * 检查设备管理员是否激活
   */
  async isAdminActive(): Promise<boolean> {
    if (!this.isSupported()) {
      throw new Error('Kiosk 模式仅在 Android 平台支持');
    }
    return await KioskModeModule.isAdminActive();
  }

  /**
   * 请求设备管理员权限
   */
  async requestAdminPermission(): Promise<string> {
    if (!this.isSupported()) {
      throw new Error('Kiosk 模式仅在 Android 平台支持');
    }
    return await KioskModeModule.requestAdminPermission();
  }

  /**
   * 进入 Kiosk 模式
   */
  async enterKioskMode(): Promise<string> {
    if (!this.isSupported()) {
      throw new Error('Kiosk 模式仅在 Android 平台支持');
    }
    return await KioskModeModule.enterKioskMode();
  }

  /**
   * 退出 Kiosk 模式
   */
  async exitKioskMode(): Promise<string> {
    if (!this.isSupported()) {
      throw new Error('Kiosk 模式仅在 Android 平台支持');
    }
    return await KioskModeModule.exitKioskMode();
  }

  /**
   * 获取 Kiosk 模式状态
   */
  async getKioskModeStatus(): Promise<KioskModeStatus> {
    if (!this.isSupported()) {
      throw new Error('Kiosk 模式仅在 Android 平台支持');
    }
    return await KioskModeModule.getKioskModeStatus();
  }

  /**
   * 设置设备所有者（仅用于检查状态）
   */
  async setDeviceOwner(): Promise<string> {
    if (!this.isSupported()) {
      throw new Error('Kiosk 模式仅在 Android 平台支持');
    }
    return await KioskModeModule.setDeviceOwner();
  }

  /**
   * 检查是否可以进入完整的 Kiosk 模式
   */
  async canEnterFullKioskMode(): Promise<boolean> {
    if (!this.isSupported()) {
      return false;
    }
    
    try {
      const [isDeviceOwner, isAdminActive] = await Promise.all([
        this.isDeviceOwner(),
        this.isAdminActive()
      ]);
      
      return isDeviceOwner || isAdminActive;
    } catch (error) {
      console.error('检查 Kiosk 模式权限时出错:', error);
      return false;
    }
  }
}

export default new KioskModeService();