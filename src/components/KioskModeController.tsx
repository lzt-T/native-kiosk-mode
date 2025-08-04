import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import KioskModeService from '../services/KioskModeService';
import type { KioskModeStatus } from '../types/KioskMode';

const KioskModeController: React.FC = () => {
  const [status, setStatus] = useState<KioskModeStatus | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    handleRefreshStatus();
  }, []);

  const handleRefreshStatus = async () => {
    try {
      setLoading(true);
      if (KioskModeService.isSupported()) {
        const currentStatus = await KioskModeService.getKioskModeStatus();
        setStatus(currentStatus);
      }
    } catch (error) {
      console.error('获取状态失败:', error);
      Alert.alert('错误', '获取状态失败: ' + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestAdmin = async () => {
    try {
      setLoading(true);
      const result = await KioskModeService.requestAdminPermission();
      Alert.alert('成功', result);
      // 请求权限后刷新状态
      setTimeout(handleRefreshStatus, 1000);
    } catch (error) {
      console.error('请求管理员权限失败:', error);
      Alert.alert('错误', '请求管理员权限失败: ' + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleEnterKiosk = async () => {
    try {
      setLoading(true);
      const result = await KioskModeService.enterKioskMode();
      Alert.alert('成功', result);
      handleRefreshStatus();
    } catch (error) {
      console.error('进入Kiosk模式失败:', error);
      Alert.alert('错误', '进入Kiosk模式失败: ' + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleExitKiosk = async () => {
    try {
      setLoading(true);
      const result = await KioskModeService.exitKioskMode();
      Alert.alert('成功', result);
      handleRefreshStatus();
    } catch (error) {
      console.error('退出Kiosk模式失败:', error);
      Alert.alert('错误', '退出Kiosk模式失败: ' + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckDeviceOwner = async () => {
    try {
      setLoading(true);
      const result = await KioskModeService.setDeviceOwner();
      Alert.alert('设备所有者状态', result);
    } catch (error) {
      Alert.alert('设备所有者状态', (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  if (!KioskModeService.isSupported()) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Kiosk 模式控制器</Text>
        <Text style={styles.error}>
          Kiosk 模式仅在 Android 平台支持
        </Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Kiosk 模式控制器</Text>
      
      {/* 状态显示 */}
      <View style={styles.statusContainer}>
        <Text style={styles.sectionTitle}>当前状态</Text>
        {status ? (
          <View style={styles.statusItem}>
            <Text style={styles.statusText}>
              设备所有者: {status.isDeviceOwner ? '是' : '否'}
            </Text>
            <Text style={styles.statusText}>
              管理员激活: {status.isAdminActive ? '是' : '否'}
            </Text>
            <Text style={styles.statusText}>
              Kiosk模式: {status.isInKioskMode ? '已启用' : '未启用'}
            </Text>
            {status.lockTaskModeState !== undefined && (
              <Text style={styles.statusText}>
                锁定任务状态: {status.lockTaskModeState}
              </Text>
            )}
          </View>
        ) : (
          <Text style={styles.statusText}>正在加载状态...</Text>
        )}
      </View>

      {/* 控制按钮 */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.refreshButton]}
          onPress={handleRefreshStatus}
          disabled={loading}
        >
          <Text style={styles.buttonText}>刷新状态</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.adminButton]}
          onPress={handleRequestAdmin}
          disabled={loading || status?.isAdminActive}
        >
          <Text style={styles.buttonText}>
            {status?.isAdminActive ? '管理员已激活' : '请求管理员权限'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.kioskButton]}
          onPress={handleEnterKiosk}
          disabled={loading || status?.isInKioskMode}
        >
          <Text style={styles.buttonText}>
            {status?.isInKioskMode ? '已在Kiosk模式' : '进入Kiosk模式'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.exitButton]}
          onPress={handleExitKiosk}
          disabled={loading || !status?.isInKioskMode}
        >
          <Text style={styles.buttonText}>
            {!status?.isInKioskMode ? '未在Kiosk模式' : '退出Kiosk模式'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.ownerButton]}
          onPress={handleCheckDeviceOwner}
          disabled={loading}
        >
          <Text style={styles.buttonText}>检查设备所有者</Text>
        </TouchableOpacity>
      </View>

      {/* 使用说明 */}
      <View style={styles.infoContainer}>
        <Text style={styles.sectionTitle}>使用说明</Text>
        <Text style={styles.infoText}>
          1. 首先请求管理员权限{'\n'}
          2. 进入Kiosk模式后，用户将无法退出应用{'\n'}
          3. 要获得完整功能，需要设置为设备所有者{'\n'}
          4. 设置设备所有者命令：{'\n'}
          adb shell dpm set-device-owner com.kioskmode/.KioskDeviceAdminReceiver
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  statusContainer: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
    elevation: 2,
  },
  statusItem: {
    marginTop: 5,
  },
  statusText: {
    fontSize: 16,
    marginBottom: 5,
    color: '#666',
  },
  buttonContainer: {
    marginBottom: 20,
  },
  button: {
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    elevation: 2,
  },
  refreshButton: {
    backgroundColor: '#2196F3',
  },
  adminButton: {
    backgroundColor: '#FF9800',
  },
  kioskButton: {
    backgroundColor: '#4CAF50',
  },
  exitButton: {
    backgroundColor: '#F44336',
  },
  ownerButton: {
    backgroundColor: '#9C27B0',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  infoContainer: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    elevation: 2,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  error: {
    fontSize: 16,
    color: '#F44336',
    textAlign: 'center',
    marginTop: 50,
  },
});

export default KioskModeController;