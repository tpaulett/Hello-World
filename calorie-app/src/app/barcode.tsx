import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, ui } from '../components/theme';
import { lookupBarcode } from '../lib/foodApi';
import { useStore } from '../lib/store';
import { MEALS, type Meal } from '../lib/types';
import { dateKey } from '../lib/util';

export default function BarcodeScreen() {
  const params = useLocalSearchParams<{ meal?: string; date?: string }>();
  const meal: Meal = MEALS.includes(params.meal as Meal) ? (params.meal as Meal) : 'snacks';
  const date = params.date ?? dateKey();
  const { setDraft } = useStore();
  const [permission, requestPermission] = useCameraPermissions();
  const [busy, setBusy] = useState(false);
  const handled = useRef(false);

  if (!permission) return <View style={ui.screen} />;
  if (!permission.granted) {
    return (
      <View style={[ui.screen, styles.center]}>
        <Text style={[ui.h2, { textAlign: 'center' }]}>Camera access is needed to scan barcodes.</Text>
        <Pressable style={[ui.button, { marginTop: 16, paddingHorizontal: 24 }]} onPress={requestPermission}>
          <Text style={ui.buttonText}>Allow camera</Text>
        </Pressable>
        <Pressable style={{ marginTop: 16 }} onPress={() => router.back()}>
          <Text style={{ color: colors.primary }}>Cancel</Text>
        </Pressable>
      </View>
    );
  }

  const onScan = async ({ data }: BarcodeScanningResult) => {
    if (handled.current) return;
    handled.current = true;
    setBusy(true);
    try {
      const food = await lookupBarcode(data);
      if (food) {
        setDraft({ food, meal, date });
        router.replace('/confirm');
        return;
      }
      Alert.alert('Not found', `No product for barcode ${data}. Scan the nutrition label instead?`, [
        { text: 'Scan again', onPress: () => (handled.current = false) },
        { text: 'Scan label', onPress: () => router.replace({ pathname: '/label', params: { meal, date, barcode: data } }) },
      ]);
    } catch (e) {
      Alert.alert('Lookup failed', String((e as Error).message), [{ text: 'OK', onPress: () => (handled.current = false) }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: 'black' }}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'] }}
        onBarcodeScanned={busy ? undefined : onScan}
      />
      <View style={styles.overlay} pointerEvents="box-none">
        <View style={styles.frame} />
        <Text style={styles.hint}>{busy ? 'Looking up…' : 'Point the camera at a barcode'}</Text>
        {busy && <ActivityIndicator color="white" style={{ marginTop: 8 }} />}
        <Pressable style={styles.close} onPress={() => router.back()}>
          <Text style={{ color: 'white', fontSize: 16, fontWeight: '600' }}>Close</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center', padding: 24 },
  overlay: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  frame: { width: 280, height: 160, borderWidth: 3, borderColor: 'white', borderRadius: 16 },
  hint: { color: 'white', marginTop: 16, fontSize: 16, fontWeight: '600' },
  close: { position: 'absolute', bottom: 60, paddingHorizontal: 28, paddingVertical: 12, borderRadius: 24, backgroundColor: 'rgba(0,0,0,0.5)' },
});
