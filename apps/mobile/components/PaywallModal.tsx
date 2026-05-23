import React, { useEffect, useState } from 'react';
import {
  Modal, View, Text, TouchableOpacity, StyleSheet,
  ActivityIndicator, Alert, ScrollView, Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons'; // used for checkmark-circle in perk rows
import { PurchasesPackage } from 'react-native-purchases';
import { getOffering, purchasePackage, restorePurchases } from '@/lib/purchases';
import { useTheme } from '@/context/ThemeContext';

const PRIVACY_POLICY_URL = 'https://thomasmoh.com/timebank-privacy-policy';
const TERMS_URL = 'https://thomasmoh.com/timebank-terms';

const TIER_INFO: Record<string, { label: string; perks: string[] }> = {
  planter:  { label: 'Planter',  perks: ['Plant 2 real trees per month'] },
  grower:   { label: 'Grower',   perks: ['2× Spark earning', 'Plant 5 real trees per month'] },
  guardian: { label: 'Guardian', perks: ['4× Spark earning', 'Plant 10 real trees per month'] },
};

interface Props {
  visible: boolean;
  onClose: () => void;
}

export default function PaywallModal({ visible, onClose }: Props) {
  const { theme } = useTheme();
  const [packages, setPackages] = useState<PurchasesPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setLoading(true);
    getOffering().then((offering) => {
      setPackages(offering?.availablePackages ?? []);
      setLoading(false);
    });
  }, [visible]);

  async function handlePurchase(pkg: PurchasesPackage) {
    setPurchasing(true);
    try {
      await purchasePackage(pkg);
      Alert.alert('Welcome!', 'Your subscription is active.');
      onClose();
    } catch (e: any) {
      if (!e.userCancelled) Alert.alert('Purchase failed', e.message);
    } finally {
      setPurchasing(false);
    }
  }

  async function handleRestore() {
    setPurchasing(true);
    try {
      await restorePurchases();
      Alert.alert('Restored', 'Your purchases have been restored.');
      onClose();
    } catch {
      Alert.alert('Error', 'Could not restore purchases.');
    } finally {
      setPurchasing(false);
    }
  }

  function tierKey(pkg: PurchasesPackage): string {
    const id = pkg.identifier.toLowerCase();
    if (id.includes('guardian')) return 'guardian';
    if (id.includes('grower')) return 'grower';
    return 'planter';
  }

  return (
    <Modal visible={visible} animationType="fade" presentationStyle="fullScreen" onRequestClose={onClose}>
      <View style={[styles.container, { backgroundColor: theme.bg }]}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={[styles.title, { color: theme.textPrimary, fontFamily: theme.fontBody }]}>
            Plant real trees, save our oceans, help real people.
          </Text>
          <Text style={[styles.subtitle, { color: theme.textMuted, fontFamily: theme.fontBody }]}>
            Turn screen savings into real donations. Motivate yourself to stay off your phone and help a real cause. I make no profit from this app. It is only to serve charitable organizations.
          </Text>

          {loading ? (
            <ActivityIndicator style={{ marginTop: 40 }} color={theme.accent} />
          ) : (
            packages.map((pkg) => {
              const key = tierKey(pkg);
              const info = TIER_INFO[key];
              return (
                <TouchableOpacity
                  key={pkg.identifier}
                  style={[
                    styles.card,
                    {
                      backgroundColor: theme.bgCard,
                      borderColor: theme.border,
                      borderWidth: 1,
                      borderRadius: theme.radiusCard,
                    },
                  ]}
                  onPress={() => handlePurchase(pkg)}
                  disabled={purchasing}
                >
                  <View style={styles.cardHeader}>
                    <View>
                      <Text style={[styles.tierName, { color: theme.textPrimary, fontFamily: theme.fontBody }]}>
                        {info.label}
                      </Text>
                      <Text style={[styles.duration, { color: theme.textMuted, fontFamily: theme.fontBody }]}>
                        Monthly subscription
                      </Text>
                    </View>
                    <Text style={[styles.price, { color: theme.accent, fontFamily: theme.fontBody }]}>
                      {pkg.product.priceString}<Text style={styles.period}>/mo</Text>
                    </Text>
                  </View>
                  {info.perks.map((perk) => (
                    <View key={perk} style={styles.perkRow}>
                      <Ionicons name="checkmark-circle" size={16} color={theme.accent} />
                      <Text style={[styles.perkText, { color: theme.textSecondary, fontFamily: theme.fontBody }]}>
                        {perk}
                      </Text>
                    </View>
                  ))}
                </TouchableOpacity>
              );
            })
          )}

          <TouchableOpacity onPress={handleRestore} disabled={purchasing} style={styles.restoreBtn}>
            <Text style={[styles.restoreText, { color: theme.textMuted, fontFamily: theme.fontBody }]}>
              Restore purchases
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={onClose} disabled={purchasing} style={styles.skipBtn}>
            <Text style={[styles.skipText, { color: theme.textMuted, fontFamily: theme.fontBody }]}>
              Skip for now
            </Text>
          </TouchableOpacity>

          <View style={styles.legalRow}>
            <Text style={[styles.legalText, { color: theme.textMuted, fontFamily: theme.fontBody }]}>
              By subscribing you agree to our{' '}
            </Text>
            <TouchableOpacity onPress={() => Linking.openURL(TERMS_URL)}>
              <Text style={[styles.legalLink, { color: theme.textMuted, fontFamily: theme.fontBody }]}>
                Terms of Use
              </Text>
            </TouchableOpacity>
            <Text style={[styles.legalText, { color: theme.textMuted, fontFamily: theme.fontBody }]}>
              {' '}and{' '}
            </Text>
            <TouchableOpacity onPress={() => Linking.openURL(PRIVACY_POLICY_URL)}>
              <Text style={[styles.legalLink, { color: theme.textMuted, fontFamily: theme.fontBody }]}>
                Privacy Policy
              </Text>
            </TouchableOpacity>
            <Text style={[styles.legalText, { color: theme.textMuted, fontFamily: theme.fontBody }]}>.</Text>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 24, paddingTop: 72, paddingBottom: 48, gap: 12 },
  title: { fontSize: 28, fontWeight: '800', marginBottom: 12, lineHeight: 36 },
  subtitle: { fontSize: 15, lineHeight: 24, marginBottom: 16 },
  card: { padding: 16, marginBottom: 4, overflow: 'hidden' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  tierName: { fontSize: 18, fontWeight: '700' },
  price: { fontSize: 20, fontWeight: '800' },
  period: { fontSize: 13, fontWeight: '400' },
  perkRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  perkText: { fontSize: 14 },
  restoreBtn: { alignItems: 'center', marginTop: 16 },
  restoreText: { fontSize: 13 },
  skipBtn: { alignItems: 'center', marginTop: 12, padding: 8 },
  skipText: { fontSize: 14 },
  duration: { fontSize: 11, marginTop: 1 },
  legalRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', marginTop: 20, paddingHorizontal: 8 },
  legalText: { fontSize: 11 },
  legalLink: { fontSize: 11, textDecorationLine: 'underline' },
});
