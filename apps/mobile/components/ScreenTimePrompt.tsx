import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ScreenTime, AuthorizationStatus } from '@/modules/screen-time/src/index';
import { useScreenTime } from '@/hooks/useScreenTime';
import { useAuth } from '@/store/authStore';
import { groveTheme as t } from '@/constants/theme';

export default function ScreenTimePrompt() {
  const [status, setStatus] = useState<AuthorizationStatus | 'loading'>('loading');
  const [settingUp, setSettingUp] = useState(false);
  const { requestAndSetup } = useScreenTime();
  const { budgetMinutes } = useAuth();

  useEffect(() => {
    ScreenTime.getAuthorizationStatus()
      .then(setStatus)
      .catch(() => setStatus('notDetermined'));
  }, []);

  // Already authorized — render nothing
  if (status === 'loading' || status === 'approved') return null;

  async function handleSetup() {
    setSettingUp(true);
    const result = await requestAndSetup(budgetMinutes ?? 120);
    setStatus(result);
    setSettingUp(false);
  }

  return (
    <View style={styles.overlay}>
      <View style={styles.card}>
        <Ionicons name="timer-outline" size={48} color={t.accent} style={styles.icon} />
        <Text style={styles.title}>Enable Screen Time</Text>
        <Text style={styles.body}>
          Time Grove tracks your daily screen time to earn you Sparks. Sparks fund real charitable
          donations — the less time you spend on your phone, the more good you do.
        </Text>
        <Text style={styles.note}>
          Your screen usage never leaves your device. It is processed entirely on-device by Apple's
          Screen Time API.
        </Text>
        <TouchableOpacity style={styles.btn} onPress={handleSetup} disabled={settingUp}>
          {settingUp ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.btnText}>Set Up Screen Time</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(240,253,244,0.97)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 28,
    zIndex: 100,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  icon: { marginBottom: 16 },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: t.textPrimary,
    marginBottom: 12,
    textAlign: 'center',
  },
  body: {
    fontSize: 15,
    color: t.textSecondary,
    lineHeight: 24,
    textAlign: 'center',
    marginBottom: 12,
  },
  note: {
    fontSize: 12,
    color: t.textMuted,
    lineHeight: 18,
    textAlign: 'center',
    marginBottom: 24,
  },
  btn: {
    backgroundColor: t.accent,
    borderRadius: t.radiusBtn,
    paddingVertical: 14,
    paddingHorizontal: 32,
    alignItems: 'center',
    width: '100%',
  },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
