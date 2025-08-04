export interface KioskModeStatus {
  isDeviceOwner: boolean;
  isAdminActive: boolean;
  isInKioskMode: boolean;
  lockTaskModeState?: number;
}

export interface KioskModeModule {
  /**
   * 检查是否为设备所有者
   */
  isDeviceOwner(): Promise<boolean>;

  /**
   * 检查设备管理员是否激活
   */
  isAdminActive(): Promise<boolean>;

  /**
   * 请求设备管理员权限
   */
  requestAdminPermission(): Promise<string>;

  /**
   * 进入 Kiosk 模式
   */
  enterKioskMode(): Promise<string>;

  /**
   * 退出 Kiosk 模式
   */
  exitKioskMode(): Promise<string>;

  /**
   * 获取 Kiosk 模式状态
   */
  getKioskModeStatus(): Promise<KioskModeStatus>;

  /**
   * 设置设备所有者（仅用于检查状态）
   */
  setDeviceOwner(): Promise<string>;
}

declare module 'react-native' {
  interface NativeModulesStatic {
    KioskModeModule: KioskModeModule;
  }
}