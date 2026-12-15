import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, Text, View } from 'react-native';
import { notify } from '../lib/dialog';
import { colors, ui } from '../components/theme';
import { parseNutritionLabel } from '../lib/labelParser';
import { recognizeText } from '../lib/ocr';
import { useStore } from '../lib/store';
import { MEALS, type Meal } from '../lib/types';
import { dateKey, uid } from '../lib/util';

export default function LabelScreen() {
  const params = useLocalSearchParams<{ meal?: string; date?: string; barcode?: string }>();
  const meal: Meal = MEALS.includes(params.meal as Meal) ? (params.meal as Meal) : 'snacks';
  const date = params.date ?? dateKey();
  const { setDraft } = useStore();
  const [image, setImage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const pickImage = async (fromCamera: boolean) => {
    if (fromCamera) {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) return notify('Camera access needed', 'Enable camera access in Settings to scan labels.');
    }
    const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 1, allowsEditing: true };
    const res = fromCamera ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
    if (res.canceled || !res.assets[0]) return;
    const uri = res.assets[0].uri;
    setImage(uri);
    await readLabel(uri);
  };

  const readLabel = async (uri: string) => {
    setBusy(true);
    try {
      const text = await recognizeText(uri);
      const parsed = parseNutritionLabel(text);
      if (parsed.calories == null && parsed.found.length < 2) {
        notify(
          "Couldn't read the label",
          'Try again with the Nutrition Facts panel flat, well lit and filling the frame.',
        );
        return;
      }
      setDraft({
        meal,
        date,
        needsReview: true,
        food: {
          id: `label-${uid()}`,
          name: '',
          servingLabel: parsed.servingLabel ?? '1 serving',
          source: 'label',
          barcode: params.barcode,
          nutrients: {
            calories: parsed.calories ?? 0,
            protein: parsed.protein ?? 0,
            carbs: parsed.carbs ?? 0,
            fat: parsed.fat ?? 0,
            fiber: parsed.fiber,
            sugar: parsed.sugar,
            sodium: parsed.sodium,
          },
        },
      });
      router.replace('/confirm');
    } catch (e) {
      notify('Scan failed', String((e as Error).message));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView style={ui.screen} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={ui.card}>
        <Text style={ui.h2}>Photograph the Nutrition Facts panel</Text>
        <Text style={[ui.muted, { marginTop: 6 }]}>
          Crop to just the panel. Text is read on your phone; you'll review every number before it's saved.
        </Text>
        {image && <Image source={{ uri: image }} style={{ width: '100%', height: 320, marginTop: 12, borderRadius: 10 }} resizeMode="contain" />}
        {busy ? (
          <View style={{ marginTop: 20, alignItems: 'center' }}>
            <ActivityIndicator />
            <Text style={[ui.muted, { marginTop: 8 }]}>Reading label…</Text>
          </View>
        ) : (
          <>
            <Pressable style={[ui.button, { marginTop: 16 }]} onPress={() => pickImage(true)}>
              <Text style={ui.buttonText}>Take photo</Text>
            </Pressable>
            <Pressable style={{ marginTop: 14, alignItems: 'center' }} onPress={() => pickImage(false)}>
              <Text style={{ color: colors.primary, fontWeight: '600' }}>Choose from photos</Text>
            </Pressable>
          </>
        )}
      </View>
    </ScrollView>
  );
}
