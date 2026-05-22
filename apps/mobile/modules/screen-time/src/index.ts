import { NativeModules } from 'react-native';

const ScreenTimeNative = NativeModules.ScreenTime;

export type AuthorizationStatus = 'approved' | 'denied' | 'notDetermined' | 'unknown';

export interface ScreenTimeData {
  budgetMinutes: number;
  budgetExceeded: boolean;
  pendingEarnedMinutes: number;
  screenTimeUsedMinutes: number;
}

// Probe whether FamilyControls is actually accessible on this build.
// Without the entitlement, getAuthorizationStatus throws an NSException.
let _available: boolean | null = null;
async function isAvailable(): Promise<boolean> {
  if (_available !== null) return _available;
  if (!ScreenTimeNative) { _available = false; return false; }
  try {
    await ScreenTimeNative.getAuthorizationStatus();
    _available = true;
  } catch {
    _available = false;
  }
  return _available;
}

export const ScreenTime = {
  async requestAuthorization(): Promise<AuthorizationStatus> {
    if (!await isAvailable()) return 'notDetermined';
    return ScreenTimeNative.requestAuthorization();
  },
  async getAuthorizationStatus(): Promise<AuthorizationStatus> {
    if (!ScreenTimeNative) return 'notDetermined';
    try { return await ScreenTimeNative.getAuthorizationStatus(); }
    catch { _available = false; return 'notDetermined'; }
  },
  async presentAppPicker(): Promise<boolean> {
    if (!await isAvailable()) return false;
    return ScreenTimeNative.presentAppPicker();
  },
  async startMonitoring(budgetMinutes: number): Promise<boolean> {
    if (!await isAvailable()) return false;
    return ScreenTimeNative.startMonitoring(budgetMinutes);
  },
  async stopMonitoring(): Promise<void> {
    if (!await isAvailable()) return;
    try { ScreenTimeNative.stopMonitoring(); } catch {}
  },
  async getStoredData(): Promise<ScreenTimeData> {
    if (!await isAvailable()) return { budgetMinutes: 0, budgetExceeded: false, pendingEarnedMinutes: 0, screenTimeUsedMinutes: 0 };
    return ScreenTimeNative.getStoredData();
  },
  async clearPendingEarnings(): Promise<void> {
    if (!await isAvailable()) return;
    try { ScreenTimeNative.clearPendingEarnings(); } catch {}
  },
  async setBudgetMinutes(minutes: number): Promise<boolean> {
    if (!await isAvailable()) return false;
    return ScreenTimeNative.setBudgetMinutes(minutes);
  },
};
